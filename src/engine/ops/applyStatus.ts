import { z } from 'zod';
import type { OpCall } from '../defs.ts';
import { evaluate, formulaSchema, titleCase, type Formula } from '../formula.ts';
import { floorAmount, pipeline } from '../modifiers.ts';
import type { Operation, OpContext } from '../operation.ts';
import { isAlive, type CombatState } from '../state.ts';
import { addStacks, bearerOf, landingStatus, stacksOf, type Bearer } from '../statuses.ts';
import type { Registry } from '../defs.ts';
import { leaderOf } from '../allies.ts';

export interface ApplyStatusArgs extends OpCall {
  op: 'applyStatus';
  status: string;
  stacks: Formula;
  /**
   * `chosen`: the command's target (the party, for an enemy's intent). `self`: the source's side.
   * `allEnemies`: every living enemy. `eventTarget`: whoever the triggering event happened to (a
   * passive's reaction). `leader`: for an enemy, the ally that leads it, a Boss or a summoner (else
   * itself). `fewestStacks`: the living enemy with the fewest stacks of this status (ties: the
   * earlier slot). `lowestHp`: the living enemy with the lowest current HP (ties: the earlier slot).
   * Statuses on any party member land on the whole party.
   */
  target?: 'chosen' | 'self' | 'allEnemies' | 'eventTarget' | 'leader' | 'fewestStacks' | 'lowestHp';
  /**
   * Stacks land exact, skipping the modifier pipeline: the fraction of a stack left over is kept on
   * the bearer's stack of this other status and added to its next landing (Offering Rite turning
   * damage into Sacrifice). The fraction goes when that status does.
   */
  carryOn?: string;
}

export const applyStatus = (
  status: { id: string },
  stacks: Formula,
  target: ApplyStatusArgs['target'] = 'chosen',
  options: { carryOn?: { id: string } } = {},
): ApplyStatusArgs => ({ op: 'applyStatus', status: status.id, stacks, target, ...(options.carryOn && { carryOn: options.carryOn.id }) });

/** The living enemy with the fewest stacks of a status; ties go to the earlier slot. */
function fewest(state: CombatState, status: string) {
  return state.enemies
    .filter(isAlive)
    .reduce<CombatState['enemies'][number] | undefined>((best, e) => {
      if (!best) return e;
      const [n, m] = [stacksOf(e.statuses, status), stacksOf(best.statuses, status)];
      return n < m || (n === m && e.slot < best.slot) ? e : best;
    }, undefined);
}

/** The living enemy with the lowest current HP; ties go to the earlier slot. */
const lowest = (state: CombatState) =>
  state.enemies.filter(isAlive).reduce<CombatState['enemies'][number] | undefined>((best, e) => (!best || e.hp < best.hp || (e.hp === best.hp && e.slot < best.slot) ? e : best), undefined);

function bearers(state: CombatState, args: ApplyStatusArgs, ctx: OpContext, registry: Registry): Bearer[] {
  const self = state.enemies.find((e) => e.id === ctx.source);
  const ids =
    args.target === 'leader'
      ? [self && leaderOf(state, self, registry).id]
      : args.target === 'fewestStacks'
      ? [fewest(state, args.status)?.id]
      : args.target === 'lowestHp'
      ? [lowest(state)?.id]
      : args.target === 'allEnemies'
      ? state.enemies.filter(isAlive).map((e) => e.id)
      : [args.target === 'self' ? ctx.source : args.target === 'eventTarget' ? ctx.event?.target : ctx.target];
  return ids.flatMap((id) => bearerOf(state, id, registry) ?? []);
}

export const applyStatusOp: Operation<ApplyStatusArgs> = {
  args: z.strictObject({
    op: z.literal('applyStatus'),
    status: z.string().min(1),
    stacks: formulaSchema,
    target: z.enum(['chosen', 'self', 'allEnemies', 'eventTarget', 'leader', 'fewestStacks', 'lowestHp']).optional(),
    carryOn: z.string().min(1).optional(),
  }),
  validate: (state, args, ctx, registry) => (bearers(state, args, ctx, registry).length > 0 ? undefined : 'No one can bear this status.'),
  resolve(draft, args, ctx, registry) {
    const stacks = args.carryOn === undefined ? pipeline('stacks', args.stacks, draft, ctx, registry, undefined, args.status) : 0;
    // The enemies' turn plays as one moment: what an enemy applies in it takes hold once it is over
    // (owner, 20 Oct). Everything else, the party's statuses and enemy reactions in your turn, holds at once.
    const pending = draft.phase === 'enemy' && draft.enemies.some((e) => e.id === ctx.source);
    return {
      events: bearers(draft, args, ctx, registry).flatMap((who) => {
        const status = landingStatus(who, args.status, registry);
        const def = registry.statuses[status];
        if (!def) return [];
        const landing = args.carryOn === undefined ? stacks : carried(who, args, evaluate(args.stacks, draft, ctx, registry));
        if (landing <= 0) return [];
        addStacks(who.statuses, def, landing, pending);
        const landed = who.statuses.find((s) => s.status === status);
        if (def.executes && landed && ctx.source !== undefined) landed.by = ctx.source;
        return [{ type: 'statusApplied' as const, source: ctx.source, target: who.id, status, amount: landing }];
      }),
    };
  },
  preview(state, args, ctx, registry) {
    const amount = pipeline('stacks', args.stacks, state, ctx, registry, undefined, args.status);
    return bearers(state, args, ctx, registry).map((who) => ({
      op: 'applyStatus',
      target: who.id,
      status: landingStatus(who, args.status, registry),
      amount: args.carryOn === undefined ? amount : floorAmount(evaluate(args.stacks, state, ctx, registry) + carryOf(who, args.carryOn)),
    }));
  },
  describe(args, show) {
    const text = `Apply ${show(args.stacks, 'stacks', args.status)} ${titleCase(args.status.replace(/^status\./, ''))}`;
    if (args.target === 'fewestStacks') return `${text} to the enemy with the least ${titleCase(args.status.replace(/^status\./, ''))}`;
    if (args.target === 'lowestHp') return `${text} to the enemy with the lowest HP`;
    return args.target === 'allEnemies' ? `${text} to all enemies` : args.target === 'leader' ? `${text} to its leader` : text;
  },
};

const carryOf = (who: Bearer, status: string): number => who.statuses.find((s) => s.status === status)?.carry ?? 0;

/** Whole stacks from an exact amount plus the bearer's carried fraction; the new fraction is kept if its holder is there. */
function carried(who: Bearer, args: ApplyStatusArgs, exact: number): number {
  const total = Math.max(0, exact) + carryOf(who, args.carryOn!);
  const whole = floorAmount(total);
  const holder = who.statuses.find((s) => s.status === args.carryOn);
  if (holder && total - whole > 1e-9) holder.carry = total - whole;
  else if (holder) delete holder.carry;
  return whole;
}

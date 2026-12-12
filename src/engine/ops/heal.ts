import { z } from 'zod';
import type { OpCall, Registry } from '../defs.ts';
import { evaluate, formulaSchema, type Formula } from '../formula.ts';
import { enemyLevelScale } from '../levels.ts';
import { floorAmount, overhealShare, pipeline } from '../modifiers.ts';
import type { Operation, OpContext } from '../operation.ts';
import { leaderFirst } from '../allies.ts';
import type { EngineEvent } from '../events.ts';
import { isAlive, PARTY, type CombatState, type EntityId } from '../state.ts';

type HealTarget = 'lowestAlly' | 'leaderFirst';
const TARGETS = ['lowestAlly', 'leaderFirst'] as const;

export interface HealArgs extends OpCall {
  op: 'heal';
  amount: Formula;
  /**
   * `lowestAlly`: an enemy heals the living enemy with the lowest HP (ties: earlier slot).
   * `leaderFirst` (owner, 1 Nov): a hurt Boss or summoner; else the hurt ally missing the largest
   * share of its HP; else itself (`allies.ts`).
   */
  target?: HealTarget;
}

/** Heals the source's side: the shared party pool, or the enemy itself. Never past max HP. */
export const heal = (amount: Formula, target?: HealTarget): HealArgs => ({ op: 'heal', amount, ...(target ? { target } : {}) });

function poolOf(state: CombatState, args: HealArgs, ctx: OpContext, registry: Registry): { id: EntityId; pool: { hp: number; maxHp: number } } | undefined {
  if (state.members.some((m) => m.id === ctx.source)) return { id: PARTY, pool: state.party };
  const enemy = state.enemies.find((e) => e.id === ctx.source);
  if (!enemy || !isAlive(enemy)) return undefined;
  if (args.target === 'lowestAlly') {
    const lowest = state.enemies.filter(isAlive).reduce((best, e) => (e.hp < best.hp ? e : best), enemy);
    return { id: lowest.id, pool: lowest };
  }
  if (args.target === 'leaderFirst') {
    const chosen = leaderFirst(state, enemy, registry);
    return { id: chosen.id, pool: chosen };
  }
  return { id: enemy.id, pool: enemy };
}

const healed = (state: CombatState, args: HealArgs, ctx: OpContext, registry: Registry) => {
  const target = poolOf(state, args, ctx, registry);
  if (!target) return undefined;
  // The party's heals go through the modifier pipeline; an enemy heals in step with its HP at the
  // fight's enemy level. Either is rounded once, at the end.
  const full =
    target.id === PARTY
      ? pipeline('heal', args.amount, state, ctx, registry)
      : floorAmount(evaluate(args.amount, state, ctx, registry) * (enemyLevelScale(state.enemyLevel).hp / 1000));
  const amount = Math.max(0, Math.min(full, target.pool.maxHp - target.pool.hp));
  // A party heal past max HP becomes Shield where a modifier says so (owner, 9 Dec: Ottilie's P5).
  const shield = target.id === PARTY ? floorAmount((full - amount) * overhealShare(state, ctx, registry)) : 0;
  return { target, amount, shield };
};

export const healOp: Operation<HealArgs> = {
  args: z.strictObject({ op: z.literal('heal'), amount: formulaSchema, target: z.enum(TARGETS).optional() }),
  validate: (state, args, ctx, registry) => (poolOf(state, args, ctx, registry) ? undefined : 'Nothing to heal.'),
  resolve(draft, args, ctx, registry) {
    const result = healed(draft, args, ctx, registry);
    if (!result) return { events: [] };
    result.target.pool.hp += result.amount;
    const owned = <E extends object>(e: E) => (ctx.owner === undefined ? e : { ...e, owner: ctx.owner });
    // A heal that restores nothing raises no `healed` event, so "when the wielder heals" can't be had
    // at full HP (owner, 12 Dec: the survival kits' signature weapons).
    const events: EngineEvent[] = result.amount > 0 ? [owned({ type: 'healed' as const, source: ctx.source, target: result.target.id, amount: result.amount })] : [];
    if (result.shield > 0) {
      draft.party.shield += result.shield;
      events.push(owned({ type: 'shieldGained' as const, source: ctx.source, target: PARTY, amount: result.shield }));
    }
    return { events };
  },
  idle(state, args, ctx, registry) {
    const result = healed(state, args, ctx, registry);
    return !!result && result.amount <= 0 && result.shield <= 0;
  },
  preview(state, args, ctx, registry) {
    const result = healed(state, args, ctx, registry);
    if (!result) return [];
    return [{ op: 'heal', target: result.target.id, amount: result.amount }, ...(result.shield > 0 ? [{ op: 'gainShield', target: PARTY, amount: result.shield }] : [])];
  },
  describe: (args, show) =>
    args.target === 'lowestAlly'
      ? `Heal the weakest enemy ${show(args.amount)}`
      : args.target === 'leaderFirst'
        ? `Heal ${show(args.amount)}: a hurt Boss or summoner first, else the most hurt ally, else itself`
        : `Heal ${show(args.amount)}`,
};

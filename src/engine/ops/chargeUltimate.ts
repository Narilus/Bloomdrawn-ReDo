import { z } from 'zod';
import type { OpCall } from '../defs.ts';
import type { EngineEvent } from '../events.ts';
import { evaluate, formulaSchema, type Formula } from '../formula.ts';
import type { Operation, OpContext } from '../operation.ts';
import { nextInt } from '../rng.ts';
import { GAUGE_MAX, type CombatState, type Member } from '../state.ts';

export interface ChargeUltimateArgs extends OpCall {
  op: 'chargeUltimate';
  amount: Formula;
  /**
   * `owner`: the card's or passive's owner. `party`: every party member. `eventOwner`: whoever owns
   * the card in the triggering event (relics). `lowest`: the member with the lowest gauge that isn't
   * full, a tie broken at random. `target`: the party member the card was aimed at.
   */
  who?: 'owner' | 'party' | 'eventOwner' | 'lowest' | 'target';
}

export const chargeUltimate = (amount: Formula, who: ChargeUltimateArgs['who'] = 'owner'): ChargeUltimateArgs => ({
  op: 'chargeUltimate',
  amount,
  who,
});

/** The members tied for the lowest gauge below full. */
const lowest = (state: CombatState): Member[] => {
  const open = state.members.filter((m) => m.gauge < GAUGE_MAX);
  const least = Math.min(...open.map((m) => m.gauge));
  return open.filter((m) => m.gauge === least);
};

const chargedOf = (state: CombatState, args: ChargeUltimateArgs, ctx: OpContext): Member[] => {
  if (args.who === 'party') return state.members;
  if (args.who === 'lowest') return lowest(state);
  const id = args.who === 'eventOwner' ? ctx.event?.owner : args.who === 'target' ? ctx.target : ctx.owner;
  return state.members.filter((m) => m.id === id);
};

export const chargeUltimateOp: Operation<ChargeUltimateArgs> = {
  args: z.strictObject({ op: z.literal('chargeUltimate'), amount: formulaSchema, who: z.enum(['owner', 'party', 'eventOwner', 'lowest', 'target']).optional() }),
  // Every gauge full leaves no one lowest, and that's no reason to refuse a card.
  validate: (state, args, ctx) => (args.who === 'lowest' || chargedOf(state, args, ctx).length > 0 ? undefined : 'No ultimate to charge.'),
  resolve(draft, args, ctx, registry) {
    const amount = Math.max(0, Math.floor(evaluate(args.amount, draft, ctx, registry)));
    const events: EngineEvent[] = [];
    let charged = chargedOf(draft, args, ctx);
    if (args.who === 'lowest' && charged.length > 1) charged = [charged[nextInt(draft.rng, 'targeting', charged.length)]!];
    for (const member of charged) {
      const gained = Math.min(amount, GAUGE_MAX - member.gauge);
      member.gauge += gained;
      events.push({ type: 'ultimateCharged', source: ctx.source, target: member.id, amount: gained });
    }
    return { events };
  },
  preview(state, args, ctx, registry) {
    const amount = Math.max(0, Math.floor(evaluate(args.amount, state, ctx, registry)));
    return chargedOf(state, args, ctx).map((m) => ({
      op: 'chargeUltimate',
      target: m.id,
      amount: Math.min(amount, GAUGE_MAX - m.gauge),
    }));
  },
  describe: (args, show) =>
    args.who === 'party'
      ? `Charge every party member's ultimate by ${show(args.amount)}`
      : args.who === 'lowest'
        ? `Charge the lowest ultimate in the party by ${show(args.amount)}`
        : args.who === 'target'
          ? `Charge target party member's ultimate by ${show(args.amount)}`
        : args.who === 'eventOwner'
        ? `Charge that card's owner's ultimate by ${show(args.amount)}`
        : `Charge its owner's ultimate by ${show(args.amount)}`,
};

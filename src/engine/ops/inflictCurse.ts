import { z } from 'zod';
import type { OpCall } from '../defs.ts';
import type { EngineEvent } from '../events.ts';
import type { Operation, OpContext } from '../operation.ts';
import { HAND_MAX, type CardInstance, type CombatState } from '../state.ts';

export interface InflictCurseArgs extends OpCall {
  op: 'inflictCurse';
  /** A combat-scoped Curse's card ID. */
  card: string;
}

/** Adds a combat-scoped Curse to the party's hand (or its discard pile when the hand is full). */
export const inflictCurse = (card: { id: string }): InflictCurseArgs => ({ op: 'inflictCurse', card: card.id });

/** The Curse belongs to the front member: the card's play source, triggers and lunge. */
const ownerOf = (state: CombatState, ctx: OpContext): string | undefined => ctx.owner ?? state.members[0]?.id;

export const inflictCurseOp: Operation<InflictCurseArgs> = {
  args: z.strictObject({
    op: z.literal('inflictCurse'),
    card: z.string().min(1),
  }),
  validate: (state, args, ctx, registry) => {
    if (state.members.length === 0) return 'The party must exist to receive a Curse.';
    if (registry.cards[args.card]?.curse !== 'combat') return `"${args.card}" is not a combat-scoped Curse.`;
    const owner = ownerOf(state, ctx);
    return owner !== undefined && state.members.some((m) => m.id === owner) ? undefined : 'The party must exist to receive a Curse.';
  },
  resolve(draft, args, ctx) {
    const owner = ownerOf(draft, ctx);
    if (owner === undefined) return { events: [] };
    const instance: CardInstance = { uid: `c${draft.nextUid++}`, card: args.card, owner };
    const pile = draft.piles.hand.length < HAND_MAX ? draft.piles.hand : draft.piles.discard;
    pile.push(instance);
    const event: EngineEvent = { type: 'cardCreated', source: ctx.source, owner, card: instance.uid, via: 'curse' };
    return { events: [event] };
  },
  preview: (_state, args, _ctx, registry) => {
    const name = registry.cards[args.card]?.name;
    return [{ op: 'inflictCurse', amount: 1, ...(name !== undefined ? { name } : {}) }];
  },
  describe: (args, _show, registry) => `Add ${registry.cards[args.card]?.name ?? args.card} to the party's hand`,
};

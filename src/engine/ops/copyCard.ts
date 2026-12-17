import { z } from 'zod';
import type { CardSlot, Keyword, OpCall, Registry } from '../defs.ts';
import type { EngineEvent } from '../events.ts';
import type { Operation, OpContext } from '../operation.ts';
import { HAND_MAX, type CardInstance, type CombatState, type EntityId } from '../state.ts';

export interface CopyCardArgs extends OpCall {
  op: 'copyCard';
  /** Where the picked card is: the hand, or the draw pile. */
  from: 'hand' | 'draw';
  /** Only cards another party member owns. */
  otherOwner?: true;
  /** Not cards of these personal slots (no Transcends). */
  notSlots?: CardSlot[];
  /** The copy's cost, in place of the card's. */
  cost?: number;
  /** Added to the card's current cost for the copy's, never below 0 (one less: −1). */
  costChange?: number;
  /** The copy's keywords on top of its card's printed ones (Fleeting). A copy doesn't keep the picked card's own extras. */
  keywords?: Keyword[];
  /** How many copies; 1 if absent. */
  copies?: number;
}

/**
 * The player picks a card (`OpContext.choice`); a copy of it goes to the hand (or the discard pile
 * if the hand is full). The copy keeps the card's owner, so it charges and spends as hers.
 */
export const copyCard = (from: CopyCardArgs['from'], copy: Omit<CopyCardArgs, 'op' | 'from'> = {}): CopyCardArgs => ({ op: 'copyCard', from, ...copy });

const pileOf = (state: CombatState, args: CopyCardArgs): CardInstance[] => (args.from === 'hand' ? state.piles.hand : state.piles.draw);

function candidates(state: CombatState, args: CopyCardArgs, ctx: OpContext, registry: Registry): CardInstance[] {
  return pileOf(state, args).filter((card) => {
    if (card.uid === ctx.card) return false;
    if (args.otherOwner && card.owner === ctx.owner) return false;
    const slot = registry.cards[card.card]?.slot;
    return !(args.notSlots && slot !== undefined && args.notSlots.includes(slot));
  });
}

/** The card's cost as it stands in its pile: its own cost and changes, without a next-card discount. */
const currentCost = (card: CardInstance, registry: Registry) => Math.max(0, (card.cost ?? registry.cards[card.card]?.cost ?? 0) + (card.costDelta ?? 0));

export const copyCardOp: Operation<CopyCardArgs> = {
  args: z.strictObject({
    op: z.literal('copyCard'),
    from: z.enum(['hand', 'draw']),
    otherOwner: z.literal(true).optional(),
    notSlots: z.array(z.enum(['strike', 'defense', 'transcend', 'flavourA', 'flavourB'])).optional(),
    cost: z.number().int().min(0).optional(),
    costChange: z.number().int().optional(),
    keywords: z.array(z.enum(['retain', 'ritual', 'exhaust', 'fleeting'])).optional(),
    copies: z.number().int().min(2).optional(),
  }),
  choices: (state, args, ctx, registry): EntityId[] => candidates(state, args, ctx, registry).map((c) => c.uid),
  // The pick may have left its pile by the time this resolves (a hand discarded first): then nothing happens.
  validate: (state, args, ctx, registry) =>
    candidates(state, args, ctx, registry).some((c) => c.uid === ctx.choice) ? undefined : 'Choose a card.',
  resolve(draft, args, ctx, registry) {
    const picked = candidates(draft, args, ctx, registry).find((c) => c.uid === ctx.choice);
    if (!picked) return { events: [] };
    const cost = args.cost ?? (args.costChange !== undefined ? Math.max(0, currentCost(picked, registry) + args.costChange) : picked.cost);
    const events: EngineEvent[] = [];
    for (let i = 0; i < (args.copies ?? 1); i++) {
      const copy: CardInstance = { uid: `c${draft.nextUid++}`, card: picked.card, owner: picked.owner };
      if (cost !== undefined) copy.cost = cost;
      if (args.keywords?.length) copy.keywords = [...args.keywords];
      (draft.piles.hand.length < HAND_MAX ? draft.piles.hand : draft.piles.discard).push(copy);
      events.push({ type: 'cardCreated', source: ctx.source, owner: copy.owner, card: copy.uid });
    }
    return { events };
  },
  preview: (_state, args) => [{ op: 'copyCard', amount: args.copies ?? 1 }],
  describe(args) {
    const traits = [
      ...(args.cost !== undefined ? [`costing ${args.cost}`] : []),
      ...(args.costChange ? [`costing ${Math.abs(args.costChange)} ${args.costChange < 0 ? 'less' : 'more'}`] : []),
      ...(args.keywords ?? []).map((k) => k.charAt(0).toUpperCase() + k.slice(1)),
    ];
    const which = args.otherOwner ? "another character's card" : 'a card';
    const where = args.from === 'hand' ? 'in your hand' : 'in your draw pile';
    const times = args.copies ? ` ${args.copies} times` : '';
    return `Copy ${which} ${where}${times}${traits.length ? ` (${traits.join(', ')})` : ''}`;
  },
};

import { z } from 'zod';
import type { OpCall } from '../defs.ts';
import type { EngineEvent } from '../events.ts';
import { cardKeywords, hasKeyword } from '../formula.ts';
import type { Operation } from '../operation.ts';
import { drawCards } from '../piles.ts';

export interface DiscardHandArgs extends OpCall {
  op: 'discardHand';
  /** Cards drawn beyond the number discarded (the card being played, counting itself). */
  more?: number;
}

/**
 * Discards the whole hand, then draws as many cards as it discarded, plus `more`. A Fleeting card
 * goes to the Graveyard instead, as it would at end of turn.
 */
export const discardHand = (more = 0): DiscardHandArgs => ({ op: 'discardHand', ...(more ? { more } : {}) });

export const discardHandOp: Operation<DiscardHandArgs> = {
  args: z.strictObject({ op: z.literal('discardHand'), more: z.number().int().min(1).optional() }),
  resolve(draft, args, ctx, registry) {
    const events: EngineEvent[] = [];
    const hand = draft.piles.hand;
    draft.piles.hand = [];
    for (const card of hand) {
      delete card.costDelta;
      delete card.held;
      const fleeting = hasKeyword(cardKeywords(card, registry), 'fleeting');
      (fleeting ? draft.piles.graveyard : draft.piles.discard).push(card);
      events.push({ type: fleeting ? 'cardExhausted' : 'cardDiscarded', source: ctx.source, owner: card.owner, card: card.uid });
    }
    return { events: [...events, ...drawCards(draft, hand.length + (args.more ?? 0), ctx.source)] };
  },
  preview: (state, args) => [{ op: 'discardHand', amount: state.piles.hand.length + (args.more ?? 0) }],
  describe: (args) => (args.more ? `Discard your hand, then draw that many cards plus ${args.more}` : 'Discard your hand, then draw that many cards'),
};

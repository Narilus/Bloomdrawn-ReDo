import { describe, expect, it } from 'vitest';
import { formulaText } from '../formula.ts';
import { fixtureCombat, fixtureRegistry as registry } from '../testing/fixtures.ts';
import { discardHand, discardHandOp } from './discardHand.ts';

describe('discardHand', () => {
  it('discards the hand, a Fleeting card to the Graveyard, then draws that many plus more', () => {
    const state = fixtureCombat();
    const hand = state.piles.hand.slice(0, 3);
    state.piles.draw.push(...state.piles.hand.slice(3));
    state.piles.hand = hand;
    hand[0]!.keywords = ['fleeting'];
    hand[1]!.costDelta = -1;
    const drawn = state.piles.draw.length;
    const { events } = discardHandOp.resolve(state, discardHand(1), { source: 'm0', owner: 'm0' }, registry);
    expect(state.piles.graveyard.map((c) => c.uid)).toEqual([hand[0]!.uid]);
    expect(state.piles.discard.map((c) => c.uid)).toEqual([hand[1]!.uid, hand[2]!.uid]);
    expect(state.piles.discard[0]?.costDelta).toBeUndefined();
    expect(state.piles.hand).toHaveLength(4);
    expect(state.piles.draw).toHaveLength(drawn - 4);
    expect(events.map((e) => e.type)).toEqual(['cardExhausted', 'cardDiscarded', 'cardDiscarded', 'cardDrawn', 'cardDrawn', 'cardDrawn', 'cardDrawn']);
    expect(discardHandOp.describe(discardHand(), formulaText, registry)).toBe('Discard your hand, then draw that many cards');
  });
});

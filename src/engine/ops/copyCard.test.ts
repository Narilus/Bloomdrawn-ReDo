import { describe, expect, it } from 'vitest';
import { apply, choicesOf, validate } from '../combat.ts';
import type { CardDef } from '../defs.ts';
import { formulaText } from '../formula.ts';
import { previewUltimate } from '../preview.ts';
import { GAUGE_MAX, type CombatState } from '../state.ts';
import { fixtureCombat, withCards } from '../testing/fixtures.ts';
import { chargeUltimate } from './chargeUltimate.ts';
import { copyCard, copyCardOp } from './copyCard.ts';

// Twinning's shape: another member's card in hand, one cheaper, Fleeting.
const twin: CardDef = {
  id: 'test.a.twin', name: 'Twin', owner: 'test.a', cost: 2, target: 'none',
  effects: [copyCard('hand', { otherOwner: true, costChange: -1, keywords: ['fleeting'] })],
};
const transcend: CardDef = { id: 'test.b.rise', name: 'Rise', owner: 'test.b', slot: 'transcend', cost: 3, target: 'none', effects: [] };
// Blessing's shape: aimed at a party member.
const bless: CardDef = { id: 'test.a.bless', name: 'Bless', owner: 'test.a', cost: 1, target: 'chosenAlly', effects: [chargeUltimate(35, 'target')] };
const registry = {
  ...withCards(twin, transcend, bless),
  // Abundance's shape: any card in the draw pile but a Transcend, free and Fleeting.
  characters: {
    ...withCards().characters,
    'test.a': {
      ...withCards().characters['test.a']!,
      ultimate: { name: 'Plenty', text: 'test', effects: [copyCard('draw', { notSlots: ['transcend'], cost: 0, keywords: ['fleeting'] })] },
    },
  },
};

/** A fight with exactly these cards in hand (owner, card) and these in the draw pile. */
function setUp(hand: [string, string][], draw: [string, string][] = []): CombatState {
  const state = fixtureCombat(['test.dummy'], [], registry);
  let uid = 900;
  const make = ([owner, card]: [string, string]) => ({ uid: `c${uid++}`, card, owner });
  state.piles.hand = hand.map(make);
  state.piles.draw = draw.map(make);
  state.piles.discard = [];
  return state;
}

describe('copyCard', () => {
  it("offers only another member's cards, and copies the pick at one less and Fleeting, keeping its owner", () => {
    const state = setUp([['m0', 'test.a.twin'], ['m0', 'test.a.gain'], ['m1', 'test.b.big'], ['m2', 'test.c.gain']]);
    state.piles.hand[2]!.costDelta = -1; // Big costs 2, 1 for now
    const [twinCard, , big, gain] = state.piles.hand;
    expect(choicesOf(state, { type: 'playCard', card: twinCard!.uid }, registry)).toEqual([big!.uid, gain!.uid]);
    // A pick is needed, and only one of the choices.
    expect(validate(state, { type: 'playCard', card: twinCard!.uid }, registry)).toBe('Choose a card.');
    expect(validate(state, { type: 'playCard', card: twinCard!.uid, choice: state.piles.hand[1]!.uid }, registry)).toBe('Choose a card.');
    const result = apply(state, { type: 'playCard', card: twinCard!.uid, choice: big!.uid }, registry);
    if (!result.ok) throw new Error(result.reason);
    const copy = result.state.piles.hand.at(-1)!;
    expect(copy).toMatchObject({ card: 'test.b.big', owner: 'm1', cost: 0, keywords: ['fleeting'] });
    expect(result.events.find((e) => e.type === 'cardCreated')).toMatchObject({ source: 'm0', owner: 'm1', card: copy.uid });
  });

  it('with nothing to pick it asks for a pick it cannot get, so the play is refused and changes nothing', () => {
    const state = setUp([['m0', 'test.a.twin'], ['m0', 'test.a.gain']]);
    const command = { type: 'playCard' as const, card: state.piles.hand[0]!.uid };
    expect(choicesOf(state, command, registry)).toEqual([]);
    // It can still be played as far as the hand is concerned: the picker opens, and offers only Cancel.
    expect(validate(state, command, registry, { pickLater: true })).toBeUndefined();
    const result = apply(state, command, registry);
    expect(result.ok).toBe(false);
    expect(result.state).toBe(state);
  });

  it("an ultimate picks from the draw pile, never a Transcend, and the copy is free; a card that asks for no pick takes none", () => {
    const state = setUp([['m0', 'test.a.gain']], [['m1', 'test.b.rise'], ['m1', 'test.b.big'], ['m0', 'test.a.pricey']]);
    state.members[0]!.gauge = GAUGE_MAX;
    const [, big, pricey] = state.piles.draw;
    expect(choicesOf(state, { type: 'fireUltimate', member: 'm0' }, registry)).toEqual([big!.uid, pricey!.uid]);
    expect(choicesOf(state, { type: 'playCard', card: state.piles.hand[0]!.uid }, registry)).toBeUndefined();
    expect(validate(state, { type: 'playCard', card: state.piles.hand[0]!.uid, choice: big!.uid }, registry)).toBe('This does not take a choice.');
    expect(previewUltimate(state, 'm0', registry, pricey!.uid)).toEqual([{ op: 'copyCard', amount: 1 }]);
    const result = apply(state, { type: 'fireUltimate', member: 'm0', choice: pricey!.uid }, registry);
    if (!result.ok) throw new Error(result.reason);
    expect(result.state.piles.hand.at(-1)).toMatchObject({ card: 'test.a.pricey', owner: 'm0', cost: 0, keywords: ['fleeting'] });
    // The picked card stays where it was.
    expect(result.state.piles.draw.map((c) => c.uid)).toContain(pricey!.uid);
    // Two copies at once (Abundance at P4).
    const twice = copyCardOp.resolve(structuredClone(state), copyCard('draw', { cost: 0, copies: 2 }), { source: 'm0', owner: 'm0', choice: big!.uid }, registry);
    expect(twice.events.map((e) => e.type)).toEqual(['cardCreated', 'cardCreated']);
  });

  it('describes itself', () => {
    expect(copyCardOp.describe(twin.effects[0] as never, formulaText, registry)).toBe("Copy another character's card in your hand (costing 1 less, Fleeting)");
  });
});

describe('cards aimed at a party member', () => {
  it('need a party member as their target, and can charge her', () => {
    const state = setUp([['m0', 'test.a.bless']]);
    const card = state.piles.hand[0]!.uid;
    expect(validate(state, { type: 'playCard', card }, registry)).toBe('Choose a party member.');
    expect(validate(state, { type: 'playCard', card, target: 'e20' }, registry)).toBe('Choose a party member.');
    const result = apply(state, { type: 'playCard', card, target: 'm2' }, registry);
    if (!result.ok) throw new Error(result.reason);
    expect(result.state.members.map((m) => m.gauge)).toEqual([0, 0, 35, 0]);
  });
});

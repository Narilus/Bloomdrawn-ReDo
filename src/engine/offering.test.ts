import { describe, expect, it } from 'vitest';
import { apply } from './combat.ts';
import type { CardDef, Registry, RelicDef, StatusDef } from './defs.ts';
import { evaluate, floor, formulaText, mul, stacks } from './formula.ts';
import { applyStatus } from './ops/applyStatus.ts';
import { discardHand } from './ops/discardHand.ts';
import { reduceStacks } from './ops/reduceStacks.ts';
import { volley } from './ops/volley.ts';
import { fixtureCombat, fixtureRegistry, testGain, withCardInHand } from './testing/fixtures.ts';

// The engine pieces the Rapture Sacrifice kit needs (docs/notes/sabina-kit.md, "What the engine
// needs"): a filter that leaves out a volley's hits, a rounded-down formula, and what a card does
// when it is discarded from the hand unplayed. The cap, the carried fraction, the fewest-stacks and
// highest-HP targets have their tests with their operations.

const owed: StatusDef = { id: 'test.owed', stacking: 'add' };
const relics: RelicDef[] = [
  { id: 'test.not-volley', triggers: [{ on: 'damageDealt', filter: { source: 'party', notVia: 'volley' }, do: [testGain('direct')] }] },
];
const card = (id: string, extra: Partial<CardDef>): CardDef => ({ id, name: id, owner: 'test.a', cost: 0, target: 'none', effects: [testGain('played')], ...extra });
const cards: CardDef[] = [
  card('test.volley', { effects: [volley(2, 3)] }),
  // Owes 4 when played; discarded unplayed, it pays 4 back.
  card('test.hymn', { effects: [applyStatus(owed, 4, 'self')], discarded: [reduceStacks(owed, 4)] }),
  card('test.clear-hand', { effects: [discardHand()] }),
];
const registry: Registry = {
  ...fixtureRegistry,
  cards: { ...fixtureRegistry.cards, ...Object.fromEntries(cards.map((c) => [c.id, c])) },
  statuses: { ...fixtureRegistry.statuses, [owed.id]: owed },
  relics: { ...fixtureRegistry.relics, ...Object.fromEntries(relics.map((r) => [r.id, r])) },
};

function play(state: ReturnType<typeof fixtureCombat>, id: string, target?: string) {
  const [s, c] = withCardInHand(state, id);
  const result = apply(s, { type: 'playCard', card: c.uid, ...(target ? { target } : {}) }, registry);
  if (!result.ok) throw new Error(result.reason);
  return result.state;
}

describe('a trigger filter by how the event came about', () => {
  it("passes a card's hit and leaves out a volley's", () => {
    const state = fixtureCombat(['test.dummy'], ['test.not-volley'], registry);
    expect(play(state, 'test.a.hit', 'e20').resources['direct']).toBe(1);
    expect(play(state, 'test.volley').resources['direct']).toBeUndefined();
  });
});

describe('a rounded-down formula', () => {
  it('rounds its term down, keeps whole products whole, and reads as such', () => {
    const state = fixtureCombat();
    state.enemies[0]!.statuses.push({ status: 'test.add', stacks: 27 });
    const half = floor(mul(stacks('test.add'), 0.5));
    expect(evaluate(half, state, { source: 'e20' }, registry)).toBe(13);
    expect(evaluate(floor(mul(0.1, 30)), state, { source: 'e20' }, registry)).toBe(3);
    expect(formulaText(half)).toBe('Test.add × 0.5, rounded down');
  });
});

describe('what a card does when it is discarded unplayed', () => {
  it('resolves when it is discarded at end of turn, as its owner, and not when it is played', () => {
    const [state] = withCardInHand(fixtureCombat(['test.dummy'], [], registry), 'test.hymn');
    const played = play(state, 'test.hymn');
    expect(played.party.statuses).toEqual([{ status: 'test.owed', stacks: 4 }]);
    // The second Hymn, still in hand, is discarded at cleanup and pays the 4 back.
    const ended = apply(played, { type: 'endTurn' }, registry);
    if (!ended.ok) throw new Error(ended.reason);
    expect(ended.state.party.statuses).toEqual([]);
  });

  it("resolves when a card's discard takes it from the hand", () => {
    let state = fixtureCombat(['test.dummy'], [], registry);
    state.party.statuses.push({ status: 'test.owed', stacks: 6 });
    [state] = withCardInHand(state, 'test.hymn');
    expect(play(state, 'test.clear-hand').party.statuses).toEqual([{ status: 'test.owed', stacks: 2 }]);
  });
});

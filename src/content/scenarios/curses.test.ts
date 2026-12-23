import { describe, expect } from 'vitest';
import { describeCardLive } from '../../engine/index.ts';
import { registry } from '../registry.ts';
import { scenario } from '../testing/scenario.ts';

// The Curses (docs/notes/run-variety.md, owner, 24 Dec). The starter party has 210 max HP, and
// Maelia stands at the front, so she is the instance owner and plays them. The training dummy never attacks.
const text = (state: Parameters<typeof describeCardLive>[1], id: string) =>
  describeCardLive(state.piles.hand.find((c) => c.card === id)!, state, registry);

describe('run-scoped Curses', () => {
  scenario('Hollow Ache: costs 1, and the party loses 3% of its current HP; discarded unplayed, 6% instead', {
    setup: { hand: ['curse.hollow-ache'], partyHp: 150 },
    play: [{ card: 'curse.hollow-ache' }],
    expect: { mana: 5, partyHp: 150 - 4 },
    check: ({ state, plays }) => {
      expect(text(plays[0]!.before, 'curse.hollow-ache')).toBe(
        'The party loses 4 HP (3% of current). If discarded from your hand unplayed, the party loses 9 HP (6% of current) instead.',
      );
      expect(plays[0]!.before.piles.hand.find((c) => c.card === 'curse.hollow-ache')!.owner).toBe('m0');
      expect(state.piles.discard.map((c) => c.card)).toContain('curse.hollow-ache');
    },
  });

  scenario('Hollow Ache discarded unplayed loses 6% of current HP', {
    setup: { hand: ['curse.hollow-ache'], partyHp: 150 },
    play: [{ endTurn: true }],
    expect: { partyHp: 150 - 9 },
  });

  scenario('Trembling Hand: costs 1, and the party gains 1 Weak; discarded unplayed, 2 Weak instead', {
    setup: { hand: ['curse.trembling-hand'] },
    play: [{ card: 'curse.trembling-hand' }],
    expect: { mana: 5 },
    check: ({ state, plays }) => {
      expect(text(plays[0]!.before, 'curse.trembling-hand')).toBe(
        'The party gains 1 Weak. If discarded from your hand unplayed, the party gains 2 Weak instead.',
      );
      expect(state.party.statuses).toEqual([{ status: 'status.weak', stacks: 1, fresh: 1 }]);
    },
  });

  scenario('Trembling Hand discarded unplayed gives the party 2 Weak', {
    setup: { hand: ['curse.trembling-hand'] },
    play: [{ endTurn: true }],
    check: ({ state }) => expect(state.party.statuses).toEqual([{ status: 'status.weak', stacks: 2 }]),
  });

  scenario('Blood Bloom: costs 1, and the party gains Bleed equal to 1% of its max HP; discarded unplayed, 2% instead', {
    setup: { hand: ['curse.blood-bloom'] },
    play: [{ card: 'curse.blood-bloom' }],
    expect: { mana: 5 },
    check: ({ state, plays }) => {
      expect(text(plays[0]!.before, 'curse.blood-bloom')).toBe(
        "The party gains 2 Bleed (1% of the party's max HP). If discarded from your hand unplayed, the party gains 4 Bleed (2% of the party's max HP) instead.",
      );
      expect(state.party.statuses).toEqual([{ status: 'status.bleed', stacks: 2 }]);
    },
  });

  scenario('Blood Bloom discarded unplayed gives 4 Bleed, which ticks for 4 and drops to 3', {
    setup: { hand: ['curse.blood-bloom'], partyHp: 150 },
    play: [{ endTurn: true }],
    expect: { partyHp: 150 - 4 },
    check: ({ state }) => expect(state.party.statuses).toEqual([{ status: 'status.bleed', stacks: 3 }]),
  });

  scenario('Sapping Knot: costs 0, and take 2 Mana debt; discarded unplayed, 3 Mana debt instead', {
    setup: { hand: ['curse.sapping-knot'] },
    play: [{ card: 'curse.sapping-knot' }],
    expect: { mana: 6 },
    check: ({ state, plays }) => {
      expect(text(plays[0]!.before, 'curse.sapping-knot')).toBe(
        'Take 2 Mana debt. If discarded from your hand unplayed, take 3 Mana debt instead.',
      );
      expect(state.manaDebt).toBe(2);
    },
  });

  scenario('Sapping Knot discarded unplayed takes 3 Mana debt from next turn', {
    setup: { hand: ['curse.sapping-knot'] },
    play: [{ endTurn: true }],
    expect: { mana: 6 - 3 },
  });
});

describe('combat-scoped Curses', () => {
  scenario('Gnawing Doubt plays for nothing', {
    setup: { hand: ['curse.gnawing-doubt'] },
    play: [{ card: 'curse.gnawing-doubt' }],
    expect: { mana: 5, partyHp: 210 },
    check: ({ state, plays }) => {
      expect(text(plays[0]!.before, 'curse.gnawing-doubt')).toBe(
        'If discarded from your hand unplayed, the party loses 8 HP (4% of current).',
      );
      expect(state.party.statuses).toEqual([]);
    },
  });

  scenario('Gnawing Doubt discarded unplayed costs the party 4% of its current HP', {
    setup: { hand: ['curse.gnawing-doubt'], partyHp: 150 },
    play: [{ endTurn: true }],
    expect: { partyHp: 150 - 6 },
    check: ({ plays }) =>
      expect(text(plays[0]!.before, 'curse.gnawing-doubt')).toBe(
        'If discarded from your hand unplayed, the party loses 6 HP (4% of current).',
      ),
  });
});

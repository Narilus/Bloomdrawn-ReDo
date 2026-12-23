import { describe, expect, it } from 'vitest';
import { apply, startCombat, type CombatState, type Command } from '../../engine/index.ts';
import { registry } from '../registry.ts';
import { STARTER_PARTY } from '../testing/scenario.ts';

// The first relics (docs/notes/m2-content.md), against a training dummy that never attacks.
const DUMMY = 'enemy.training-dummy';
const begin = (relics: string[]) => startCombat({ seed: 8, party: STARTER_PARTY, enemies: [DUMMY], relics }, registry).state;
function run(state: CombatState, command: Command) {
  const result = apply(state, command, registry);
  if (!result.ok) throw new Error(result.reason);
  return result;
}
const endTurn: Command = { type: 'endTurn' };
function hold(state: CombatState, card: string) {
  const owner = state.members.find((m) => m.character === registry.cards[card]?.owner)!;
  const instance = { uid: `c${state.nextUid++}`, card, owner: owner.id };
  state.piles.hand.push(instance);
  return instance;
}

describe('relics', () => {
  it('Brass Thimble: +1 Mana on the first turn only', () => {
    const state = begin(['relic.brass-thimble']);
    expect([state.mana, run(state, endTurn).state.mana]).toEqual([7, 6]);
  });

  it('Seed Packet: 2 Embryo at combat start', () => {
    expect(begin(['relic.seed-packet']).resources['embryo']).toBe(2);
  });

  it('Cracked Reliquary: Strike and Defense charge 5 more; other cards no more', () => {
    const state = begin(['relic.cracked-reliquary']);
    const strike = hold(state, 'agathe.strike');
    const choir = hold(state, 'agathe.call-the-choir');
    const struck = run(state, { type: 'playCard', card: strike.uid, target: state.enemies[0]!.id }).state;
    expect(struck.members[1]!.gauge).toBe(15);
    expect(run(struck, { type: 'playCard', card: choir.uid }).state.members[1]!.gauge).toBe(15);
  });

  it('Vigil Wax: a held Ritual at turn start draws a 6th card; without one, nothing', () => {
    const state = begin(['relic.vigil-wax']);
    const without = run(begin(['relic.vigil-wax']), endTurn).state;
    hold(state, 'anthe.votive-candle');
    expect([run(state, endTurn).state.piles.hand.length, without.piles.hand.length]).toEqual([6, 5]);
  });

  it("Midwife's Shears: consuming Embryo puts 1 Vulnerable on every enemy", () => {
    const state = begin(['relic.midwifes-shears']);
    state.resources['embryo'] = 2;
    const card = hold(state, 'maelia.bud-cutting');
    const after = run(state, { type: 'playCard', card: card.uid }).state;
    // Fresh: it landed this turn, so this turn's end won't count it down.
    expect(after.enemies[0]!.statuses).toEqual([{ status: 'status.vulnerable', stacks: 1, fresh: 1 }]);
  });

  it('Choir Bell: the Tentacles also volley at turn start', () => {
    const state = begin(['relic.choir-bell']);
    // Turn 1 start: First Hymn's Tentacle hits for 9. End of turn: 9. Turn 2 start: 9.
    expect(state.enemies[0]!.hp).toBe(600 - 9);
    expect(run(state, endTurn).state.enemies[0]!.hp).toBe(600 - 27);
  });

  it('Blooming Coin: +1 Mana every turn, and 3 damage to the party at turn start', () => {
    const state = begin(['relic.blooming-coin']);
    const next = run(state, endTurn).state;
    expect([state.mana, state.party.hp, next.mana, next.party.hp]).toEqual([7, 207, 7, 204]);
  });

  it('relic triggers resolve in acquisition order', () => {
    const order = (relics: string[]) => {
      const { state, events } = startCombat({ seed: 8, party: STARTER_PARTY, enemies: [DUMMY], relics }, registry);
      return events
        .filter((e) => e.type === 'resourceGained' && e.resource === 'mana')
        .map((e) => state.relics.find((r) => r.id === e.source)?.relic);
    };
    expect(order(['relic.brass-thimble', 'relic.blooming-coin'])).toEqual(['relic.brass-thimble', 'relic.blooming-coin']);
    expect(order(['relic.blooming-coin', 'relic.brass-thimble'])).toEqual(['relic.blooming-coin', 'relic.brass-thimble']);
  });

  // The M3 relic wave (docs/notes/run-variety.md, owner, 24 Dec).
  it('Tallow Candle: every member gains 10 ultimate charge at combat start', () => {
    expect(begin(['relic.tallow-candle']).members.map((m) => m.gauge)).toEqual([10, 10, 10, 10]);
  });

  it('Wandering Thread: at turn start the lowest ultimate gains 5, a tie broken from the seeded targeting stream', () => {
    const state = begin(['relic.wandering-thread']);
    const afterOne = state.members.map((m) => m.gauge);
    expect(afterOne.reduce((a, b) => a + b, 0)).toBe(5);
    expect(afterOne.filter((g) => g === 5)).toHaveLength(1);
    const afterTwo = run(state, endTurn).state.members.map((m) => m.gauge).sort((a, b) => a - b);
    expect(afterTwo).toEqual([0, 0, 5, 5]);
  });

  it('Knotted Cord: the first card each turn costs 1 less', () => {
    const state = begin(['relic.knotted-cord']);
    const first = hold(state, 'maelia.strike');
    const firstPlayed = run(state, { type: 'playCard', card: first.uid, target: state.enemies[0]!.id }).state;
    const second = hold(firstPlayed, 'agathe.strike');
    const secondPlayed = run(firstPlayed, { type: 'playCard', card: second.uid, target: state.enemies[0]!.id }).state;
    expect([state.mana, firstPlayed.mana, secondPlayed.mana]).toEqual([6, 6, 5]);
  });

  it('Ashen Pin: the first Exhaust card each turn gives 1 Mana', () => {
    const state = begin(['relic.ashen-pin']);
    const pod = hold(state, 'maelia.seed-pod');
    const first = run(state, { type: 'playCard', card: pod.uid }).state;
    expect(first.mana).toBe(7);
    const second = hold(first, 'maelia.seed-pod');
    expect(run(first, { type: 'playCard', card: second.uid }).state.mana).toBe(7);
  });

  it('Thorned Crown: the first card each combat resolves twice, and the next one only once', () => {
    const damage = (relics: string[]) => {
      const state = begin(relics);
      const strike = hold(state, 'maelia.strike');
      const after = run(state, { type: 'playCard', card: strike.uid, target: state.enemies[0]!.id }).state;
      return { lost: 600 - after.enemies[0]!.hp, after };
    };
    const plain = damage([]);
    const crowned = damage(['relic.thorned-crown']);
    expect(crowned.lost).toBe(plain.lost * 2);
    const second = hold(crowned.after, 'maelia.strike');
    const repeated = run(crowned.after, { type: 'playCard', card: second.uid, target: crowned.after.enemies[0]!.id }).state;
    expect(crowned.after.enemies[0]!.hp - repeated.enemies[0]!.hp).toBe(plain.lost);
  });

  it('Beaded Abacus: consuming a resource charges every member by 3 per point consumed', () => {
    const state = begin(['relic.beaded-abacus']);
    state.resources['embryo'] = 1;
    const strike = hold(state, 'maelia.strike');
    const after = run(state, { type: 'playCard', card: strike.uid, target: state.enemies[0]!.id }).state;
    // Strike's own 10 charges Maelia; the Abacus charges the party 3 for the one Embryo consumed.
    expect(after.members.map((m) => m.gauge)).toEqual([13, 3, 3, 3]);
  });

  it('Red Thread: the first two cards each turn cost 1 less, and the party loses 1% of its max HP at turn start', () => {
    const state = begin(['relic.red-thread']);
    let now = state;
    const mana: number[] = [];
    for (const card of ['maelia.strike', 'agathe.strike', 'leonora.strike']) {
      const held = hold(now, card);
      now = run(now, { type: 'playCard', card: held.uid, target: now.enemies[0]!.id }).state;
      mana.push(now.mana);
    }
    expect(mana).toEqual([6, 6, 5]);
    expect([state.party.hp, run(state, endTurn).state.party.hp]).toEqual([208, 206]);
  });

  it('Overfilled Vial: draw 1 more at turn start, and take 1 Mana debt at the end of each turn', () => {
    // No Leonora: her passive draws a card for the Mana debt, which this relic's test keeps out.
    const state = startCombat({ seed: 8, party: ['maelia', 'agathe', 'anthe', 'virelle'], enemies: [DUMMY], relics: ['relic.overfilled-vial'] }, registry).state;
    expect(state.piles.hand).toHaveLength(6);
    const next = run(state, endTurn).state;
    expect([state.mana, next.mana, next.piles.hand.length]).toEqual([6, 5, 6]);
  });
});

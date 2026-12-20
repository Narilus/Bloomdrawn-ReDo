import { describe, expect, it } from 'vitest';
import { apply, characterOf, startCombat, type CombatState, type Command, type EngineEvent } from '../../engine/index.ts';
import { CHARACTER_BANNER, WEAPON_BANNER } from '../banners.ts';
import { registry as gameRegistry } from '../registry.ts';
import { withoutCrit } from '../testing/scenario.ts';
import { upcomingRegistry } from '../testing/upcoming.ts';

// Sabina, the Offering Saint (owner-approved 20 Dec; docs/notes/sabina-kit.md), staged in
// content/upcoming/ until her art is picked. Numbers below are the note's placeholders and its
// worked examples. Level 1: 50 HP, 12 Attack, 12 Defense.

const registry = withoutCrit(upcomingRegistry);
const DUMMY = 'enemy.training-dummy';
const BIG = 'enemy.practice-dummy';
const HEART = 'weapon.votive-heart';
const SAC = 'status.sacrifice';
const RITE = 'status.offering-rite';
const OWED = 'status.self-sacrifice';

interface Options {
  party?: string[];
  dupes?: number;
  weapon?: { weapon: string; step?: number };
  enemies?: string[];
}

/** Turn 1 with an empty hand, no Domain counters and gauges at 0, so only what a test holds counts. */
function begin(options: Options = {}): CombatState {
  const party = options.party ?? ['sabina'];
  const state = startCombat(
    {
      seed: 3, party, enemies: options.enemies ?? [DUMMY],
      dupes: party.map((id) => (id === 'sabina' ? (options.dupes ?? 0) : 0)),
      weapons: party.map((id) => (id === 'sabina' ? (options.weapon ?? null) : null)),
    },
    registry,
  ).state;
  state.piles.draw.push(...state.piles.hand.splice(0));
  for (const key of Object.keys(state.resources)) if (!['sacrifice-keep', 'offering-rite-bonus'].includes(key)) state.resources[key] = 0;
  state.party.shield = 0;
  for (const m of state.members) m.gauge = 0;
  return state;
}
const sabina = (state: CombatState) => state.members.find((m) => m.character === 'sabina')!;
function hold(state: CombatState, card: string) {
  const owner = state.members.find((m) => m.character === registry.cards[card]!.owner)!.id;
  const instance = { uid: `c${state.nextUid++}`, card, owner };
  state.piles.hand.push(instance);
  return instance.uid;
}
function run(state: CombatState, command: Command) {
  const result = apply(state, command, registry);
  if (!result.ok) throw new Error(result.reason);
  return result;
}
const play = (state: CombatState, card: string, target?: number) =>
  run(state, { type: 'playCard', card: hold(state, card), ...(target !== undefined ? { target: state.enemies[target]!.id } : {}) });
const fire = (state: CombatState) => {
  sabina(state).gauge = 100;
  return run(state, { type: 'fireUltimate', member: sabina(state).id });
};
const endTurn = (state: CombatState) => run(state, { type: 'endTurn' });
const stacksOn = (state: CombatState, enemy: number, status: string) => state.enemies[enemy]!.statuses.find((s) => s.status === status)?.stacks ?? 0;
const owed = (state: CombatState) => state.party.statuses.find((s) => s.status === OWED)?.stacks ?? 0;
const applied = (events: EngineEvent[], status: string) => events.filter((e) => e.type === 'statusApplied' && e.status === status);

describe('Sabina is staged, not in the game', () => {
  it('with her stats and signature in the staging registry only', () => {
    expect(upcomingRegistry.characters['sabina']).toMatchObject({ domain: 'rapture', role: 'hybrid', stats: { hp: 50, attack: 12, defense: 12 } });
    expect(upcomingRegistry.weapons[HEART]).toMatchObject({ signature: 'sabina', rarity: 'ssr', main: { stat: 'attack', amount: 30 } });
    expect(gameRegistry.characters['sabina']).toBeUndefined();
    expect(gameRegistry.weapons[HEART]).toBeUndefined();
    expect(CHARACTER_BANNER.pool).not.toContain('sabina');
    expect(WEAPON_BANNER.pool).not.toContain(HEART);
  });
});

describe('Votive Debt', () => {
  it("turns 25% of her card's damage into Sacrifice on the target, rounded down; Defense gives Shield", () => {
    const state = begin();
    const strike = play(state, 'sabina.strike', 0);
    expect(state.enemies[0]!.hp - strike.state.enemies[0]!.hp).toBe(30);
    expect(stacksOn(strike.state, 0, SAC)).toBe(7);
    expect(play(strike.state, 'sabina.defense').state.party.shield).toBe(27);
  });

  it('counts a hit Shield absorbed in full', () => {
    const state = begin();
    state.enemies[0]!.shield = 20;
    expect(stacksOn(play(state, 'sabina.strike', 0).state, 0, SAC)).toBe(7);
  });

  it("never comes from her volleys' hits or from Sacrifice ticking", () => {
    const state = begin();
    Object.assign(state.resources, { tentacles: 4, potency: 10 });
    // The end-of-turn volley is hers (she holds Rapture's hooks): 40 damage, and no Sacrifice from it.
    expect(applied(endTurn(state).events, SAC)).toEqual([]);
    state.enemies[0]!.statuses.push({ status: SAC, stacks: 10 });
    const ticked = endTurn(state);
    expect(applied(ticked.events, SAC)).toEqual([]);
    expect(stacksOn(ticked.state, 0, SAC)).toBe(5);
  });

  it('P1 makes it 35%; The Heart\'s Vow adds 15 points for the rest of combat, on top', () => {
    expect(stacksOn(play(begin({ dupes: 1 }), 'sabina.strike', 0).state, 0, SAC)).toBe(10);
    const vowed = play(begin(), 'sabina.the-hearts-vow').state;
    expect(stacksOn(vowed, 0, RITE)).toBe(8);
    expect(sabina(vowed).transcended).toBe(true);
    // 25% + 15% of 30 is 12; Offering Rite's 8 stacks add 8% of 30, 2.4: 2 more.
    expect(stacksOn(play(vowed, 'sabina.strike', 0).state, 0, SAC)).toBe(14);
    const both = play(play(begin({ dupes: 1 }), 'sabina.the-hearts-vow').state, 'sabina.strike', 0).state;
    expect(stacksOn(both, 0, SAC)).toBe(15 + 2);
  });
});

describe('Sacrifice', () => {
  it('ticks at end of turn ignoring Shield, then keeps half, rounded down, until it is gone', () => {
    const state = begin();
    state.enemies[0]!.statuses.push({ status: SAC, stacks: 27 });
    state.enemies[0]!.shield = 100;
    const first = endTurn(state).state;
    expect(state.enemies[0]!.hp - first.enemies[0]!.hp).toBe(27);
    expect(stacksOn(first, 0, SAC)).toBe(13);
    first.enemies[0]!.statuses.find((s) => s.status === SAC)!.stacks = 1;
    const last = endTurn(first).state;
    expect(first.enemies[0]!.hp - last.enemies[0]!.hp).toBe(1);
    expect(stacksOn(last, 0, SAC)).toBe(0);
    expect(last.enemies[0]!.statuses).toEqual([]);
  });

  it('keeps three quarters, rounded down, at P5', () => {
    const state = begin({ dupes: 5 });
    state.enemies[0]!.statuses.push({ status: SAC, stacks: 21 });
    expect(stacksOn(endTurn(state).state, 0, SAC)).toBe(15);
  });
});

describe('Offering Rite', () => {
  it("Rite of Offering: 6 on all enemies, Shield and a card; then the note's Strike: 7 from Votive Debt, 1 from the Rite, 0.8 carried", () => {
    const state = begin({ enemies: [DUMMY, DUMMY] });
    const rite = play(state, 'sabina.rite-of-offering');
    expect([stacksOn(rite.state, 0, RITE), stacksOn(rite.state, 1, RITE)]).toEqual([6, 6]);
    expect(rite.state.party.shield).toBe(12);
    expect(rite.state.piles.hand).toHaveLength(1);
    const strike = play(rite.state, 'sabina.strike', 0).state;
    expect(stacksOn(strike, 0, SAC)).toBe(8);
    expect(strike.enemies[0]!.statuses.find((s) => s.status === RITE)!.carry).toBeCloseTo(0.8);
    // End of turn: 8 ticks, 4 are kept, and the Rite is gone after the tick.
    const ended = endTurn(strike).state;
    expect(strike.enemies[0]!.hp - ended.enemies[0]!.hp).toBe(8);
    expect(stacksOn(ended, 0, SAC)).toBe(4);
    expect(stacksOn(ended, 0, RITE)).toBe(0);
  });

  it("converts the party's Tentacle hits too, at end of turn before the tick, and stops at 20", () => {
    const state = begin();
    Object.assign(state.resources, { tentacles: 5, potency: 12 });
    state.enemies[0]!.statuses.push({ status: RITE, stacks: 10 });
    const ended = endTurn(state);
    // Five 12-damage hits at 10%: 6 Sacrifice, which ticks the same turn (6) and keeps 3.
    expect(applied(ended.events, SAC).reduce((n, e) => n + e.amount!, 0)).toBe(6);
    expect(stacksOn(ended.state, 0, SAC)).toBe(3);
    const capped = begin();
    capped.mana = 8;
    const four = [0, 1, 2, 3].reduce((s) => play(s, 'sabina.rite-of-offering').state, capped);
    expect(stacksOn(four, 0, RITE)).toBe(20);
  });

  it('P3: Rite of Offering costs 1', () => {
    const state = begin({ dupes: 3 });
    const p3 = state.piles.draw.find((c) => c.card.startsWith('sabina.rite-of-offering'))!;
    expect(p3.card).toBe('sabina.rite-of-offering-c3');
    expect(registry.cards[p3.card]!.cost).toBe(1);
  });
});

describe('Hymn of Debt and Self-Sacrifice', () => {
  it('gives 1 Mana and 2 cards, and owes 4% of max HP at the start of the next turn, ignoring Shield', () => {
    const state = begin();
    const mana = state.mana;
    const hymn = play(state, 'sabina.hymn-of-debt').state;
    expect(hymn.mana).toBe(mana + 1);
    expect(hymn.piles.hand).toHaveLength(2);
    expect(owed(hymn)).toBe(4);
    hymn.piles.hand.length = 0;
    const next = endTurn(hymn).state;
    // 4% of 50 is 2.
    expect(hymn.party.hp - next.party.hp).toBe(2);
    expect(owed(next)).toBe(0);
  });

  it('pays 4% back if it is discarded unplayed at end of turn, never below 0; Sin Eater pays 4% back too', () => {
    const state = begin();
    state.party.statuses.push({ status: OWED, stacks: 9 });
    hold(state, 'sabina.hymn-of-debt');
    const ended = endTurn(state);
    expect(state.party.hp - ended.state.party.hp).toBe(2);
    const fresh = begin();
    hold(fresh, 'sabina.hymn-of-debt');
    expect(endTurn(fresh).state.party.statuses).toEqual([]);
    const eater = begin();
    eater.party.statuses.push({ status: OWED, stacks: 5 });
    const ate = play(eater, 'sabina.sin-eater').state;
    expect(owed(ate)).toBe(1);
    expect(ate.party.shield).toBe(12);
    // Playable with nothing owed.
    expect(play(begin(), 'sabina.sin-eater').state.party.shield).toBe(12);
  });
});

describe('The Offered Heart', () => {
  it("the note's worked example: 24 Shield, 10 Rite, five 12s, a volley of five 12s, Sacrifice 27 ticking to 13, and 5% owed", () => {
    const state = begin();
    Object.assign(state.resources, { tentacles: 5, potency: 12 });
    const fired = fire(state);
    expect(fired.state.party.shield).toBe(24);
    expect(stacksOn(fired.state, 0, RITE)).toBe(10);
    expect(fired.events.filter((e) => e.type === 'damageDealt').map((e) => e.amount)).toEqual(Array(10).fill(12));
    expect(stacksOn(fired.state, 0, SAC)).toBe(15 + 6 + 6);
    expect(owed(fired.state)).toBe(5);
    // The turn's own volley fires again at end of turn: five more 12s convert 6 more before the tick.
    const ended = endTurn(fired.state).state;
    expect(stacksOn(ended, 0, SAC)).toBe(Math.floor((27 + 6) / 2));
    expect(fired.state.party.hp - ended.party.hp).toBe(2);
  });

  it('hits the enemy with the highest HP, chosen as it begins', () => {
    const fired = fire(begin({ enemies: [DUMMY, BIG] }));
    expect(fired.events.filter((e) => e.type === 'damageDealt').map((e) => e.target)).toEqual(Array(5).fill(fired.state.enemies[1]!.id));
  });

  it('Transcended: 15 Rite and 1.2 × Attack hits; P4: 15 and 1.2, Transcended 20 and 1.4', () => {
    const hits = (state: CombatState) => fire(state).events.filter((e) => e.type === 'damageDealt').map((e) => e.amount);
    const rite = (state: CombatState) => stacksOn(fire(state).state, 0, RITE);
    const transcended = (dupes = 0) => {
      const state = begin({ dupes });
      sabina(state).transcended = true;
      return state;
    };
    expect([rite(transcended()), hits(transcended())]).toEqual([15, Array(5).fill(14)]);
    // From P2 her Attack is 15: P4's hits are 1.2 × 15 = 18, Transcended 1.4 × 15 = 21.
    expect([rite(begin({ dupes: 4 })), hits(begin({ dupes: 4 }))]).toEqual([15, Array(5).fill(18)]);
    expect([rite(transcended(4)), hits(transcended(4))]).toEqual([20, Array(5).fill(21)]);
  });
});

describe("Sabina's Votive Heart", () => {
  it('makes each Offering Rite stack turn 25% more into Sacrifice (+0), 37.5% at +5', () => {
    const at = (step: number) => {
      const state = begin({ weapon: { weapon: HEART, step } });
      state.enemies[0]!.statuses.push({ status: RITE, stacks: 20 });
      // Her Strike at 20 Rite: Votive Debt's 25% of the hit, and the Rite's 20 × 1% × the bonus.
      const strike = play(state, 'sabina.strike', 0);
      const hit = strike.events.find((e) => e.type === 'damageDealt')!.amount!;
      return stacksOn(strike.state, 0, SAC) - Math.floor(hit * 0.25);
    };
    const attack = characterOf(begin({ weapon: { weapon: HEART } }).members[0]!, registry)!.stats.attack;
    expect(at(0)).toBe(Math.floor(Math.floor(2.5 * attack) * 0.2 * 1.25 + 1e-9));
    expect(at(5)).toBe(Math.floor(Math.floor(2.5 * attack) * 0.2 * 1.375 + 1e-9));
  });

  it('seeds Sacrifice on the enemy with the least, three times, choosing again each time, before the Tentacles', () => {
    const state = begin({ enemies: [DUMMY, DUMMY], weapon: { weapon: HEART } });
    Object.assign(state.resources, { tentacles: 1, potency: 1 });
    const { events } = endTurn(state);
    const seeds = applied(events, SAC);
    expect(seeds.map((e) => e.target)).toEqual([state.enemies[0]!.id, state.enemies[1]!.id, state.enemies[0]!.id]);
    const attack = characterOf(state.members[0]!, registry)!.stats.attack;
    expect(seeds.map((e) => e.amount)).toEqual(Array(3).fill(Math.floor(0.25 * attack)));
    expect(events.findIndex((e) => e.type === 'volleyFired')).toBeGreaterThan(events.indexOf(seeds[2]!));
  });
});

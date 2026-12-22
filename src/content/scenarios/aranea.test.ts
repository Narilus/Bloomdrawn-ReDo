import { describe, expect, it } from 'vitest';
import { apply, characterOf, forecast, seekTarget, startCombat, statusGauges, type CombatState, type Command, type EngineEvent } from '../../engine/index.ts';
import { CHARACTER_BANNER, WEAPON_BANNER } from '../banners.ts';
import { registry as gameRegistry } from '../registry.ts';
import { withoutCrit } from '../testing/scenario.ts';
import { upcomingRegistry } from '../testing/upcoming.ts';

// Aranea, the Last Thread (owner-approved 20 Dec; docs/notes/aranea-kit.md), staged in
// content/upcoming/ until her art is picked. Numbers below are the note's placeholders and its worked
// examples. Level 1: 50 HP, 12 Attack, 12 Defense. A Pursuit is 6 × 12 = 72 Final Verdict before Threads.

const registry = withoutCrit(upcomingRegistry);
const DUMMY = 'enemy.training-dummy';
const SPINDLE = 'weapon.spindle';
const FV = 'status.final-verdict';
const THREADS = 'status.threads';
const ANTHE_DEFENSE = 'anthe.defense';

interface Options {
  party?: string[];
  dupes?: number;
  weapon?: { weapon: string; step?: number };
  /** Who wields the weapon: Aranea unless another is named. */
  wielder?: string;
  enemies?: string[];
  threads?: number;
}

/** Turn 1 with an empty hand, 1000 party HP, no counters but the Thread cap, and gauges at 0. */
function begin(options: Options = {}): CombatState {
  const party = options.party ?? ['aranea', 'anthe'];
  const wielder = options.wielder ?? 'aranea';
  const state = startCombat(
    {
      seed: 3, party, enemies: options.enemies ?? [DUMMY, DUMMY],
      dupes: party.map((id) => (id === 'aranea' ? (options.dupes ?? 0) : 0)),
      weapons: party.map((id) => (id === wielder ? (options.weapon ?? null) : null)),
    },
    registry,
  ).state;
  state.piles.draw.push(...state.piles.hand.splice(0));
  for (const key of Object.keys(state.resources)) if (key !== 'thread-cap') state.resources[key] = 0;
  state.party.shield = 0;
  state.party.hp = state.party.maxHp = 1000;
  for (const m of state.members) m.gauge = 0;
  if (options.threads) state.party.statuses.push({ status: THREADS, stacks: options.threads });
  return state;
}
const aranea = (state: CombatState) => state.members.find((m) => m.character === 'aranea')!;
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
  aranea(state).gauge = 100;
  return run(state, { type: 'fireUltimate', member: aranea(state).id });
};
const endTurn = (state: CombatState) => run(state, { type: 'endTurn' });
const verdictOn = (state: CombatState, enemy: number) => state.enemies[enemy]!.statuses.find((s) => s.status === FV)?.stacks ?? 0;
const threadsOf = (state: CombatState) => state.party.statuses.find((s) => s.status === THREADS)?.stacks ?? 0;
const has = (state: CombatState, status: string) => state.party.statuses.some((s) => s.status === status);
const verdicts = (events: EngineEvent[]) => events.filter((e) => e.type === 'statusApplied' && e.status === FV).map((e) => e.amount);
const strands = (state: CombatState) => state.piles.hand.filter((c) => c.card === 'aranea.guiding-strand').length;

describe('Aranea is staged, not in the game', () => {
  it('with her stats and signature in the staging registry only', () => {
    expect(upcomingRegistry.characters['aranea']).toMatchObject({ domain: 'spirit', role: 'hybrid', stats: { hp: 50, attack: 12, defense: 12 } });
    expect(upcomingRegistry.weapons[SPINDLE]).toMatchObject({ signature: 'aranea', rarity: 'ssr', main: { stat: 'attack', amount: 30 } });
    expect(gameRegistry.characters['aranea']).toBeUndefined();
    expect(gameRegistry.weapons[SPINDLE]).toBeUndefined();
    expect(CHARACTER_BANNER.pool).not.toContain('aranea');
    expect(WEAPON_BANNER.pool).not.toContain(SPINDLE);
  });
});

describe('Weave the Verdict and Bind the Loom', () => {
  it('Weave, a Ritual, inflicts 3 × Attack Final Verdict on every enemy and creates a Guiding Strand', () => {
    expect(registry.cards['aranea.weave-the-verdict']).toMatchObject({ cost: 3, keywords: ['ritual'] });
    const state = begin();
    const { state: after, events } = play(state, 'aranea.weave-the-verdict');
    expect(verdicts(events)).toEqual([36, 36]);
    expect(events.some((e) => e.type === 'damageDealt')).toBe(false);
    expect(strands(after)).toBe(1);
  });

  it('Bind the Loom: 1.5 × Defense Shield, a draw, and the next Weave creates 2 more Strands for each Bind, using them up', () => {
    const state = begin();
    state.mana = 20; // two Binds and two Weaves
    const bound = play(state, 'aranea.bind-the-loom').state;
    expect(bound.party.shield).toBe(18);
    expect(bound.piles.hand.length).toBe(1);
    const twice = play(bound, 'aranea.bind-the-loom').state;
    const before = strands(twice);
    const woven = play(twice, 'aranea.weave-the-verdict').state;
    expect(strands(woven) - before).toBe(5);
    expect(has(woven, 'status.loom-bound')).toBe(false);
    expect(strands(play(woven, 'aranea.weave-the-verdict').state) - strands(woven)).toBe(1);
  });

  it('P3: Weave costs 2 and inflicts 4.5 × Attack, still a Ritual (15 Attack from P2)', () => {
    const state = begin({ dupes: 3 });
    const weave = state.piles.draw.find((c) => registry.cards[c.card]?.variantOf === 'aranea.weave-the-verdict');
    expect(weave && registry.cards[weave.card]).toMatchObject({ cost: 2, keywords: ['ritual'] });
    expect(verdicts(play(state, weave!.card).events)).toEqual([67, 67]); // 4.5 × 15 = 67.5
  });
});

describe('Guiding Strand and Threads', () => {
  it('costs 2% of max HP plus 0.2% a Thread held, ignoring Shield; gains a Thread up to 3; leaves when played', () => {
    let state = begin();
    state.party.shield = 50;
    const lost: number[] = [];
    for (let i = 0; i < 4; i++) {
      const hp = state.party.hp;
      state = play(state, 'aranea.guiding-strand').state;
      lost.push(hp - state.party.hp);
    }
    expect(lost).toEqual([20, 22, 24, 26]);
    expect(threadsOf(state)).toBe(3);
    expect(state.party.shield).toBe(50);
    expect(registry.cards['aranea.guiding-strand']).toMatchObject({ cost: 0, generated: true, keywords: ['fleeting'] });
  });

  it('P5: Threads cap at 5', () => {
    let state = begin({ dupes: 5 });
    for (let i = 0; i < 6; i++) state = play(state, 'aranea.guiding-strand').state;
    expect(threadsOf(state)).toBe(5);
  });

  it('Loom of Fate: her Final Verdict is 10% higher a Thread held (P1: 15%), Pursuits and cards alike', () => {
    expect(verdicts(play(begin({ threads: 3 }), 'aranea.measure-the-thread', 0).events)).toEqual([23]); // 18 × 1.3 = 23.4
    expect(verdicts(play(begin({ threads: 3, dupes: 1 }), 'aranea.measure-the-thread', 0).events)).toEqual([26]); // 18 × 1.45 = 26.1
  });
});

describe('Pursuit: Sever the Thread', () => {
  it('Cut the Thread: a free Pursuit, 6 × Attack on the enemy with the lowest HP, sparing the Threads', () => {
    const state = begin({ threads: 3 });
    state.enemies[0]!.hp = 500;
    const { state: after, events } = play(state, 'aranea.cut-the-thread');
    expect(verdicts(events)).toEqual([93]); // 72 × 1.3 = 93.6
    expect(verdictOn(after, 0)).toBe(93);
    expect(threadsOf(after)).toBe(3);
  });

  it('executes an enemy at once when its Final Verdict reaches its HP, and the fight goes on against the rest', () => {
    const state = begin();
    state.enemies[1]!.hp = 70;
    const { state: after, events } = play(state, 'aranea.cut-the-thread');
    expect(after.enemies[1]!.hp).toBe(0);
    expect(events.find((e) => e.type === 'enemyDefeated')).toMatchObject({ target: after.enemies[1]!.id, status: FV, source: aranea(state).id });
    expect(after.phase).toBe('player');
  });
});

describe('The Loom Closes', () => {
  it('Shield, a Pursuit that spends a Thread first, then one for each card another member plays this turn, not her own', () => {
    const state = begin({ threads: 3 });
    const fired = fire(state);
    expect(fired.state.party.shield).toBe(24);
    expect(verdicts(fired.events)).toEqual([86]); // 2 left: 72 × 1.2 = 86.4
    const other = play(fired.state, ANTHE_DEFENSE);
    expect(verdicts(other.events)).toEqual([79]); // 1 left: 72 × 1.1 = 79.2
    expect(verdicts(play(other.state, 'aranea.defense').events)).toEqual([]);
    const last = play(other.state, ANTHE_DEFENSE);
    expect(verdicts(last.events)).toEqual([72]);
    expect(verdicts(play(last.state, ANTHE_DEFENSE).events)).toEqual([]); // no Thread left
    expect(has(endTurn(last.state).state, 'status.loom-closed')).toBe(false);
  });

  it('with no Thread the first Pursuit does nothing, but the window opens', () => {
    const fired = fire(begin());
    expect(verdicts(fired.events)).toEqual([]);
    expect(has(fired.state, 'status.loom-closed')).toBe(true);
  });

  it('Transcended: Pursuits spend no Threads this turn, the first included, each at the full bonus', () => {
    const set = play(begin({ threads: 3 }), 'aranea.the-loom-is-set').state;
    expect(aranea(set).transcended).toBe(true);
    const fired = fire(set);
    expect(verdicts(fired.events)).toEqual([93]);
    const other = play(fired.state, ANTHE_DEFENSE);
    // The Loom Is Set's free Pursuit and the window's both fire on the first card.
    expect(verdicts(other.events)).toEqual([93, 93]);
    expect(threadsOf(other.state)).toBe(3);
  });

  it('P4: Final Verdict of 1.5 × Attack on all enemies after the Shield, before the Pursuit', () => {
    const fired = fire(begin({ dupes: 4, threads: 3 }));
    // 15 Attack from P2 and 15% a Thread from P1. The AOE resolves at 3 Threads (22.5 × 1.45 = 32.6);
    // the Pursuit spends one first (90 × 1.3).
    expect(verdicts(fired.events)).toEqual([32, 32, 117]);
  });
});

describe('The Loom Is Set', () => {
  it('creates 2 Strands, charges 35 and exhausts; then the first card another member plays each turn performs a free Pursuit', () => {
    expect(registry.cards['aranea.the-loom-is-set']).toMatchObject({ cost: 4, charge: 35, keywords: ['exhaust'] });
    const set = play(begin(), 'aranea.the-loom-is-set').state;
    expect(strands(set)).toBe(2);
    const first = play(set, ANTHE_DEFENSE);
    expect(verdicts(first.events)).toEqual([72]);
    expect(verdicts(play(first.state, ANTHE_DEFENSE).events)).toEqual([]);
    const next = endTurn(first.state).state;
    next.piles.hand.splice(0);
    expect(verdicts(play(next, ANTHE_DEFENSE).events)).toEqual([72]);
  });
});

describe("Aranea's Spindle", () => {
  it('her first Strike and first Defense each turn perform a free Pursuit with 20% more, her Thread bonus included', () => {
    const state = begin({ weapon: { weapon: SPINDLE }, threads: 3 });
    const attack = characterOf(aranea(state), registry)!.stats.attack;
    const each = Math.floor(6 * attack * 1.2 * 1.3 + 1e-9);
    const struck = play(state, 'aranea.strike', 0);
    expect(verdicts(struck.events)).toEqual([each]);
    expect(verdicts(play(struck.state, 'aranea.strike', 0).events)).toEqual([]);
    expect(verdicts(play(struck.state, 'aranea.defense').events)).toEqual([each]);
    expect(threadsOf(struck.state)).toBe(3);
  });

  it('+5: 30% more', () => {
    const state = begin({ weapon: { weapon: SPINDLE, step: 5 } });
    const attack = characterOf(aranea(state), registry)!.stats.attack;
    expect(verdicts(play(state, 'aranea.defense').events)).toEqual([Math.floor(6 * attack * 1.3 + 1e-9)]);
  });

  it("another wielder's Pursuits use her own Attack and only the Spindle's bonus, not Aranea's Threads", () => {
    const state = begin({ weapon: { weapon: SPINDLE }, wielder: 'anthe', threads: 3 });
    const anthe = state.members.find((m) => m.character === 'anthe')!;
    const attack = characterOf(anthe, registry)!.stats.attack;
    expect(verdicts(play(state, ANTHE_DEFENSE).events)).toEqual([Math.floor(6 * attack * 1.2 + 1e-9)]);
  });
});

describe('What the HUD shows of Threads and Pursuits', () => {
  const ids = (state: CombatState) => state.enemies.map((e) => e.id);
  const strike = (state: CombatState, target: number) => ({ type: 'playCard' as const, card: hold(state, 'aranea.strike'), target: ids(state)[target]! });

  it('Threads show over their cap, empty included, with what they add to Final Verdict now', () => {
    expect(statusGauges(begin(), registry)).toEqual([{ status: THREADS, stacks: 0, cap: 3, boosts: { status: FV, percent: 0 } }]);
    expect(statusGauges(begin({ threads: 2 }), registry)).toMatchObject([{ stacks: 2, cap: 3, boosts: { percent: 20 } }]);
    expect(statusGauges(begin({ threads: 3, dupes: 5 }), registry)).toMatchObject([{ stacks: 3, cap: 5, boosts: { percent: 45 } }]);
    expect(statusGauges(begin({ party: ['anthe'] }), registry)).toEqual([]);
  });

  it('the mark is on the living enemy with the lowest HP, the earlier slot on a tie, for a party with a Pursuit', () => {
    const state = begin();
    expect(seekTarget(state, registry)).toEqual({ target: ids(state)[0], status: FV });
    state.enemies[1]!.hp -= 1;
    expect(seekTarget(state, registry)?.target).toBe(ids(state)[1]);
    state.enemies[1]!.hp = 0;
    expect(seekTarget(state, registry)?.target).toBe(ids(state)[0]);
    expect(seekTarget(begin({ party: ['anthe'] }), registry)).toBeUndefined();
    expect(seekTarget(begin({ party: ['anthe'], wielder: 'anthe', weapon: { weapon: SPINDLE } }), registry)?.status).toBe(FV);
  });

  it('a readied Strike with the Spindle shows its Pursuit where the Strike will leave the lowest HP, not where it is now', () => {
    const state = begin({ weapon: { weapon: SPINDLE }, threads: 1 });
    state.enemies[0]!.hp = 300;
    state.enemies[1]!.hp = 301;
    const command = strike(state, 1);
    const coming = forecast(state, command, registry)!;
    const landed = run(state, command).events.filter((e) => e.type === 'statusApplied' && e.status === FV);
    expect(landed).toHaveLength(1);
    expect(coming.seeks).toEqual([{ target: ids(state)[1], status: FV, amount: landed[0]!.amount, times: 1 }]);
    expect(coming.executions).toEqual([]);
  });

  it('a card that wakes no Pursuit shows none', () => {
    const state = begin();
    expect(forecast(state, strike(state, 0), registry)?.seeks).toEqual([]);
  });

  it('The Loom Closes: the ultimate, then each other card, shows its Pursuit and the Thread it spends', () => {
    const state = begin({ threads: 2 });
    aranea(state).gauge = 100;
    const ultimate = forecast(state, { type: 'fireUltimate', member: aranea(state).id }, registry)!;
    expect(ultimate.seeks).toMatchObject([{ target: ids(state)[0], amount: 79, times: 1 }]); // 72 × 1.1, a Thread spent first
    expect(ultimate.party.find((s) => s.status === THREADS)?.stacks).toBe(1);
    const closed = fire(state).state;
    const next = forecast(closed, { type: 'playCard', card: hold(closed, ANTHE_DEFENSE) }, registry)!;
    expect(next.seeks).toMatchObject([{ amount: 72 }]);
    expect(next.party.some((s) => s.status === THREADS)).toBe(false);
  });

  it('marks an execution however it comes about: by the Pursuit, or by damage meeting the stacks already there', () => {
    const state = begin();
    state.enemies[1]!.hp = 72;
    const cut = forecast(state, { type: 'playCard', card: hold(state, 'aranea.cut-the-thread') }, registry)!;
    expect(cut.executions).toEqual([{ target: ids(state)[1], bar: false }]);
    const held = play(begin(), 'aranea.measure-the-thread', 0).state; // 18 stacks
    held.enemies[0]!.hp = 40; // Strike deals 30
    expect(forecast(held, strike(held, 0), registry)?.executions).toEqual([{ target: ids(held)[0], bar: false }]);
  });

  it('gives no crit away and changes nothing: with crits certain, it still shows the plain hit', () => {
    const state = begin({ weapon: { weapon: SPINDLE } });
    const { characters } = registry;
    const certain = { ...registry, characters: { ...characters, aranea: { ...characters['aranea']!, stats: { ...characters['aranea']!.stats, critRate: 100 } } } };
    state.enemies[0]!.hp = 300;
    state.enemies[1]!.hp = 400;
    const command = strike(state, 1); // a crit would leave enemy 1 lower; the plain hit doesn't
    const hit = apply({ ...structuredClone(state), noCrit: true }, command, certain);
    const plain = hit.ok ? 400 - hit.state.enemies[1]!.hp : 0;
    state.enemies[1]!.hp = 300 + plain + 1;
    const before = structuredClone(state);
    expect(forecast(state, command, certain)?.seeks[0]?.target).toBe(ids(state)[0]);
    expect(state).toEqual(before);
    expect(run(state, command).state.noCrit).toBeUndefined();
    const real = apply(state, command, certain);
    expect(real.ok && real.events.find((e) => e.via === 'lowestHp')?.target).toBe(ids(state)[1]);
  });
});

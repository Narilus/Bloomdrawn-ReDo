import { describe, expect, it } from 'vitest';
import { apply, describeCard, describeCardLive, describeKit, showStats, startCombat, type CombatState, type Command, type EngineEvent } from '../../engine/index.ts';
import { registry as gameRegistry } from '../registry.ts';
import { withoutCrit } from '../testing/scenario.ts';
import { upcomingRegistry } from '../testing/upcoming.ts';

// The quartet kits (owner-approved 20 Dec; docs/notes/quartet-kits.md): Faustina, Lian and Beatrix,
// staged in `content/upcoming/` until they have art. Numbers below are the note's placeholders.

const registry = withoutCrit(upcomingRegistry);
const DUMMY = 'enemy.training-dummy';
const NEW = ['faustina', 'lian', 'beatrix'];
const SIGNATURES = { faustina: 'weapon.sealed-door', lian: 'weapon.foundation-stele', beatrix: 'weapon.last-word' };

interface Options {
  dupes?: Record<string, number>;
  weapons?: Record<string, { weapon: string; step?: number }>;
  enemies?: string[];
}

/** Turn 1 with an empty hand, no Domain counters and every gauge at 0, so only what a test holds counts. */
function begin(party: string[], options: Options = {}): CombatState {
  const weapons = options.weapons && party.map((id) => options.weapons![id] ?? null);
  const state = startCombat(
    { seed: 3, party, enemies: options.enemies ?? [DUMMY], dupes: party.map((id) => options.dupes?.[id] ?? 0), ...(weapons && { weapons }) },
    registry,
  ).state;
  state.piles.draw.push(...state.piles.hand.splice(0));
  for (const key of Object.keys(state.resources)) state.resources[key] = 0;
  state.party.shield = 0;
  for (const m of state.members) m.gauge = 0;
  return state;
}
const member = (state: CombatState, character: string) => state.members.find((m) => m.character === character)!;
/** Puts a card in hand, owned by its character. */
function hold(state: CombatState, card: string) {
  const owner = member(state, registry.cards[card]!.owner!).id;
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
const fire = (state: CombatState, character: string, target?: number) => {
  const m = member(state, character);
  m.gauge = 100;
  return run(state, { type: 'fireUltimate', member: m.id, ...(target !== undefined ? { target: state.enemies[target]!.id } : {}) });
};
const dealt = (events: EngineEvent[]) => events.filter((e) => e.type === 'damageDealt').map((e) => e.amount);
const mark = (state: CombatState, enemy: number, marks: Record<string, number>) => {
  for (const [status, stacks] of Object.entries(marks)) state.enemies[enemy]!.statuses.push({ status: `status.${status}`, stacks });
};

describe('the quartet kits are staged, not in the game', () => {
  it('are valid content in the staging registry, with their roles, stats and signatures, and not yet playable', () => {
    expect(upcomingRegistry.characters['faustina']).toMatchObject({ domain: 'rapture', role: 'support', stats: { hp: 55, attack: 9, defense: 15 } });
    expect(upcomingRegistry.characters['lian']).toMatchObject({ domain: 'spirit', role: 'sentinel', stats: { hp: 65, attack: 6, defense: 18 } });
    expect(upcomingRegistry.characters['beatrix']).toMatchObject({ domain: 'unbound', role: 'attacker', stats: { hp: 50, attack: 15, defense: 9 } });
    for (const [character, weapon] of Object.entries(SIGNATURES)) {
      expect(upcomingRegistry.weapons[weapon]).toMatchObject({ signature: character, rarity: 'ssr' });
      expect(gameRegistry.characters[character]).toBeUndefined();
      expect(gameRegistry.weapons[weapon]).toBeUndefined();
    }
    expect(upcomingRegistry.weapons[SIGNATURES.beatrix]!.main.stat).toBe('attack');
  });

  it('every card, passive and ultimate reads without a leftover slot, at every Potential level', () => {
    for (const character of NEW) {
      for (const level of [0, 1, 3, 4, 5]) {
        const state = begin([character], { dupes: { [character]: level } });
        const kit = describeKit(state, state.members[0]!.id, registry);
        for (const text of [kit.passive, kit.ultimate]) expect(text).not.toMatch(/[{}]/);
        state.members[0]!.transcended = true;
        expect(describeKit(state, state.members[0]!.id, registry).ultimate).not.toMatch(/[{}]/);
      }
      for (const def of Object.values(registry.cards).filter((c) => c.owner === character)) expect(describeCard(def, registry)).not.toMatch(/[{}]/);
    }
  });
});

describe('Faustina', () => {
  it('Candlemas: 1.5 × Defense Shield, and for a Tentacle 1.5 × more, plus Wax Seal: 0.5 × Defense and 10 charge', () => {
    const none = play(begin(['faustina', 'agathe']), 'faustina.candlemas');
    expect([none.state.party.shield, member(none.state, 'faustina').gauge]).toEqual([22, 0]);
    const state = begin(['faustina', 'agathe']);
    state.resources['tentacles'] = 3;
    const spent = play(state, 'faustina.candlemas');
    // 22 + 22 + 7 (Defense 15).
    expect([spent.state.party.shield, member(spent.state, 'faustina').gauge, spent.state.resources['tentacles']]).toEqual([51, 10, 2]);
  });

  it('The Door Is Barred consumes 2 Tentacles: Shield, 2 cards, 20 charge from Wax Seal beside its 35; at P5 one card more', () => {
    const state = begin(['faustina', 'agathe']);
    state.resources['tentacles'] = 2;
    const result = play(state, 'faustina.the-door-is-barred');
    // 45 + 30 + 15.
    expect([result.state.party.shield, result.state.piles.hand.length, member(result.state, 'faustina').gauge]).toEqual([90, 2, 55]);
    const p5 = begin(['faustina', 'agathe'], { dupes: { faustina: 5 } });
    p5.resources['tentacles'] = 2;
    expect(play(p5, 'faustina.the-door-is-barred').state.piles.hand.length).toBe(3);
  });

  it('a card that finds too few Tentacles spends none: no Wax Seal, the base effect only', () => {
    const state = begin(['faustina', 'agathe']);
    state.resources['tentacles'] = 1;
    const result = play(state, 'faustina.the-door-is-barred');
    expect([result.state.party.shield, result.state.resources['tentacles'], member(result.state, 'faustina').gauge]).toEqual([45, 1, 35]);
  });

  it('Candlemas Vigil: 2 × Defense now, then 0.75 × Defense at each turn start, stacking per firing; Transcended 1 ×; P4 +0.25', () => {
    const once = fire(begin(['faustina', 'agathe']), 'faustina');
    expect(once.state.party.shield).toBe(30);
    expect(run(once.state, { type: 'endTurn' }).state.party.shield).toBe(11);
    const twice = fire(once.state, 'faustina');
    expect(run(twice.state, { type: 'endTurn' }).state.party.shield).toBe(22);
    const lasting = (level: number, transcended: boolean) => {
      const state = begin(['faustina', 'agathe'], { dupes: { faustina: level } });
      member(state, 'faustina').transcended = transcended;
      return run(fire(state, 'faustina').state, { type: 'endTurn' }).state.party.shield;
    };
    // Defense 15, and 18 from P2.
    expect([lasting(0, true), lasting(4, false), lasting(4, true)]).toEqual([15, 18, 22]);
  });

  it("Faustina's Sealed Door: the party gains 50% of the wielder's Defense per Tentacle she consumes, 75% at +5", () => {
    const gained = (step: number) => {
      const state = begin(['faustina', 'agathe'], { weapons: { faustina: { weapon: SIGNATURES.faustina, step } } });
      state.resources['tentacles'] = 2;
      return play(state, 'faustina.the-door-is-barred').events.filter((e) => e.type === 'shieldGained').map((e) => e.amount);
    };
    // Defense 15 × 1.3 = 20 with the main stat: 60 + 40, Wax Seal 20, the signature 20 (+0) or 30 (+5).
    expect(gained(0)).toEqual([60, 40, 20, 20]);
    expect(gained(5)).toEqual([60, 40, 20, 30]);
  });
});

describe('Lian', () => {
  it('Stele Fall deals Defense × (0.5 + Essence) to all enemies and Foundation gives 0.75 × Defense; it spends no Essence', () => {
    const weak = play(begin(['lian', 'kibane'], { enemies: [DUMMY, DUMMY] }), 'lian.stele-fall');
    expect(dealt(weak.events)).toEqual([9, 9]);
    expect(weak.state.party.shield).toBe(13);
    const state = begin(['lian', 'kibane']);
    state.resources['essence'] = 10;
    const strong = play(state, 'lian.stele-fall');
    expect(dealt(strong.events)).toEqual([189]);
    expect(strong.state.resources['essence']).toBe(10);
  });

  // The owner saw Stele Fall's formula written out with no number (20 Dec): its texts take amount slots.
  it('her damage texts show numbers: hers outside a fight, one live number in it', () => {
    const outside = (card: string) => describeCard(registry.cards[card]!, registry, showStats(registry.characters['lian']!.stats), { keywords: false, charge: false });
    expect(outside('lian.stele-fall')).toBe('Deal 9 + 18 × Essence damage to all enemies.');
    expect(outside('lian.falling-slab')).toBe('Deal 18 + 18 × Essence damage to an enemy.');
    const state = begin(['lian', 'kibane']);
    state.resources['essence'] = 2;
    const live = (card: string) => describeCardLive({ uid: 'x', card, owner: member(state, 'lian').id }, state, registry, { keywords: false, charge: false });
    expect(live('lian.stele-fall')).toBe('Deal 45 damage to all enemies.');
    expect(live('lian.stele-fall-c3')).toBe('Deal 45 damage to all enemies.');
    expect(live('lian.falling-slab')).toBe('Deal 54 damage to an enemy.');
    expect(describeKit(state, member(state, 'lian').id, registry).ultimate).toContain('Deal 36 damage to all enemies.');
  });

  it('Foundation answers only her own Rituals; P1 gives 1 × Defense, P5 also 1 Essence', () => {
    const theirs = begin(['lian', 'kibane']);
    theirs.resources['essence'] = 1;
    expect(play(theirs, 'kibane.foxfire-wisp').state.party.shield).toBe(0);
    expect(play(begin(['lian', 'kibane']), 'lian.stone-chant').state.party.shield).toBe(9);
    expect(play(begin(['lian', 'kibane'], { dupes: { lian: 1 } }), 'lian.stele-fall').state.party.shield).toBe(18);
    const p5 = play(begin(['lian', 'kibane'], { dupes: { lian: 5 } }), 'lian.stele-fall');
    // Defense 21 from P2.
    expect([p5.state.party.shield, p5.state.resources['essence']]).toEqual([21, 1]);
  });

  it('The Mountain Answers: Defense × (1 + 0.5 × Essence) to all enemies and 1 × Defense Shield, consuming nothing; Transcended 0.75 and 2 ×; P4 +0.25', () => {
    const at = (level: number, transcended: boolean) => {
      const state = begin(['lian', 'kibane'], { dupes: { lian: level } });
      state.resources['essence'] = 4;
      member(state, 'lian').transcended = transcended;
      const result = fire(state, 'lian');
      expect(result.state.resources['essence']).toBe(4);
      return [dealt(result.events)[0], result.state.party.shield];
    };
    expect(at(0, false)).toEqual([54, 18]);
    expect(at(0, true)).toEqual([72, 36]);
    // Defense 21 from P2: 21 × 4 and 21 × 5.
    expect(at(4, false)).toEqual([84, 21]);
    expect(at(4, true)).toEqual([105, 42]);
  });

  it("Lian's Foundation Stele: the first Shield she gains each turn deals 50% of her Defense to all enemies, 75% at +5", () => {
    const hits = (step: number) => {
      const state = begin(['lian', 'kibane'], { enemies: [DUMMY, DUMMY], weapons: { lian: { weapon: SIGNATURES.lian, step } } });
      const first = play(state, 'lian.defense');
      const second = run(first.state, { type: 'playCard', card: hold(first.state, 'lian.defense') });
      return [dealt(first.events), dealt(second.events)];
    };
    // Defense 18 × 1.3 = 23 with the main stat.
    expect(hits(0)).toEqual([[11, 11], []]);
    expect(hits(5)).toEqual([[17, 17], []]);
  });
});

describe('Beatrix', () => {
  it('Indictment applies Weak and Vulnerable before its damage, so Verdict and Vulnerable count', () => {
    const result = play(begin(['beatrix', 'hester']), 'beatrix.indictment', 0);
    // 18 × 1.3 × 1.5.
    expect(dealt(result.events)).toEqual([35]);
    expect(result.state.enemies[0]!.statuses.map((s) => [s.status, s.stacks])).toEqual([
      ['status.weak', 1],
      ['status.vulnerable', 1],
    ]);
  });

  it('Reckoning adds 0.4 × Attack for each Weak and Vulnerable on the enemy; P3 costs 1', () => {
    expect(dealt(play(begin(['beatrix', 'hester']), 'beatrix.reckoning', 0).events)).toEqual([27]);
    const state = begin(['beatrix', 'hester']);
    mark(state, 0, { weak: 2, vulnerable: 2 });
    // (27 + 24) × 1.3 × 1.5.
    expect(dealt(play(state, 'beatrix.reckoning', 0).events)).toEqual([99]);
    expect(registry.cards['beatrix.reckoning-c3']!.cost).toBe(1);
  });

  it('Last Word hits the enemy she aims at: 3 × Attack plus 1.5 × per Weak and Vulnerable on it; Transcended 4 and 2; P4 +1', () => {
    const at = (level: number, transcended: boolean) => {
      const state = begin(['beatrix', 'hester'], { enemies: [DUMMY, DUMMY], dupes: { beatrix: level } });
      mark(state, 1, { weak: 2, vulnerable: 2 });
      member(state, 'beatrix').transcended = transcended;
      const result = fire(state, 'beatrix', 1);
      expect(result.state.enemies[0]!.hp).toBe(state.enemies[0]!.hp);
      return dealt(result.events);
    };
    // 135 × 1.3 × 1.5; 180 × 1.95; at P4 Attack 18: (72 + 108) × 1.95 and (90 + 144) × 1.95 (P1's 45%: × 2.175).
    expect(at(0, false)).toEqual([263]);
    expect(at(0, true)).toEqual([351]);
    expect(at(4, false)).toEqual([391]);
    expect(at(4, true)).toEqual([508]);
  });

  it('The Verdict Is In applies 2 Weak and 2 Vulnerable and draws 2', () => {
    const result = play(begin(['beatrix', 'hester']), 'beatrix.the-verdict-is-in', 0);
    expect(result.state.enemies[0]!.statuses.map((s) => s.stacks)).toEqual([2, 2]);
    expect(result.state.piles.hand).toHaveLength(2);
  });

  it('Verdict counts Weak or Vulnerable only; at P5, Bleed or Poison too', () => {
    const strike = (level: number) => {
      const state = begin(['beatrix', 'hester'], { dupes: { beatrix: level } });
      mark(state, 0, { bleed: 3 });
      return dealt(play(state, 'beatrix.strike', 0).events);
    };
    // 2.2 × 18 = 39.6; × 1.45 at P5.
    expect([strike(4), strike(5)]).toEqual([[39], [57]]);
  });

  it("Beatrix's Last Word: her cards deal 15% more to a marked enemy (22.5% at +5), and her first kill each turn gives 1 Mana", () => {
    const state = begin(['beatrix', 'hester'], { enemies: [DUMMY, DUMMY], weapons: { beatrix: { weapon: SIGNATURES.beatrix } } });
    mark(state, 0, { weak: 1 });
    // Attack 15 × 1.3 = 20: 44 × 1.3 × 1.15.
    expect(dealt(play(structuredClone(state), 'beatrix.strike', 0).events)).toEqual([65]);
    for (const e of state.enemies) e.hp = 1;
    const mana = state.mana;
    const first = play(state, 'beatrix.strike', 0);
    expect(first.state.mana).toBe(mana);
    const second = play(first.state, 'beatrix.strike', 1);
    expect(second.state.mana).toBe(mana - 1);
  });
});

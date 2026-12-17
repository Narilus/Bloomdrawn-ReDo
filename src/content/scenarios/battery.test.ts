import { describe, expect, it } from 'vitest';
import { apply, choicesOf, GAUGE_MAX, startCombat, type CombatState, type Command } from '../../engine/index.ts';
import { registry as gameRegistry } from '../registry.ts';
import { withoutCrit } from '../testing/scenario.ts';
import { upcomingRegistry } from '../testing/upcoming.ts';

// The Flesh battery (owner's draft 13 Dec, answered 17 Dec; docs/notes/battery-kit.md), staged in
// `content/upcoming/` until she has art.

const registry = withoutCrit(upcomingRegistry);
const DUMMY = 'enemy.training-dummy';
const HORN = 'weapon.horn-of-plenty';

/** Turn 1 with an empty hand and every gauge at 0, so only what a test holds counts. */
function begin(party: string[], options: { dupes?: Record<string, number>; weapons?: Record<string, { weapon: string; step?: number }>; seed?: number } = {}): CombatState {
  const weapons = options.weapons && party.map((id) => options.weapons![id] ?? null);
  const state = startCombat({ seed: options.seed ?? 3, party, enemies: [DUMMY], dupes: party.map((id) => options.dupes?.[id] ?? 0), ...(weapons && { weapons }) }, registry).state;
  state.piles.draw.push(...state.piles.hand.splice(0));
  state.resources['embryo'] = 0;
  for (const m of state.members) m.gauge = 0;
  return state;
}
const member = (state: CombatState, character: string) => state.members.find((m) => m.character === character)!;
const gauges = (state: CombatState) => state.members.map((m) => m.gauge);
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
const consumes = (events: { type: string; resource?: string }[]) => events.filter((e) => e.type === 'resourceConsumed' && e.resource === 'embryo').length;

describe('the Flesh battery is staged, not in the game', () => {
  it('is valid content in the staging registry, a Flesh Support, and not yet playable', () => {
    expect(upcomingRegistry.characters['naftita']).toMatchObject({ domain: 'flesh', role: 'support', stats: { hp: 55, attack: 9, defense: 15 } });
    expect(upcomingRegistry.weapons[HORN]).toMatchObject({ signature: 'naftita', main: { stat: 'hp' } });
    expect(gameRegistry.characters['naftita']).toBeUndefined();
    expect(gameRegistry.weapons[HORN]).toBeUndefined();
  });
});

describe('Bounty, her passive', () => {
  it('charges the lowest gauge that is not full by 10 whenever the party consumes Embryo, whoever consumes', () => {
    const state = begin(['naftita', 'maelia', 'virelle']);
    state.resources['embryo'] = 5;
    state.members.forEach((m, i) => (m.gauge = [40, GAUGE_MAX, 20][i]!));
    // Maelia's Strike consumes 1 Embryo; her own Strike charges her 10, but she's full.
    const result = run(state, { type: 'playCard', card: hold(state, 'maelia.strike'), target: state.enemies[0]!.id });
    expect(consumes(result.events)).toBe(1);
    expect(gauges(result.state)).toEqual([40, GAUGE_MAX, 30]);
  });

  it('counts a consume once however much it spends, and not at all when nothing is spent (owner, 17 Dec)', () => {
    const state = begin(['naftita', 'maelia']);
    state.resources['embryo'] = 3;
    // Birthing Bloom consumes all 3 Embryo at once: one consume, one charge of 10, to Maelia (her gauge just emptied).
    member(state, 'naftita').gauge = 30;
    member(state, 'maelia').gauge = GAUGE_MAX;
    const all = run(state, { type: 'fireUltimate', member: member(state, 'maelia').id });
    expect(consumes(all.events)).toBe(1);
    expect(gauges(all.state)).toEqual([30, 10]);
    // With no Embryo left, it consumes none: no charge.
    all.state.members[1]!.gauge = GAUGE_MAX;
    const none = run(all.state, { type: 'fireUltimate', member: member(all.state, 'maelia').id });
    expect(consumes(none.events)).toBe(0);
    expect(gauges(none.state)).toEqual([30, 0]);
  });

  it('breaks a tie at random, and at P1 charges every member', () => {
    const picked = new Set<string>();
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const state = begin(['naftita', 'maelia', 'virelle'], { seed });
      state.resources['embryo'] = 1;
      // Maelia's Strike charges her 10 before Bounty, which then finds her tied with Virelle at 20.
      state.members.forEach((m, i) => (m.gauge = [50, 10, 20][i]!));
      const result = run(state, { type: 'playCard', card: hold(state, 'maelia.strike'), target: state.enemies[0]!.id });
      const winner = result.state.members.filter((m) => m.gauge === 30);
      expect(winner).toHaveLength(1);
      picked.add(winner[0]!.character);
    }
    expect([...picked].sort()).toEqual(['maelia', 'virelle']);
    const p1 = begin(['naftita', 'maelia'], { dupes: { naftita: 1 } });
    p1.resources['embryo'] = 1;
    const result = run(p1, { type: 'playCard', card: hold(p1, 'maelia.strike'), target: p1.enemies[0]!.id });
    expect(gauges(result.state)).toEqual([10, 20]);
  });
});

describe('her cards', () => {
  it('Strike and Defense consume 1 Embryo to charge every member 5', () => {
    const state = begin(['naftita', 'maelia']);
    state.resources['embryo'] = 1;
    // Defense: everyone +5, her own charge +10, then Bounty's 10 to the lowest (Maelia, at 5).
    const result = run(state, { type: 'playCard', card: hold(state, 'naftita.defense') });
    expect(gauges(result.state)).toEqual([15, 15]);
    expect(result.state.resources['embryo']).toBe(0);
  });

  it("Twinning copies another character's card in hand at 1 less and Fleeting, never one of hers, so it can't loop", () => {
    const state = begin(['naftita', 'maelia']);
    const twin = hold(state, 'naftita.twinning');
    const own = hold(state, 'naftita.strike');
    const second = hold(state, 'naftita.twinning');
    const bud = hold(state, 'maelia.bud-cutting');
    expect(choicesOf(state, { type: 'playCard', card: twin }, registry)).toEqual([bud]);
    expect([own, second].some((uid) => choicesOf(state, { type: 'playCard', card: twin }, registry)!.includes(uid))).toBe(false);
    state.resources['embryo'] = 1;
    const result = run(state, { type: 'playCard', card: twin, choice: bud });
    const created = result.state.piles.hand.filter((c) => !state.piles.hand.some((h) => h.uid === c.uid));
    expect(created.map((c) => [c.card, c.owner, c.cost, c.keywords])).toEqual([
      ['maelia.bud-cutting', member(state, 'maelia').id, 2, ['fleeting']],
      ['naftita.libation', member(state, 'naftita').id, undefined, ['fleeting']],
    ]);
  });

  it('Twinning with no other character’s card asks for a pick it cannot get: only Cancel, which spends nothing', () => {
    const state = begin(['naftita', 'maelia']);
    const twin = hold(state, 'naftita.twinning');
    hold(state, 'naftita.strike');
    expect(choicesOf(state, { type: 'playCard', card: twin }, registry)).toEqual([]);
    expect(apply(state, { type: 'playCard', card: twin }, registry).ok).toBe(false);
  });

  it('Renewal discards the hand and draws that many plus 1, and makes a Libation for 1 Embryo', () => {
    const state = begin(['naftita', 'maelia']);
    const renewal = hold(state, 'naftita.renewal');
    hold(state, 'maelia.strike');
    hold(state, 'maelia.defense');
    state.resources['embryo'] = 1;
    const result = run(state, { type: 'playCard', card: renewal });
    // The two others, then Renewal itself once played.
    expect(result.state.piles.discard).toHaveLength(3);
    expect(result.state.piles.hand.map((c) => c.card).filter((c) => c === 'naftita.libation')).toHaveLength(1);
    expect(result.state.piles.hand).toHaveLength(3 + 1);
  });

  it('a Libation gives 1 Mana and draws a card for 1 Embryo, and is gone at end of turn', () => {
    const state = begin(['naftita', 'maelia']);
    const libation = { uid: `c${state.nextUid++}`, card: 'naftita.libation', owner: member(state, 'naftita').id, keywords: ['fleeting' as const] };
    state.piles.hand.push(libation);
    state.resources['embryo'] = 1;
    const mana = state.mana;
    const result = run(state, { type: 'playCard', card: libation.uid });
    expect(result.state.mana).toBe(mana + 1);
    expect(result.state.piles.hand).toHaveLength(1);
    expect(result.state.piles.graveyard.map((c) => c.uid)).toContain(libation.uid);
  });

  it('Blessing of Plenty charges the chosen member 35 and her own gauge 35, refills Mana and makes a Libation', () => {
    const state = begin(['naftita', 'maelia']);
    state.mana = 6;
    const blessing = hold(state, 'naftita.blessing-of-plenty');
    const result = run(state, { type: 'playCard', card: blessing, target: member(state, 'maelia').id });
    expect(gauges(result.state)).toEqual([35, 35]);
    expect(result.state.mana).toBe(result.state.maxMana);
    expect(result.state.piles.hand.map((c) => [c.card, c.keywords])).toEqual([['naftita.libation', ['fleeting']]]);
    expect(member(result.state, 'naftita').transcended).toBe(true);
    // It must be aimed at a party member.
    expect(apply(state, { type: 'playCard', card: blessing, target: state.enemies[0]!.id }, registry).ok).toBe(false);
  });
});

describe('Abundance, her ultimate', () => {
  it('copies a card from the draw pile, never a Transcend, free and Fleeting, keeping its owner', () => {
    const state = begin(['naftita', 'maelia']);
    member(state, 'naftita').gauge = GAUGE_MAX;
    const fire = { type: 'fireUltimate' as const, member: member(state, 'naftita').id };
    const choices = choicesOf(state, fire, registry)!;
    const offered = choices.map((uid) => state.piles.draw.find((c) => c.uid === uid)!.card);
    expect(offered).not.toContain('naftita.blessing-of-plenty');
    expect(offered).not.toContain('maelia.ripened-womb');
    expect(offered).toContain('maelia.bud-cutting');
    const bud = state.piles.draw.find((c) => c.card === 'maelia.bud-cutting')!;
    const result = run(state, { ...fire, choice: bud.uid });
    expect(result.state.piles.hand.map((c) => [c.card, c.owner, c.cost, c.keywords])).toEqual([['maelia.bud-cutting', bud.owner, 0, ['fleeting']]]);
  });

  it('Transcended, each firing adds 1 Mana at the start of every later turn, stacking; at P4 it adds 2 copies', () => {
    const state = begin(['naftita', 'maelia']);
    const naftita = member(state, 'naftita');
    naftita.transcended = true;
    let s = state;
    for (let i = 0; i < 2; i++) {
      member(s, 'naftita').gauge = GAUGE_MAX;
      const pick = choicesOf(s, { type: 'fireUltimate', member: naftita.id }, registry)![0]!;
      s = run(s, { type: 'fireUltimate', member: naftita.id, choice: pick }).state;
    }
    const next = run(s, { type: 'endTurn' }).state;
    expect(next.mana).toBe(next.maxMana + 2);
    const p4 = begin(['naftita', 'maelia'], { dupes: { naftita: 4 } });
    member(p4, 'naftita').gauge = GAUGE_MAX;
    const fire = { type: 'fireUltimate' as const, member: member(p4, 'naftita').id };
    const result = run(p4, { ...fire, choice: choicesOf(p4, fire, registry)![0]! });
    expect(result.state.piles.hand).toHaveLength(2);
  });
});

describe('Potential', () => {
  it("P3: Twinning's copies are Retained; P5: Libations are Retained too", () => {
    for (const [dupes, libation] of [[3, 'fleeting'], [5, 'retain']] as const) {
      const state = begin(['naftita', 'maelia'], { dupes: { naftita: dupes } });
      const twin = hold(state, dupes === 5 ? 'naftita.twinning-c5' : 'naftita.twinning-c3');
      const bud = hold(state, 'maelia.bud-cutting');
      state.resources['embryo'] = 1;
      const result = run(state, { type: 'playCard', card: twin, choice: bud });
      expect(result.state.piles.hand.slice(1).map((c) => c.keywords)).toEqual([['retain'], [libation]]);
      expect(registry.characters['naftita']!.dupes![dupes - 1]!.text).toBeTruthy();
    }
  });
});

describe("Naftita's Horn of Plenty, her signature", () => {
  it('gives the Embryo before the card resolves, so her riders always fire; Strikes get none', () => {
    const state = begin(['naftita', 'maelia'], { weapons: { naftita: { weapon: HORN } } });
    const defense = run(state, { type: 'playCard', card: hold(state, 'naftita.defense') });
    expect(consumes(defense.events)).toBe(1);
    expect(defense.state.resources['embryo']).toBe(0);
    const strike = begin(['naftita', 'maelia'], { weapons: { naftita: { weapon: HORN } } });
    const result = run(strike, { type: 'playCard', card: hold(strike, 'naftita.strike'), target: strike.enemies[0]!.id });
    expect(consumes(result.events)).toBe(0);
  });

  it("charges the wielder 1 for each Embryo she consumes at +0, 6 at +5; the Embryo and hand size don't scale", () => {
    for (const [step, charge] of [[0, 1], [5, 6]] as const) {
      const state = begin(['naftita', 'maelia'], { weapons: { naftita: { weapon: HORN, step } } });
      // Defense: +5 everyone, +10 her own, Bounty's 10 to Maelia (lowest), then the Horn's charge to her.
      const result = run(state, { type: 'playCard', card: hold(state, 'naftita.defense') });
      expect(gauges(result.state)).toEqual([15 + charge, 15]);
    }
  });

  it('draws 1 more card at the start of each turn', () => {
    const bare = run(begin(['naftita', 'maelia']), { type: 'endTurn' }).state;
    const horn = run(begin(['naftita', 'maelia'], { weapons: { naftita: { weapon: HORN } } }), { type: 'endTurn' }).state;
    expect(horn.piles.hand.length).toBe(bare.piles.hand.length + 1);
  });
});

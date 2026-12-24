import { describe, expect, it } from 'vitest';
import { BANNED, DOMAINS } from '../../tools/art/prompt.ts';
import { registry } from '../content/registry.ts';
import { STARTER_PARTY } from '../content/testing/scenario.ts';
import { startCombat, type CombatState, type Preview } from '../engine/index.ts';
import { describeIntent, enemyInfo } from './enemyInfo.ts';

// The enemy inspection window's model and the intent wording it shares with the on-plate Intent.

const start = (enemies: string[], setup: { enemyScale?: number; enemyLevel?: number } = {}): CombatState =>
  startCombat({ seed: 1, party: STARTER_PARTY, enemies, ...setup }, registry).state;

describe('enemy descriptions', () => {
  it('every enemy has one, with no banned word or Domain name', () => {
    for (const def of Object.values(registry.enemies)) {
      const text = def.description ?? '';
      expect(text.trim(), def.id).not.toBe('');
      for (const word of BANNED) expect(new RegExp(`\\b${word}`, 'i').test(text), `${def.id}: banned word "${word}"`).toBe(false);
      for (const domain of DOMAINS) expect(new RegExp(`\\b${domain}\\b`, 'i').test(text), `${def.id}: Domain name "${domain}"`).toBe(false);
    }
  });
});

describe('inspection model', () => {
  it('lists every move of every enemy in order, each with words: ordinary enemies, Boss bars, Rouses included', () => {
    for (const def of Object.values(registry.enemies)) {
      const state = start([def.id]);
      const info = enemyInfo(state, state.enemies[0]!.id, registry);
      expect(info, def.id).toBeDefined();
      expect(info!.name).toBe(def.name);
      expect(info!.description).toBe(def.description);
      const groups = [
        ...(def.intents?.length ? [{ label: undefined, names: def.intents.map((i) => i.name) }] : []),
        ...(def.phases ?? []).map((phase) => ({ label: phase.name, names: [phase.rouse.name, ...phase.intents.map((i) => i.name)] })),
      ];
      expect(info!.groups.map((g) => g.label), def.id).toEqual(groups.map((g) => g.label));
      info!.groups.forEach((group, gi) => {
        const expected = groups[gi]!;
        expect(group.moves.map((m) => m.name), `${def.id} group ${gi}`).toEqual(expected.names);
        group.moves.forEach((move, mi) => {
          const where = `${def.id} ${move.name}`;
          expect(move.text.trim(), where).not.toBe('');
          expect(move.parts.length, where).toBeGreaterThan(0);
          expect(move.parts.every((p) => p.words.trim().length > 0), where).toBe(true);
          expect(move.rouse === true, where).toBe(expected.label !== undefined && mi === 0);
        });
      });
    }
  });

  it('dummies have no moves', () => {
    for (const id of ['enemy.training-dummy', 'enemy.practice-dummy']) {
      const state = start([id]);
      const info = enemyInfo(state, state.enemies[0]!.id, registry);
      expect(info?.groups, id).toEqual([]);
    }
    // An enemy that is not in the fight has no window.
    expect(enemyInfo(start(['enemy.training-dummy']), 'e99', registry)).toBeUndefined();
  });

  it("a Boss lists each HP bar: the first bar's intents, then each later phase under its name with its Rouse", () => {
    const state = start(['enemy.hollow-abbess']);
    const info = enemyInfo(state, state.enemies[0]!.id, registry)!;
    expect(info.name).toBe('The Hollow Abbess');
    expect(info.groups.map((g) => g.label)).toEqual([undefined, 'Rooted']);
    expect(info.groups[0]!.moves.map((m) => [m.name, m.text])).toEqual([
      ['Censer Sermon', '2 Weak'],
      ['Crozier Blow', '46 damage'],
      ['Call the Faithful', 'summons 2'],
    ]);
    expect(info.groups[1]!.moves.map((m) => [m.name, m.text, m.rouse === true])).toEqual([
      ['Taking Root', 'clears its statuses', true],
      ['Root Lash', '22 damage, 22 damage', false],
      ['Grasping Roots', '2 Vulnerable', false],
      ['Bloom Burst', '77 damage', false],
    ]);

    // Her Full Bloom form is its own EnemyDef, and its second bar has its own name, Rouse and moves.
    const bloom = start(['enemy.hollow-abbess-full-bloom']);
    const full = enemyInfo(bloom, bloom.enemies[0]!.id, registry)!;
    expect(full.name).toBe('The Hollow Abbess');
    expect(full.groups.map((g) => g.label)).toEqual([undefined, 'Full Bloom']);
    expect(full.groups[1]!.moves.map((m) => [m.name, m.text, m.rouse === true])).toEqual([
      ['Blossoming', 'clears its statuses', true],
      ['Root Lash', '22 damage, 22 damage, 22 damage', false],
      ['Pollen Choir', '2 Weak, 2 Vulnerable', false],
      ['Call the Faithful', 'summons 2', false],
      ['Bloom Burst', '89 damage', false],
    ]);
  });

  it("shows live numbers: the fight's scale and level, and current modifiers on the party and the enemy", () => {
    const scaled = start(['enemy.bloom-rib-hound'], { enemyScale: 50 });
    const id = scaled.enemies[0]!.id;
    expect(enemyInfo(scaled, id, registry)!.groups[0]!.moves.map((m) => m.text)).toEqual(['46 damage', '7 Shield, 24 damage', '70 damage']);
    // The party is Vulnerable: every hit to it goes up by half.
    scaled.party.statuses.push({ status: 'status.vulnerable', stacks: 2 });
    expect(enemyInfo(scaled, id, registry)!.groups[0]!.moves.map((m) => m.text)).toEqual(['69 damage', '7 Shield, 36 damage', '105 damage']);
    // The enemy is Weak: its outgoing damage drops by a quarter; its Shield does not.
    const weak = start(['enemy.bloom-rib-hound']);
    weak.enemies[0]!.statuses.push({ status: 'status.weak', stacks: 2 });
    expect(enemyInfo(weak, weak.enemies[0]!.id, registry)!.groups[0]!.moves.map((m) => m.text)).toEqual(['23 damage', '7 Shield, 12 damage', '35 damage']);
  });
});

describe('intent wording', () => {
  it('words every preview op the plate covers in the same words, and a Mana debt too', () => {
    const state = start(['enemy.bloom-rib-hound', 'enemy.censer-acolyte']);
    const [a, b] = state.enemies;
    const words = (previews: Preview[]) => describeIntent(previews, a!.id, state, registry).parts.map((p) => p.words);
    expect(words([{ op: 'damage', target: 'party', amount: 31 }])).toEqual(['31 damage']);
    expect(
      words([{ op: 'repeat', amount: 2, branch: [{ op: 'damage', target: 'party', amount: 18 }, { op: 'damage', target: 'party', amount: 18 }] }]),
    ).toEqual(['18 damage 2 times']);
    expect(words([{ op: 'repeat', amount: 0, branch: [] }])).toEqual(['no hits']);
    expect(words([{ op: 'gainShield', target: a!.id, amount: 7 }])).toEqual(['7 Shield']);
    expect(words([{ op: 'gainShield', target: b!.id, amount: 8 }])).toEqual(['8 Shield to Censer Acolyte']);
    expect(words([{ op: 'gainShield', target: a!.id, amount: 4 }, { op: 'gainShield', target: b!.id, amount: 4 }])).toEqual(['4 Shield to every enemy']);
    expect(words([{ op: 'heal', target: a!.id, amount: 12 }])).toEqual(['heals an ally 12']);
    expect(words([{ op: 'summon', amount: 2 }])).toEqual(['summons 2']);
    expect(words([{ op: 'clearStatuses', target: a!.id, amount: 0 }])).toEqual(['clears its statuses']);
    expect(words([{ op: 'applyStatus', target: 'party', status: 'status.weak', amount: 2 }])).toEqual(['2 Weak']);
    expect(words([{ op: 'applyStatus', target: a!.id, status: 'status.vulnerable', amount: 1 }])).toEqual(['1 Vulnerable on itself']);
    expect(words([{ op: 'drawFewer', amount: 1 }])).toEqual(['you draw 1 fewer next turn']);
    expect(words([{ op: 'inflictCurse', amount: 1, name: 'Gnawing Doubt' }])).toEqual(['adds Gnawing Doubt']);
    expect(words([{ op: 'foretell', target: a!.id, name: 'Burst' }])).toEqual(['Burst next turn']);
    expect(words([{ op: 'wither', target: a!.id, amount: 75 }])).toEqual(['then withers']);
    expect(words([{ op: 'manaDebt', resource: 'manaDebt', amount: 2 }])).toEqual(['you take 2 Mana debt']);
    expect(words([{ op: 'unknown' }])).toEqual([]);
    // A repeat's damage counts, even though its own op is not damage.
    expect(describeIntent([{ op: 'repeat', amount: 1, branch: [{ op: 'damage', target: 'party', amount: 18 }] }], a!.id, state, registry).attacks).toBe(true);
    expect(describeIntent([{ op: 'manaDebt', amount: 2 }], a!.id, state, registry).attacks).toBe(false);
  });
});

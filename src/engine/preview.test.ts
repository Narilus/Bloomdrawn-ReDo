import { describe, expect, it } from 'vitest';
import { startCombat } from './combat.ts';
import type { Registry } from './defs.ts';
import { clearStatuses } from './ops/clearStatuses.ts';
import { damage } from './ops/damage.ts';
import { foretell } from './ops/foretell.ts';
import { gainShield } from './ops/gainShield.ts';
import { previewIntent, previewIntentDef } from './preview.ts';
import { STARTERS, withCards } from './testing/fixtures.ts';

// An enemy's intents previewed one at a time: the shown intent (`previewIntent`) and any move
// from its kit, later bar or Rouse (`previewIntentDef`, which the inspection window's moveset uses).

const base = withCards({ id: 'test.strike', name: 'Strike', owner: 'test.a', cost: 1, target: 'chosenEnemy', effects: [damage(6)] });

const registry: Registry = {
  ...base,
  statuses: { ...base.statuses, 'test.held': { id: 'test.held', stacking: 'refresh', skipsAction: 'hold' } },
  enemies: {
    ...base.enemies,
    'test.biter': {
      id: 'test.biter',
      name: 'Biter',
      hp: 40,
      intents: [
        { id: 'bite', name: 'Bite', effects: [damage(10, { target: 'party' })] },
        { id: 'guard', name: 'Guard', effects: [gainShield(6)] },
      ],
    },
    'test.husk': {
      id: 'test.husk',
      name: 'Husk',
      hp: 50,
      intents: [
        { id: 'harden', name: 'Harden', effects: [gainShield(5)] },
        { id: 'ripen', name: 'Ripen', effects: [foretell()] },
        { id: 'burst', name: 'Burst', effects: [damage(30, { target: 'party' })] },
      ],
    },
    'test.boss': {
      id: 'test.boss',
      name: 'Boss',
      hp: 60,
      intents: [{ id: 'swipe', name: 'Swipe', effects: [damage(12, { target: 'party' })] }],
      phases: [
        {
          name: 'Second bar',
          hp: 60,
          rouse: { id: 'rouse', name: 'Rouse', effects: [clearStatuses()] },
          intents: [
            { id: 'slam', name: 'Slam', effects: [damage(25, { target: 'party' })] },
            { id: 'ripen', name: 'Ripen', effects: [foretell()] },
            { id: 'burst', name: 'Burst', effects: [damage(40, { target: 'party' })] },
          ],
        },
      ],
    },
  },
};

const start = (enemies: string[], setup: { enemyScale?: number; enemyLevel?: number } = {}) =>
  startCombat({ seed: 1, party: STARTERS, enemies, ...setup }, registry).state;

describe('enemy intent previews', () => {
  it('previews the shown intent exactly as previewIntent does', () => {
    for (const intent of [0, 1]) {
      const state = start(['test.biter']);
      state.enemies[0]!.intent = intent;
      const enemy = state.enemies[0]!;
      const def = registry.enemies['test.biter']!;
      expect(previewIntentDef(state, enemy.id, def.intents![intent]!, registry)).toEqual(previewIntent(state, enemy.id, registry));
    }
    const state = start(['test.biter']);
    expect(previewIntent(state, state.enemies[0]!.id, registry)).toEqual([{ op: 'damage', target: 'party', amount: 10, absorbed: 0 }]);
  });

  it("previews a move that is not the one shown, at the fight's level and scale", () => {
    const state = start(['test.biter'], { enemyScale: 50, enemyLevel: 40 });
    const enemy = state.enemies[0]!;
    const def = registry.enemies['test.biter']!;
    // Shown is Bite (the first intent); Guard is the second. 10 × 1.5 scale × 7.379 level = 110; 6 × 8.65 = 51.
    expect(previewIntentDef(state, enemy.id, def.intents![1]!, registry)).toEqual([{ op: 'gainShield', target: enemy.id, amount: 51 }]);
    expect(previewIntentDef(state, enemy.id, def.intents![0]!, registry).find((p) => p.op === 'damage')?.amount).toBe(110);
  });

  it("previews a later bar's move and its Rouse while the enemy is still on its first bar", () => {
    const state = start(['test.boss']);
    const enemy = state.enemies[0]!;
    const phase = registry.enemies['test.boss']!.phases![0]!;
    expect(enemy.phase ?? 0).toBe(0);
    expect(previewIntentDef(state, enemy.id, phase.intents[0]!, registry).find((p) => p.op === 'damage')?.amount).toBe(25);
    // The Rouse clears what the enemy carries now: show one status on it.
    enemy.statuses.push({ status: 'test.exposed', stacks: 1 });
    expect(previewIntentDef(state, enemy.id, phase.rouse, registry)).toEqual([{ op: 'clearStatuses', target: enemy.id, amount: 1 }]);
    // Previewing touches only a copy.
    expect(state.enemies[0]!.statuses).toEqual([{ status: 'test.exposed', stacks: 1 }]);
  });

  it('a move that names the next one names what really follows it, not what follows the shown move', () => {
    // The Husk shows Harden, so the shown move's next is Ripen; but Ripen's own next is Burst.
    const state = start(['test.husk']);
    expect(state.enemies[0]!.intent).toBe(0);
    const husk = registry.enemies['test.husk']!;
    expect(previewIntentDef(state, state.enemies[0]!.id, husk.intents![1]!, registry)).toEqual([
      { op: 'foretell', target: state.enemies[0]!.id, name: 'Burst' },
    ]);
    expect(previewIntentDef(state, state.enemies[0]!.id, husk.intents![2]!, registry).find((p) => p.op === 'damage')?.amount).toBe(30);
  });

  it("previewIntent is still empty for a dead or controlled enemy or a missing intent; a controlled enemy's kit still previews", () => {
    const state = start(['test.biter']);
    const enemy = state.enemies[0]!;
    const def = registry.enemies['test.biter']!;

    enemy.statuses.push({ status: 'test.held', stacks: 1 });
    expect(previewIntent(state, enemy.id, registry)).toEqual([]);
    expect(previewIntentDef(state, enemy.id, def.intents![0]!, registry).find((p) => p.op === 'damage')?.amount).toBe(10);
    enemy.statuses = [];

    delete enemy.intent;
    expect(previewIntent(state, enemy.id, registry)).toEqual([]);
    expect(previewIntentDef(state, enemy.id, def.intents![1]!, registry).find((p) => p.op === 'gainShield')?.amount).toBe(6);
    enemy.intent = 0;

    enemy.hp = 0;
    expect(previewIntent(state, enemy.id, registry)).toEqual([]);
    expect(previewIntentDef(state, enemy.id, def.intents![1]!, registry)).toEqual([]);
  });
});

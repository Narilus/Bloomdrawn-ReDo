import { describe, expect, it } from 'vitest';
import { apply, validate } from './combat.ts';
import type { Registry } from './defs.ts';
import { fixtureCombat, fixtureRegistry } from './testing/fixtures.ts';

// An ultimate aimed at an enemy (the quartet kits, 20 Dec: Beatrix's Last Word counts the Weak and
// Vulnerable on the enemy it hits). The player picks the enemy as for a card.

const hit = (amount: number) => ({ op: 'test.hit', amount });
const withUltimate = (aimed: boolean): Registry => ({
  ...fixtureRegistry,
  characters: {
    ...fixtureRegistry.characters,
    'test.a': { ...fixtureRegistry.characters['test.a']!, ultimate: { name: 'Aimed', text: 'Hit.', ...(aimed ? { target: 'chosenEnemy' as const } : {}), effects: [hit(10)] } },
  },
});

const charged = (registry: Registry) => {
  const state = fixtureCombat(['test.dummy', 'test.dummy'], [], registry);
  state.members[0]!.gauge = 100;
  return state;
};

describe('an aimed ultimate', () => {
  const registry = withUltimate(true);

  it('hits the enemy the player chose, and only that one', () => {
    const state = charged(registry);
    const [first, second] = state.enemies;
    const result = apply(state, { type: 'fireUltimate', member: 'm0', target: second!.id }, registry);
    if (!result.ok) throw new Error(result.reason);
    expect(result.state.enemies.map((e) => e.hp)).toEqual([first!.hp, second!.hp - 10]);
    expect(result.state.members[0]!.gauge).toBe(0);
  });

  it('needs a living enemy', () => {
    const state = charged(registry);
    expect(validate(state, { type: 'fireUltimate', member: 'm0' }, registry)).toBe('Choose a living enemy.');
    state.enemies[1]!.hp = 0;
    expect(validate(state, { type: 'fireUltimate', member: 'm0', target: state.enemies[1]!.id }, registry)).toBe('Choose a living enemy.');
    expect(validate(state, { type: 'fireUltimate', member: 'm0', target: 'm1' }, registry)).toBe('Choose a living enemy.');
  });

  it('an ultimate that aims at nothing takes no target', () => {
    const plain = withUltimate(false);
    const state = charged(plain);
    expect(validate(state, { type: 'fireUltimate', member: 'm0', target: state.enemies[0]!.id }, plain)).toBe('This ultimate does not take a target.');
  });
});

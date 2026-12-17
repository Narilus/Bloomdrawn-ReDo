import { describe, expect, it } from 'vitest';
import { formulaText } from '../formula.ts';
import { fixtureCombat, fixtureRegistry as registry } from '../testing/fixtures.ts';
import { refillMana, refillManaOp } from './refillMana.ts';

describe('refillMana', () => {
  it("fills Mana up to this turn's maximum and leaves Mana above it alone", () => {
    const state = fixtureCombat();
    state.mana = 2;
    const { events } = refillManaOp.resolve(state, refillMana(), { source: 'm0', owner: 'm0' }, registry);
    expect(state.mana).toBe(state.maxMana);
    expect(events).toEqual([{ type: 'resourceGained', source: 'm0', owner: 'm0', resource: 'mana', amount: state.maxMana - 2 }]);
    state.mana = state.maxMana + 2;
    expect(refillManaOp.preview(state, refillMana(), { source: 'm0' }, registry)).toEqual([{ op: 'refillMana', resource: 'mana', amount: 0 }]);
    refillManaOp.resolve(state, refillMana(), { source: 'm0' }, registry);
    expect(state.mana).toBe(state.maxMana + 2);
    expect(refillManaOp.describe(refillMana(), formulaText, registry)).toBe('Refill your Mana');
  });
});

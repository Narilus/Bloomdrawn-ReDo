import { describe, expect, it } from 'vitest';
import { apply } from '../combat.ts';
import type { CardDef } from '../defs.ts';
import { formulaText } from '../formula.ts';
import { previewCard } from '../preview.ts';
import { fixtureCombat, withCardInHand, withCards } from '../testing/fixtures.ts';
import { chargeUltimate, chargeUltimateOp } from './chargeUltimate.ts';
import { gainShield } from './gainShield.ts';

const guard: CardDef = { id: 'test.b.guard', name: 'Guard', owner: 'test.b', cost: 1, target: 'none', charge: 10, effects: [gainShield(1)] };
const registry = withCards(guard);

describe('chargeUltimate', () => {
  it('charges the owner, or every party member, and caps at 100', () => {
    const state = fixtureCombat(['test.dummy'], [], registry);
    state.members[1]!.gauge = 95;
    chargeUltimateOp.resolve(state, chargeUltimate(10), { source: 'm1', owner: 'm1' }, registry);
    expect(state.members.map((m) => m.gauge)).toEqual([0, 100, 0, 0]);
    const { events } = chargeUltimateOp.resolve(state, chargeUltimate(10, 'party'), { source: 'm0', owner: 'm0' }, registry);
    expect(state.members.map((m) => m.gauge)).toEqual([10, 100, 10, 10]);
    expect(events.map((e) => [e.target, e.amount])).toEqual([['m0', 10], ['m1', 0], ['m2', 10], ['m3', 10]]);
  });

  it('has no one to charge without an owner', () => {
    const state = fixtureCombat(['test.dummy'], [], registry);
    expect(chargeUltimateOp.validate?.(state, chargeUltimate(10), { source: 'e20' }, registry)).toBeDefined();
  });

  it('a card with charge charges its owner once when played, after its effects, and previews it', () => {
    const [state, card] = withCardInHand(fixtureCombat(['test.dummy'], [], registry), 'test.b.guard', 'm1');
    const command = { type: 'playCard' as const, card: card.uid };
    expect(previewCard(state, command, registry)?.map((p) => p.op)).toEqual(['gainShield', 'chargeUltimate']);
    const result = apply(state, command, registry);
    if (!result.ok) throw new Error(result.reason);
    expect(result.state.members[1]?.gauge).toBe(10);
    expect(result.events.map((e) => e.type)).toEqual(['cardPlayed', 'shieldGained', 'ultimateCharged']);
  });

  it('describes itself', () => {
    expect(chargeUltimateOp.describe(chargeUltimate(10), formulaText, registry)).toBe("Charge its owner's ultimate by 10");
    expect(chargeUltimateOp.describe(chargeUltimate(10, 'party'), formulaText, registry)).toBe("Charge every party member's ultimate by 10");
  });

  it('charges the lowest gauge that is not full, a tie broken at random from the seed', () => {
    const state = fixtureCombat(['test.dummy'], [], registry);
    state.members.forEach((m, i) => (m.gauge = [30, 10, 10, 100][i]!));
    const picks = new Set<string>();
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const draft = structuredClone(state);
      draft.rng.targeting = seed;
      const { events } = chargeUltimateOp.resolve(draft, chargeUltimate(10, 'lowest'), { source: 'm0', owner: 'm0' }, registry);
      expect(events).toHaveLength(1);
      expect(['m1', 'm2']).toContain(events[0]?.target);
      picks.add(events[0]!.target!);
      // The same seed picks the same member.
      const again = structuredClone(state);
      again.rng.targeting = seed;
      expect(chargeUltimateOp.resolve(again, chargeUltimate(10, 'lowest'), { source: 'm0', owner: 'm0' }, registry).events[0]?.target).toBe(events[0]?.target);
    }
    expect(picks.size).toBe(2);
    // A full gauge is skipped: with three full, the fourth gets it whatever its gauge.
    state.members.forEach((m, i) => (m.gauge = [100, 100, 90, 100][i]!));
    chargeUltimateOp.resolve(state, chargeUltimate(30, 'lowest'), { source: 'm0', owner: 'm0' }, registry);
    expect(state.members.map((m) => m.gauge)).toEqual([100, 100, 100, 100]);
    // With every gauge full there's no one to charge, and that doesn't stop a card.
    expect(chargeUltimateOp.validate?.(state, chargeUltimate(10, 'lowest'), { source: 'm0', owner: 'm0' }, registry)).toBeUndefined();
    expect(chargeUltimateOp.resolve(state, chargeUltimate(10, 'lowest'), { source: 'm0', owner: 'm0' }, registry).events).toEqual([]);
    expect(chargeUltimateOp.describe(chargeUltimate(10, 'lowest'), formulaText, registry)).toBe('Charge the lowest ultimate in the party by 10');
  });
});

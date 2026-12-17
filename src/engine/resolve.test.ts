import { describe, expect, it } from 'vitest';
import { apply, startCombat } from './combat.ts';
import type { Registry, TriggerDef } from './defs.ts';
import { ifConsume } from './ops/ifConsume.ts';
import { MAX_CHAIN_DEPTH } from './state.ts';
import { fixtureRegistry as registry, STARTERS, testGain, withCardInHand } from './testing/fixtures.ts';

const begin = (party: string[], enemies: string[], relics: string[]) =>
  startCombat({ seed: 11, party, enemies, relics }, registry).state;

describe('trigger dispatch', () => {
  it('fires in fixed order: source, party slots, relics by acquisition, enemy slots', () => {
    const state = begin(['test.w0', 'test.w1', 'test.w2', 'test.w3'], ['test.watcher', 'test.watcher'], [
      'test.watch1',
      'test.watch0',
    ]);
    const relicIds = state.relics.map((r) => r.id);
    const enemyIds = state.enemies.map((e) => e.id);
    const [ready, card] = withCardInHand(state, 'test.w2.gain', 'm2');
    const result = apply(ready, { type: 'playCard', card: card.uid }, registry);
    if (!result.ok) throw new Error(result.reason);

    const marks = result.events.filter((e) => e.resource === 'order').map((e) => e.source);
    expect(marks).toEqual(['m2', 'm0', 'm1', 'm3', ...relicIds, ...enemyIds]);
    // The card's own operation resolves before any triggered operation (FIFO).
    expect(result.events[1]).toMatchObject({ type: 'resourceGained', resource: 'essence' });
  });

  it('a trigger cannot re-fire from its own chain', () => {
    const [state, card] = withCardInHand(begin(STARTERS, ['test.dummy'], ['test.again']), 'test.a.gain');
    const result = apply(state, { type: 'playCard', card: card.uid }, registry);
    if (!result.ok) throw new Error(result.reason);
    expect(result.events.filter((e) => e.resource === 'again')).toHaveLength(1);
    expect(result.events.some((e) => e.type === 'chainCapped')).toBe(false);
  });

  it(`a looping chain stops at depth ${MAX_CHAIN_DEPTH} with a log event`, () => {
    const loop = Array.from({ length: 10 }, (_, i) => `test.loop${i}`);
    const [state, card] = withCardInHand(begin(STARTERS, ['test.dummy'], loop), 'test.loop-card');
    const result = apply(state, { type: 'playCard', card: card.uid }, registry);
    if (!result.ok) throw new Error(result.reason);

    const gains = result.events.filter((e) => e.type === 'resourceGained');
    // The card's own gain (depth 0) plus one per triggered depth 1..8.
    expect(gains).toHaveLength(1 + MAX_CHAIN_DEPTH);
    expect(result.events.at(-1)).toMatchObject({ type: 'chainCapped' });
    expect(result.state.resources['loop8']).toBe(1);
    expect(result.state.resources['loop9']).toBeUndefined();
  });

  describe('cardPlayed filters and timing', () => {
    // A relic answering every card played, but not Strikes; and one that pays before the card resolves.
    const withRelic = (triggers: TriggerDef[]): Registry => ({
      ...registry,
      cards: {
        ...registry.cards,
        'test.a.strike': { id: 'test.a.strike', name: 'Strike', owner: 'test.a', slot: 'strike', cost: 0, target: 'none', effects: [] },
        'test.a.guard': { id: 'test.a.guard', name: 'Guard', owner: 'test.a', slot: 'defense', cost: 0, target: 'none', effects: [] },
        'test.a.spend': { id: 'test.a.spend', name: 'Spend', owner: 'test.a', cost: 0, target: 'none', effects: [ifConsume('seed', 1, [testGain('paid')])] },
      },
      relics: { ...registry.relics, 'test.payer': { id: 'test.payer', triggers } },
    });
    const playOne = (reg: Registry, card: string) => {
      const [state, instance] = withCardInHand(startCombat({ seed: 3, party: STARTERS, enemies: ['test.dummy'], relics: ['test.payer'] }, reg).state, card);
      const result = apply(state, { type: 'playCard', card: instance.uid }, reg);
      if (!result.ok) throw new Error(result.reason);
      return result;
    };

    it('notSlots passes every card but those slots, slotless cards included', () => {
      const reg = withRelic([{ on: 'cardPlayed', filter: { notSlots: ['strike'] }, do: [testGain('mark')] }]);
      expect(playOne(reg, 'test.a.strike').state.resources['mark']).toBeUndefined();
      expect(playOne(reg, 'test.a.guard').state.resources['mark']).toBe(1);
      expect(playOne(reg, 'test.a.spend').state.resources['mark']).toBe(1);
    });

    it('an early trigger resolves before the card, so the card can spend what it gives', () => {
      const late = playOne(withRelic([{ on: 'cardPlayed', do: [testGain('seed')] }]), 'test.a.spend');
      expect(late.state.resources['paid']).toBeUndefined();
      expect(late.state.resources['seed']).toBe(1);
      const early = playOne(withRelic([{ on: 'cardPlayed', early: true, do: [testGain('seed')] }]), 'test.a.spend');
      expect(early.state.resources['paid']).toBe(1);
      expect(early.state.resources['seed']).toBe(0);
      expect(early.events.map((e) => e.type)).toEqual(['cardPlayed', 'resourceGained', 'resourceConsumed', 'resourceGained']);
    });
  });
});

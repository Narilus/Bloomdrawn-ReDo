import { describe, expect, it } from 'vitest';
import { apply, startCombat } from '../combat.ts';
import type { CardDef, Registry } from '../defs.ts';
import { formulaText } from '../formula.ts';
import { previewIntent } from '../preview.ts';
import { HAND_MAX } from '../state.ts';
import { fixtureRegistry, STARTERS, withCards } from '../testing/fixtures.ts';
import { inflictCurse, inflictCurseOp } from './inflictCurse.ts';

const combatCurse = (id: string, name: string): CardDef => ({
  id, name, curse: 'combat', generated: true, cost: 1, target: 'none', effects: [],
});
const runCurse: CardDef = { id: 'test.curse-run', name: 'Run Curse', curse: 'run', cost: 1, target: 'none', effects: [] };
const gnaw = combatCurse('test.curse-combat', 'Gnaw');
const registry: Registry = {
  ...withCards(gnaw, runCurse),
  enemies: {
    ...fixtureRegistry.enemies,
    'test.curser': { id: 'test.curser', name: 'Curser', hp: 40, intents: [{ id: 'curse', name: 'Hex', effects: [inflictCurse(gnaw)] }] },
  },
};

describe('inflictCurse', () => {
  it('an enemy intent adds a combat-scoped Curse to the party hand, owned by the front member, which then plays as hers', () => {
    const opening = startCombat({ seed: 1, party: STARTERS, enemies: ['test.curser'] }, registry);
    const enemy = opening.state.enemies[0]!.id;
    // The intent previews the Curse by name.
    expect(previewIntent(opening.state, enemy, registry)).toEqual([{ op: 'inflictCurse', amount: 1, name: 'Gnaw' }]);

    const ended = apply(opening.state, { type: 'endTurn' }, registry);
    if (!ended.ok) throw new Error(ended.reason);
    expect(ended.events).toContainEqual(expect.objectContaining({ type: 'cardCreated', source: enemy, owner: 'm0', via: 'curse' }));
    // The curse stays in hand through the next turn's draw (one card held, four drawn).
    const curse = ended.state.piles.hand.find((c) => c.card === gnaw.id);
    expect(curse).toMatchObject({ owner: 'm0' });

    const played = apply(ended.state, { type: 'playCard', card: curse!.uid }, registry);
    if (!played.ok) throw new Error(played.reason);
    expect(played.events[0]).toMatchObject({ type: 'cardPlayed', source: 'm0', owner: 'm0', def: gnaw.id });
    expect(played.state.mana).toBe(ended.state.mana - 1);
  });

  it('goes to the discard pile when the hand is full', () => {
    const state = startCombat({ seed: 1, party: STARTERS, enemies: ['test.dummy'] }, registry).state;
    state.piles.hand = Array.from({ length: HAND_MAX }, (_, i) => ({ uid: `x${i}`, card: 'test.a.gain', owner: 'm0' }));
    const { events } = inflictCurseOp.resolve(state, inflictCurse(gnaw), { source: 'e0' }, registry);
    expect(state.piles.hand).toHaveLength(HAND_MAX);
    expect(state.piles.discard.at(-1)).toMatchObject({ card: gnaw.id, owner: 'm0' });
    expect(events).toEqual([expect.objectContaining({ type: 'cardCreated', source: 'e0', owner: 'm0', via: 'curse' })]);
  });

  it('takes the context owner when there is one, or else the front member', () => {
    const state = startCombat({ seed: 1, party: STARTERS, enemies: ['test.dummy'] }, registry).state;
    const draft = structuredClone(state);
    inflictCurseOp.resolve(draft, inflictCurse(gnaw), { source: 'e0', owner: 'm2' }, registry);
    expect(draft.piles.hand.at(-1)).toMatchObject({ card: gnaw.id, owner: 'm2' });
  });

  it('accepts only a combat-scoped Curse, with a party present', () => {
    const state = startCombat({ seed: 1, party: STARTERS, enemies: ['test.dummy'] }, registry).state;
    expect(inflictCurseOp.validate?.(state, inflictCurse(gnaw), { source: 'e0' }, registry)).toBeUndefined();
    expect(inflictCurseOp.validate?.(state, inflictCurse(gnaw), { source: 'e0', owner: 'm2' }, registry)).toBeUndefined();
    expect(inflictCurseOp.validate?.(state, inflictCurse(gnaw), { source: 'e0', owner: 'nobody' }, registry)).toBe('The party must exist to receive a Curse.');
    expect(inflictCurseOp.validate?.(state, inflictCurse(runCurse), { source: 'e0' }, registry)).toBe('"test.curse-run" is not a combat-scoped Curse.');
    expect(inflictCurseOp.validate?.(state, inflictCurse({ id: 'test.missing' }), { source: 'e0' }, registry)).toBe('"test.missing" is not a combat-scoped Curse.');
    expect(inflictCurseOp.validate?.({ ...state, members: [] }, inflictCurse(gnaw), { source: 'e0' }, registry)).toBe('The party must exist to receive a Curse.');
  });

  it('describes itself', () => {
    expect(inflictCurseOp.describe(inflictCurse(gnaw), formulaText, registry)).toBe("Add Gnaw to the party's hand");
  });
});

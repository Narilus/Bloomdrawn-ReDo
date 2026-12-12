import { describe, expect, it } from 'vitest';
import { apply } from './combat.ts';
import type { CardDef, Registry, TriggerDef } from './defs.ts';
import { defeated, enemiesWith, evaluate, eventHpLost, hpLost, mul } from './formula.ts';
import { clearStatuses, clearStatusesOp } from './ops/clearStatuses.ts';
import { damage } from './ops/damage.ts';
import { gainShield } from './ops/gainShield.ts';
import { heal, healOp } from './ops/heal.ts';
import { ifConsume } from './ops/ifConsume.ts';
import { fixtureCombat, fixtureRegistry, withCardInHand } from './testing/fixtures.ts';

// The engine pieces the survival kits need (owner, 9 Dec; docs/notes/survival-kits.md). The fixture
// party has 80 max HP.

const withRelic = (id: string, modifier: NonNullable<Registry['relics'][string]['modifiers']>[number]): Registry => ({
  ...fixtureRegistry,
  relics: { ...fixtureRegistry.relics, [id]: { id, modifiers: [modifier] } },
});

const withCard = (registry: Registry, card: CardDef): Registry => ({ ...registry, cards: { ...registry.cards, [card.id]: card } });

describe("the party's heals", () => {
  it('go through the modifier pipeline: a 20% heal bonus makes 10 into 12', () => {
    const registry = withRelic('test.salve', { value: 'heal', step: 'outgoingMul', amount: 1.2 });
    const state = fixtureCombat(['test.dummy'], ['test.salve'], registry);
    state.party.hp = 50;
    healOp.resolve(state, heal(10), { source: 'm0', owner: 'm0' }, registry);
    expect(state.party.hp).toBe(62);
  });

  it('past max HP become Shield where a modifier says so, and the preview shows both', () => {
    const registry = withRelic('test.overflow', { value: 'overheal', step: 'flat', amount: 1 });
    const state = fixtureCombat(['test.dummy'], ['test.overflow'], registry);
    state.party.hp = 75;
    expect(healOp.preview(state, heal(12), { source: 'm1' }, registry)).toEqual([
      { op: 'heal', target: 'party', amount: 5 },
      { op: 'gainShield', target: 'party', amount: 7 },
    ]);
    const { events } = healOp.resolve(state, heal(12), { source: 'm1' }, registry);
    expect([state.party.hp, state.party.shield]).toEqual([80, 7]);
    expect(events.map((e) => [e.type, e.amount])).toEqual([
      ['healed', 5],
      ['shieldGained', 7],
    ]);
    // Without the modifier, the overflow is lost.
    const plain = fixtureCombat();
    plain.party.hp = 75;
    healOp.resolve(plain, heal(12), { source: 'm1' }, fixtureRegistry);
    expect([plain.party.hp, plain.party.shield]).toEqual([80, 0]);
  });

  it('raise a healed event only when they restore HP, so "when the wielder heals" never fires at full HP', () => {
    const registry = withRelic('test.overflow', { value: 'overheal', step: 'flat', amount: 1 });
    const state = fixtureCombat(['test.dummy'], ['test.overflow'], registry);
    expect(healOp.resolve(state, heal(6), { source: 'm1' }, registry).events.map((e) => [e.type, e.amount])).toEqual([['shieldGained', 6]]);
    state.party.hp = 79;
    expect(healOp.resolve(state, heal(6), { source: 'm1' }, registry).events.map((e) => [e.type, e.amount])).toEqual([
      ['healed', 1],
      ['shieldGained', 5],
    ]);
  });

  it("at full HP a spender whose bonus only heals keeps its resource; one that also Shields still spends (DESIGN.md's spender rule)", () => {
    const onlyHeal: CardDef = { id: 'test.mend', name: 'Mend', owner: 'test.a', cost: 0, target: 'none', effects: [ifConsume('embryo', 2, [heal(5)])] };
    const healAndShield: CardDef = { id: 'test.bloom', name: 'Bloom', owner: 'test.a', cost: 0, target: 'none', effects: [ifConsume('embryo', 2, [heal(5), gainShield(4)])] };
    const registry = withCard(withCard(fixtureRegistry, onlyHeal), healAndShield);
    const play = (card: string, hp: number) => {
      const start = fixtureCombat(['test.dummy'], [], registry);
      start.resources['embryo'] = 2;
      start.party.hp = hp;
      const [state, instance] = withCardInHand(start, card);
      const result = apply(state, { type: 'playCard', card: instance.uid }, registry);
      if (!result.ok) throw new Error(result.reason);
      return result.state;
    };
    expect(play('test.mend', 80).resources['embryo']).toBe(2);
    expect(play('test.mend', 70).resources['embryo']).toBe(0);
    expect(play('test.mend', 70).party.hp).toBe(75);
    const bloomed = play('test.bloom', 80);
    expect([bloomed.resources['embryo'], bloomed.party.shield]).toEqual([0, 4]);
  });
});

describe('what a heal can count', () => {
  it('living enemies holding any of the named statuses, once they have taken hold', () => {
    const state = fixtureCombat(['test.dummy', 'test.dummy', 'test.dummy']);
    state.enemies[0]!.statuses.push({ status: 'test.add', stacks: 2 });
    state.enemies[1]!.statuses.push({ status: 'test.refresh', stacks: 1 });
    state.enemies[2]!.statuses.push({ status: 'test.add', stacks: 1, pending: 1 });
    expect(evaluate(enemiesWith('test.add', 'test.refresh'), state, { source: 'm0' }, fixtureRegistry)).toBe(2);
    state.enemies[1]!.hp = 0;
    expect(evaluate(enemiesWith('test.add', 'test.refresh'), state, { source: 'm0' }, fixtureRegistry)).toBe(1);
  });

  it('enemies the card itself defeated, not those already fallen', () => {
    const sweep: CardDef = {
      id: 'test.sweep', name: 'Sweep', owner: 'test.a', cost: 0, target: 'allEnemies',
      effects: [damage(6, { target: 'allEnemies' }), heal(mul(3, defeated()))],
    };
    const registry = withCard(fixtureRegistry, sweep);
    const start = fixtureCombat(['test.frail', 'test.frail', 'test.dummy'], [], registry);
    start.party.hp = 60;
    start.enemies[0]!.hp = 0;
    const [state, instance] = withCardInHand(start, 'test.sweep');
    const after = apply(state, { type: 'playCard', card: instance.uid }, registry);
    if (!after.ok) throw new Error(after.reason);
    // One frail had already fallen; the sweep defeats the other.
    expect(after.state.party.hp).toBe(63);
    // Outside a card or ultimate there is nothing to count.
    expect(evaluate(defeated(), after.state, { source: 'm0' }, registry)).toBe(0);
  });

  it('the HP the party lost since the last enemy phase began, net of heals, never below 0', () => {
    const state = fixtureCombat();
    const lost = () => evaluate(hpLost(), state, { source: 'm0' }, fixtureRegistry);
    expect(lost()).toBe(0);
    state.party.hpMark = 80;
    state.party.hp = 66;
    expect(lost()).toBe(14);
    state.party.hp = 80;
    expect(lost()).toBe(0);
    state.party.hp = 70;
    const ended = apply(state, { type: 'endTurn' }, fixtureRegistry);
    if (!ended.ok) throw new Error(ended.reason);
    expect(ended.state.party.hpMark).toBe(70);
  });
});

describe('a won fight', () => {
  it("resolves the party's victory triggers before it ends, so their heal is in the final HP", () => {
    const onWin: TriggerDef = { on: 'combatEnd', filter: { outcome: 'victory' }, do: [heal(10)] };
    const registry: Registry = {
      ...fixtureRegistry,
      characters: { ...fixtureRegistry.characters, 'test.a': { ...fixtureRegistry.characters['test.a']!, passive: { triggers: [onWin] } } },
    };
    const start = fixtureCombat(['test.frail'], [], registry);
    start.party.hp = 50;
    const [state, instance] = withCardInHand(start, 'test.a.big');
    const won = apply(state, { type: 'playCard', card: instance.uid, target: state.enemies[0]!.id }, registry);
    if (!won.ok) throw new Error(won.reason);
    expect(won.state.outcome).toBe('victory');
    expect(won.state.party.hp).toBe(60);
    expect(won.events.slice(-2).map((e) => e.type)).toEqual(['healed', 'combatEnd']);
  });
});

describe('a cleanse', () => {
  it("removes only the named statuses from the party's side", () => {
    const state = fixtureCombat();
    state.party.statuses.push({ status: 'test.add', stacks: 3 }, { status: 'test.refresh', stacks: 1 }, { status: 'test.highest', stacks: 2 });
    const result = clearStatusesOp.resolve(state, clearStatuses('test.add', 'test.highest'), { source: 'm2' }, fixtureRegistry);
    expect(state.party.statuses).toEqual([{ status: 'test.refresh', stacks: 1 }]);
    expect(result.events.map((e) => e.status)).toEqual(['test.add', 'test.highest']);
  });
});

describe("the HP a hit took (owner, 12 Dec: Marguerite's Field Satchel)", () => {
  it("is the hit's amount less what Shield absorbed", () => {
    const state = fixtureCombat();
    const event = { type: 'damageTaken' as const, target: 'party', amount: 100, absorbed: 60 };
    expect(evaluate(eventHpLost(), state, { source: 'm0', event }, fixtureRegistry)).toBe(40);
    expect(evaluate(eventHpLost(), state, { source: 'm0', event: { ...event, absorbed: 100 } }, fixtureRegistry)).toBe(0);
  });
});

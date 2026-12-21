import { describe, expect, it } from 'vitest';
import { apply, startCombat, type Command } from './combat.ts';
import type { CardDef, EnemyDef, Registry, RelicDef, StatusDef } from './defs.ts';
import { applyStatus, clearStatuses, damage, loseHp } from './ops/index.ts';
import type { CombatState } from './state.ts';
import { fixtureRegistry, STARTERS, testGain } from './testing/fixtures.ts';

// Executing statuses (Aranea's Final Verdict; docs/notes/aranea-kit.md, "Final Verdict"): checked
// after every operation, an enemy whose stacks reach its current HP falls at once. It is not damage.
// A Boss loses only its current bar and keeps the stacks, which can't execute it while it rouses.

const verdict: StatusDef = { id: 'test.verdict', stacking: 'add', executes: true };
const boss: EnemyDef = {
  id: 'test.boss', name: 'Boss', hp: 20,
  intents: [{ id: 'first', name: 'First', effects: [testGain('first')] }],
  phases: [{ name: 'Second', hp: 30, rouse: { id: 'rouse', name: 'Rouse', effects: [clearStatuses()] }, intents: [{ id: 'a', name: 'A', effects: [testGain('a')] }] }],
};
// A Boss whose Rouse leaves its statuses alone: the stacks are checked again once it has roused.
const keeper: EnemyDef = {
  id: 'test.keeper', name: 'Keeper', hp: 20,
  phases: [{ name: 'Second', hp: 30, rouse: { id: 'rouse', name: 'Rouse', effects: [] }, intents: [{ id: 'a', name: 'A', effects: [testGain('a')] }] }],
};
const card = (id: string, effects: CardDef['effects'], target: CardDef['target'] = 'chosenEnemy'): CardDef => ({ id, name: id, owner: 'test.a', cost: 0, target, effects });
const cards = [
  card('test.sentence', [applyStatus(verdict, 20)]),
  card('test.sentence-small', [applyStatus(verdict, 10)]),
  card('test.sentence-all', [applyStatus(verdict, 10, 'allEnemies')], 'none'),
  card('test.hit', [damage(15)]),
  card('test.bleed', [loseHp(30, { target: 'chosen' })]),
];
// Counts damage the party deals: an execution must not wake it.
const watch: RelicDef = { id: 'test.watch', triggers: [{ on: 'damageDealt', filter: { source: 'party' }, do: [testGain('hits')] }] };
const registry: Registry = {
  ...fixtureRegistry,
  cards: { ...fixtureRegistry.cards, ...Object.fromEntries(cards.map((c) => [c.id, c])) },
  enemies: { ...fixtureRegistry.enemies, [boss.id]: boss, [keeper.id]: keeper },
  statuses: { ...fixtureRegistry.statuses, [verdict.id]: verdict },
  relics: { ...fixtureRegistry.relics, [watch.id]: watch },
};

const fight = (enemies: string[]) => startCombat({ seed: 1, party: STARTERS, enemies, relics: [watch.id] }, registry).state;
function play(state: CombatState, id: string, enemy?: number) {
  const next = structuredClone(state);
  const uid = `c${next.nextUid++}`;
  next.piles.hand.push({ uid, card: id, owner: 'm0' });
  const command: Command = { type: 'playCard', card: uid, ...(enemy !== undefined ? { target: next.enemies[enemy]!.id } : {}) };
  const result = apply(next, command, registry);
  if (!result.ok) throw new Error(result.reason);
  return result;
}
const endTurn = (state: CombatState) => {
  const result = apply(state, { type: 'endTurn' }, registry);
  if (!result.ok) throw new Error(result.reason);
  return result;
};
const stacksOn = (state: CombatState, enemy: number) => state.enemies[enemy]!.statuses.find((s) => s.status === verdict.id)?.stacks ?? 0;

describe('executing statuses', () => {
  it('stacks that reach current HP execute the enemy at once, credited to who applied them, with no damage dealt', () => {
    const state = fight(['test.boss', 'test.dummy']);
    state.enemies[1]!.hp = 20;
    const { state: after, events } = play(state, 'test.sentence', 1);
    expect(after.enemies[1]!.hp).toBe(0);
    expect(events.find((e) => e.type === 'enemyDefeated')).toMatchObject({ target: after.enemies[1]!.id, source: 'm0', status: verdict.id });
    expect(events.some((e) => e.type === 'damageDealt')).toBe(false);
    expect(after.resources['hits'] ?? 0).toBe(0);
  });

  it('fewer stacks than HP wait; a hit or HP loss that brings HP down to them executes on the spot', () => {
    const marked = play(fight(['test.boss', 'test.dummy']), 'test.sentence', 1).state;
    expect(marked.enemies[1]!.hp).toBe(40);
    expect(stacksOn(marked, 1)).toBe(20);
    const hit = play(marked, 'test.hit', 1);
    expect(hit.state.enemies[1]!.hp).toBe(40 - 15);
    const lost = play(hit.state, 'test.hit', 1).state;
    expect(lost.enemies[1]!.hp).toBe(0);
    const bled = play(fight(['test.boss', 'test.dummy']), 'test.sentence-small', 1).state;
    expect(play(bled, 'test.bleed', 1).state.enemies[1]!.hp).toBe(0);
  });

  it('several enemies due at once fall in slot order, and the fight is won on the last', () => {
    const state = fight(['test.dummy', 'test.dummy']);
    for (const e of state.enemies) e.hp = 10;
    const { state: after, events } = play(state, 'test.sentence-all');
    expect(events.filter((e) => e.type === 'enemyDefeated').map((e) => e.target)).toEqual(state.enemies.map((e) => e.id));
    expect(after.outcome).toBe('victory');
  });

  it("a Boss loses only its current bar and keeps the stacks; they can't execute it while it rouses, and its Rouse clears them", () => {
    const { state: broken, events } = play(fight(['test.boss']), 'test.sentence', 0);
    expect(events.find((e) => e.type === 'barBroken')).toMatchObject({ status: verdict.id });
    expect(broken.enemies[0]).toMatchObject({ hp: 30, rousing: true });
    expect(stacksOn(broken, 0)).toBe(20);
    const piled = play(broken, 'test.sentence', 0).state;
    expect(stacksOn(piled, 0)).toBe(40);
    expect(piled.enemies[0]!.hp).toBe(30);
    const roused = endTurn(piled).state;
    expect(stacksOn(roused, 0)).toBe(0);
    expect(roused.enemies[0]!.hp).toBe(30);
  });

  it('a Rouse that leaves the stacks: once the enemy has roused, they are checked again', () => {
    const broken = play(play(fight(['test.keeper', 'test.dummy']), 'test.sentence', 0).state, 'test.sentence', 0).state;
    expect(broken.enemies[0]).toMatchObject({ hp: 30, rousing: true });
    const roused = endTurn(broken);
    expect(roused.state.enemies[0]!.hp).toBe(0);
    expect(roused.events.find((e) => e.type === 'enemyDefeated')).toMatchObject({ target: broken.enemies[0]!.id, status: verdict.id });
  });
});

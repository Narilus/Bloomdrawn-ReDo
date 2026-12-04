import { describe, expect, it } from 'vitest';
import {
  apply,
  applyStatus,
  intentOf,
  isAlive,
  previewIntent,
  startCombat,
  type CardDef,
  type CombatState,
  type Command,
  type EnemyEntry,
  type Preview,
  type Registry,
} from '../../engine/index.ts';
import { registry as gameRegistry } from '../registry.ts';
import { STARTER_PARTY } from '../testing/scenario.ts';

// The M2 roster (docs/notes/m2-content.md; level-1 numbers retuned in M6, owner, 31 Oct). The party
// only ends turns here, so every change comes from the enemies (and Agathe's 9-damage First Hymn
// Tentacle at each end of turn). The retuned enemies would kill an idle party, so tests about what
// they do rather than whether the party lives heal it between turns.

const stunCard: CardDef = { id: 'test.stun', name: 'Stun', owner: 'leonora', cost: 0, target: 'chosenEnemy', effects: [applyStatus({ id: 'status.stun' }, 1)] };
const registry: Registry = { ...gameRegistry, cards: { ...gameRegistry.cards, [stunCard.id]: stunCard } };

const begin = (enemies: EnemyEntry[]) => startCombat({ seed: 6, party: STARTER_PARTY, enemies }, registry).state;
const fromEncounter = (id: string) => begin(registry.encounters[id]!.enemies);
function run(state: CombatState, command: Command) {
  const result = apply(state, command, registry);
  if (!result.ok) throw new Error(result.reason);
  return result;
}
const endTurn: Command = { type: 'endTurn' };
const turns = (state: CombatState, n: number) => Array.from({ length: n }).reduce<CombatState>((s) => run(s, endTurn).state, state);
/** The party at full HP, so an idle party outlives the enemies' turns. */
const healed = (state: CombatState): CombatState => ({ ...state, party: { ...state.party, hp: state.party.maxHp } });
const turnsHealed = (state: CombatState, n: number) => Array.from({ length: n }).reduce<CombatState>((s) => run(healed(s), endTurn).state, state);
const living = (s: CombatState) => s.enemies.filter(isAlive);

describe('Root-Mat (defender)', () => {
  it('Thicken: 10 Shield that lasts your turn; Shelter: every enemy gains 4', () => {
    const one = turns(fromEncounter('encounter.roots-and-smoke'), 1);
    // Thicken happens on its turn, after your Tentacle (which hit the lower-HP Acolyte), so all 10 stand through your next turn.
    expect(one.enemies[0]!.shield).toBe(10);
    const three = turnsHealed(one, 2);
    expect(three.enemies.map((e) => e.shield)).toEqual([4, 4]);
  });
});

describe('Censer Acolyte (debuffer)', () => {
  it('Smoke puts Weak on the whole party; Incense puts Vulnerable', () => {
    const state = begin(['enemy.censer-acolyte']);
    const one = turns(state, 1);
    // Weak 2, whole: it counts down only at the end of your turns, so it covers the next two.
    expect(one.party.statuses).toEqual([{ status: 'status.weak', stacks: 2 }]);
    expect(turns(one, 1).party.statuses).toEqual([{ status: 'status.weak', stacks: 1 }]);
    const three = turns(one, 2);
    expect(three.party.statuses).toEqual([{ status: 'status.vulnerable', stacks: 2 }]);
  });
});

describe('Pod-Thrower (summoner)', () => {
  it('Sow brings a Seedling into a free slot; it acts from the next round; at most two alive', () => {
    // No Rapture member, so no Tentacle cuts the Seedlings down.
    const start = startCombat({ seed: 6, party: ['maelia', 'anthe', 'leonora', 'hester'], enemies: registry.encounters['encounter.pods-and-lantern']!.enemies }, registry).state;
    expect(start.enemySlots).toBe(4);
    const sowed = turns(start, 2);
    const seedling = sowed.enemies.find((e) => e.enemy === 'enemy.seedling')!;
    expect(seedling.slot).toBe(2);
    // The round it arrived, it did not act: only the Pod-Thrower's Sow and the Surveyor acted.
    const acted = run(turns(start, 1), endTurn).events.filter((e) => e.type === 'enemyActed').map((e) => e.source);
    expect(acted).not.toContain(seedling.id);
    const later = turnsHealed(sowed, 6);
    expect(later.enemies.filter((e) => e.enemy === 'enemy.seedling' && isAlive(e))).toHaveLength(2);
  });
});

describe('Lantern Surveyor (buffer)', () => {
  it('Lantern Swing 27 first (M6.12: the 10% floor); Tend heals the most hurt ally 6, never past its maximum', () => {
    const state = begin(['enemy.root-mat', 'enemy.lantern-surveyor']);
    expect(registry.enemies['enemy.lantern-surveyor']!.intents!.map((i) => i.name)).toEqual(['Lantern Swing', 'Tend', 'Signal']);
    // Start on Tend, its second intent.
    state.enemies[1]!.intent = 1;
    state.enemies[0]!.hp = 30;
    const { state: after, events } = run(state, endTurn);
    // The Tentacle hit the Mat (lowest HP), then Tend healed it 6: it is the hurt one.
    const tentacle = events.find((e) => e.type === 'damageDealt' && e.via === 'volley')?.amount ?? 0;
    expect(tentacle).toBeGreaterThan(0);
    expect(after.enemies[0]!.hp).toBe(30 - tentacle + 6);
  });
});

describe('Thorn-Wall Matron (elite)', () => {
  it('Wall 75 Shield, then Thorn Lash 54 (M6.12) with 8 Bleed on the party; she resists control', () => {
    const state = fromEncounter('encounter.thorn-wall');
    const card = { uid: `c${state.nextUid++}`, card: 'test.stun', owner: 'm3' };
    state.piles.hand.push(card);
    const faltered = run(state, { type: 'playCard', card: card.uid, target: state.enemies[0]!.id }).state;
    expect(faltered.enemies[0]!.statuses).toEqual([{ status: 'status.falter', stacks: 1 }]);
    const one = run(faltered, endTurn).state;
    expect(one.enemies[0]!.shield).toBe(Math.floor(75 * 0.75));
    const two = run(one, endTurn).state;
    // Bleed 8 ticks once after the enemy phase: 54 + 8.
    expect(two.party.hp).toBe(210 - 54 - 8);
    expect(two.party.statuses).toEqual([{ status: 'status.bleed', stacks: 7 }]);
  });
});

describe('Hound Mother (elite)', () => {
  it('Howl summons two whelps into the flanking slots; a dead whelp frees its slot for the next Howl', () => {
    const start = fromEncounter('encounter.hound-mother');
    expect(start.enemySlots).toBe(3);
    const howled = run(start, endTurn).state;
    expect(howled.enemies.filter((e) => e.enemy === 'enemy.bloom-rib-whelp').map((e) => e.slot)).toEqual([1, 2]);
    howled.enemies[1]!.hp = 0;
    const again = turns(howled, 2);
    const whelps = again.enemies.filter((e) => e.enemy === 'enemy.bloom-rib-whelp');
    expect(whelps.map((e) => [e.slot, isAlive(e)])).toEqual([[1, false], [2, true], [1, true]]);
  });
});

/** Previews with the branches that would resolve (a repeat's hits) laid out in order. */
const flatten = (previews: Preview[]): Preview[] => previews.flatMap((p) => [p, ...(p.resolves === false ? [] : flatten(p.branch ?? []))]);

describe('every encounter', () => {
  it.each(Object.keys(gameRegistry.encounters))('%s: shown intent damage always equals damage dealt', (id) => {
    let state = fromEncounter(id);
    for (let turn = 0; turn < 8 && state.phase === 'player'; turn++) {
      state = healed(state);
      const shown = new Map(
        living(state).map((e) => [e.id, flatten(previewIntent(state, e.id, registry)).filter((p) => p.op === 'damage').map((p) => p.amount)]),
      );
      const { state: next, events } = run(state, endTurn);
      // An enemy the end-of-turn Tentacles kill never acts, so it deals nothing.
      const acted = new Set(events.filter((e) => e.type === 'enemyActed').map((e) => e.source));
      for (const [enemy, amounts] of shown) {
        if (!acted.has(enemy)) continue;
        const dealt = events.filter((e) => e.type === 'damageDealt' && e.source === enemy && e.target === 'party').map((e) => e.amount);
        expect(dealt, `${id} turn ${turn} ${enemy}`).toEqual(amounts);
      }
      state = next;
    }
  });

  it('two Hounds take their HP from the encounter', () => {
    expect(fromEncounter('encounter.two-hounds').enemies.map((e) => [e.hp, e.maxHp])).toEqual([[75, 75], [75, 75]]);
    expect(intentOf(fromEncounter('encounter.two-hounds').enemies[1]!, registry)?.name).toBe('Bite');
  });
});

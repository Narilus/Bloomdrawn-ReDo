import type { Streams } from './rng.ts';
import type { Keyword } from './defs.ts';

// Core rule numbers from docs/DESIGN.md ("Combat").
export const BASE_MANA = 6;
export const HAND_DRAW = 5;
export const HAND_MAX = 10;
export const MAX_CHAIN_DEPTH = 8;
export const GAUGE_MAX = 100;
/** The most enemies a fight can hold at once, summons included. */
export const ENEMY_SLOTS_MAX = 4;

export const COMBAT_STREAMS = ['shuffle', 'targeting', 'intents', 'crit'] as const;
export type CombatStream = (typeof COMBAT_STREAMS)[number];

/** Instance IDs inside one combat: `m0`–`m3` party members, `e*` enemies, `r*` relics, `c*` cards. */
export type EntityId = string;

/** The shared party HP and Shield pool, as a damage or Shield target. */
export const PARTY: EntityId = 'party';

export interface StatusStack {
  status: string;
  stacks: number;
  /** Stacks of a turn-count status that landed this turn; they don't count down until the next. */
  fresh?: number;
  /** Stacks an enemy applied during the enemy turn: they take hold once that turn is over. */
  pending?: number;
  /** A fraction of a stack of another status, carried toward its next whole stack (`applyStatus`'s `carryOn`). Gone with this status. */
  carry?: number;
  /** Who last applied an executing status (`StatusDef.executes`): the execution is theirs. */
  by?: EntityId;
}

export interface Member {
  id: EntityId;
  character: string;
  /** Ultimate gauge, 0 to GAUGE_MAX. Carries across the run. */
  gauge: number;
  /** Transcended this combat: her ultimate is upgraded until the combat ends. */
  transcended?: boolean;
  /** Her dupe level, 1 to 5 (`characterOf`); absent at P0. */
  dupes?: number;
  /** Her level, above 1 (`characterOf`); absent at level 1. */
  level?: number;
  /** Ascensions she has made, 1 to 3 (`characterOf`); absent if none. */
  ascensions?: number;
  /** The weapon wielded, and its reinforcement step (absent at +0). */
  weapon?: Wielded;
}

/** A weapon in a member's hands: its ID and reinforcement, +1 to +5 (absent at +0). */
export interface Wielded {
  weapon: string;
  step?: number;
}

export interface Enemy {
  id: EntityId;
  enemy: string;
  /** Its place on the field, fixed for the fight; a summon takes a slot no living enemy holds. */
  slot: number;
  hp: number;
  maxHp: number;
  shield: number;
  statuses: StatusStack[];
  /** Index of the shown intent in its current phase's list; absent for an enemy without intents. */
  intent?: number;
  /** For an enemy with phases: its current bar, 0 for the first. */
  phase?: number;
  /** A bar has just broken: it takes no damage, and its next action is the phase's Rouse. */
  rousing?: true;
}

export interface Relic {
  id: EntityId;
  relic: string;
}

export interface CardInstance {
  uid: EntityId;
  card: string;
  /** The party member who owns this card; the front member for the party's own cards (Symptoms and Curses). */
  owner: EntityId;
  /** Cost change while in hand (Ritual discounts and the like). Cleared when it leaves the hand. */
  costDelta?: number;
  /** Cleanups this card has been held through. Cleared when it leaves the hand. */
  held?: number;
  /** A created copy's own cost, in place of the printed one, for as long as the copy lasts. */
  cost?: number;
  /** Keywords a created copy has on top of its card's. */
  keywords?: Keyword[];
}

export interface Piles {
  draw: CardInstance[];
  hand: CardInstance[];
  discard: CardInstance[];
  graveyard: CardInstance[];
}

/** Plain JSON. Holds IDs only, never content objects. */
export interface CombatState {
  turn: number;
  phase: 'player' | 'enemy' | 'ended';
  outcome: 'victory' | 'defeat' | null;
  mana: number;
  maxMana: number;
  /** Taken off the next turn's refill, never below 0 Mana. */
  manaDebt: number;
  /** Mana paid for cards this turn. */
  manaSpent: number;
  /** Keys of once-per-turn triggers that have fired this turn. */
  usedThisTurn: string[];
  /** IDs of the cards played this turn, in order. Absent means none (saves from before it). */
  playedThisTurn?: string[];
  /** Effects waiting for the next card played this turn. Cleared at cleanup. */
  next: { costDelta: number; repeat: number };
  /** Cards fewer to draw at the start of next turn. Absent means 0. */
  drawFewer?: number;
  /** The party shares one HP pool, one Shield and one set of statuses (debuffs land on the whole party). */
  /** `hpMark`: the party's HP as the last enemy phase began, for "HP lost since your last turn". */
  party: { hp: number; maxHp: number; shield: number; statuses: StatusStack[]; hpMark?: number };
  members: Member[];
  /** Every enemy that has been in the fight, living or not, in the order they arrived. */
  enemies: Enemy[];
  /** How many enemy slots this fight lays out: its starting enemies plus what they can summon. */
  enemySlots: number;
  /** In acquisition order. */
  relics: Relic[];
  piles: Piles;
  /** Domain resources, pooled across the party. */
  resources: Record<string, number>;
  rng: Streams<CombatStream>;
  nextUid: number;
  /** Percent added to enemies' max HP and outgoing damage for this fight (the run's Bloom stage). Absent means 0. */
  enemyScale?: number;
  /** Every enemy's level (a depth's, or a Trial's); absent is level 1. */
  enemyLevel?: number;
  /** Set only on a forecast's copy (`forecast.ts`): no hit crits, so nothing about the next roll shows. */
  noCrit?: true;
}

export const isAlive = (enemy: Enemy): boolean => enemy.hp > 0;

/** The living enemy with the lowest current HP; ties go to the earlier slot. */
export const lowestHpEnemy = <E extends { hp: number; slot: number }>(enemies: readonly E[]): E | undefined =>
  enemies.filter((e) => e.hp > 0).reduce<E | undefined>((best, e) => (!best || e.hp < best.hp || (e.hp === best.hp && e.slot < best.slot) ? e : best), undefined);

/** HP and Shield right after an event, so presentation can move bars as each hit lands. */
export interface Vitals {
  party: { hp: number; shield: number };
  /** An enemy with phases also carries its bar, the bar's max HP and whether it is rousing. */
  enemies: { id: string; hp: number; shield: number; phase?: number; maxHp?: number; rousing?: true }[];
}

export const vitalsOf = ({ party, enemies }: CombatState): Vitals => ({
  party: { hp: party.hp, shield: party.shield },
  enemies: enemies.map((e) => ({
    id: e.id,
    hp: e.hp,
    shield: e.shield,
    ...(e.phase === undefined ? {} : { phase: e.phase, maxHp: e.maxHp }),
    ...(e.rousing ? { rousing: true as const } : {}),
  })),
});

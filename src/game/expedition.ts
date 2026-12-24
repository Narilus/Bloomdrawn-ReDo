import {
  createStreams,
  describeCard,
  formulaText,
  GAUGE_MAX,
  isSymptomCard,
  nextInt,
  shareOf,
  showStats,
  shuffleInPlace,
  type CombatSetup,
  type CombatState,
  type EventChoiceDef,
  type EventDef,
  type EventOutcome,
  type MotifDef,
  type PartyHp,
  type Registry,
  type RelicDef,
  type RunCard,
  type ShowAmount,
  type Streams,
  type TextOptions,
  type Wielded,
  withDupes,
  withGrowth,
  withWeaponStat,
} from '../engine/index.ts';
import { BLOOM_NODES, bloomNodeDue, bloomTick, reached, spawnBloomNode, stageOf, type BloomStage } from './bloom.ts';
import { resolveTile, stopsOn, walk, type Board } from './board.ts';
import { generateBoard, M3_LABYRINTH, poolsAt, type LabyrinthDef } from './labyrinth.ts';

// A run through the Labyrinth (docs/notes/m3-labyrinth.md, m4-run.md): the party walks the board,
// fights where it stops on a fight, and wins at the Boss. Party HP, ultimate gauges, relics and the
// run's own deck (card rewards, Symptoms and run-scoped Curses) carry from fight to fight. Won
// fights, Events and Camp services tick the Bloom clock (src/game/bloom.ts), which scales the enemies
// of later fights and, at Fruiting, sows Bloom nodes. Won fights give Obols, spent at Shops. Pure
// and seeded, like the engine.

export const EXPEDITION_STREAMS = ['fights', 'rewards', 'bloom', 'shops', 'events', 'cards'] as const;
type ExpeditionStream = (typeof EXPEDITION_STREAMS)[number];

export type RelicTier = NonNullable<RelicDef['tier']>;
/** A Shop offers one relic of each tier, in this order (owner). */
export const SHOP_TIERS: readonly RelicTier[] = ['common', 'uncommon', 'rare', 'cursed'];

export interface ExpeditionDef {
  board: LabyrinthDef;
  /** Relics an elite or a Shop may offer. */
  relicPool: string[];
  /** How many relics an elite offers to choose from. */
  offer: number;
  /** Card rewards a normal fight may offer, and how many it offers. */
  cards: { pool: string[]; offer: number };
  /** Obols for winning a fight, before the Bloom's bonus. */
  obols: { fight: number; elite: number };
  /**
   * What a run banks when it ends (`runBanking`): a win's pulls, and items (Memories and Ducats) for
   * the Boss, each normal fight won and each elite, all multiplied at Fruiting, with one of
   * `materials` from the Boss; otherwise pulls and the elite items per elite beaten, up to a cap.
   */
  banking: {
    win: number;
    fruiting: number;
    perElite: number;
    elitesMax: number;
    items: { fight: Record<string, number>; elite: Record<string, number>; boss: Record<string, number> };
    materials: string[];
  };
  shop: {
    /** A relic's price by its tier. */
    prices: Record<RelicTier, number>;
    /** Heal a share of max HP, once per Shop. */
    mend: { price: number; percent: number };
    /** Remove one card from the run deck, once per Shop. */
    remove: { price: number };
  };
  /** A Camp's Rest heals this share of max HP; its Vigil charges every member's ultimate by this much. */
  camp: { percent: number; vigilCharge: number };
}

/** One Shop's stock: rolled on first entry, then kept all run with its prices and what is sold. */
export interface ShopStock {
  relics: { relic: string; price: number; sold?: true }[];
  mend: { price: number; percent: number; used?: true };
  /** The card removal service; absent in saves from before it existed, which count it as unused. */
  remove?: { price: number; used?: true };
}

/** What an Event or Bloom node choice did, for the panel shown before the map returns. */
export interface Outcome {
  /** The Event chosen in; absent for a Bloom node. */
  event?: string;
  /** HP healed, or lost if negative. */
  hp?: number;
  /** Obols gained, or spent if negative. */
  obols?: number;
  relic?: string;
  /** A Symptom or Curse card that joined the deck. */
  card?: string;
  /** Ultimate charge each member gained. */
  charge?: number;
  /** Bloom clock ticks. */
  ticks?: number;
}

/** A Bloom node's choices (owner, 20 Oct). */
export type BloomChoice = 'fight' | 'gamble' | 'symptom';

/**
 * Dupe levels and levels by character, P0 and level 1 left out: a profile's, or a run's copy of them.
 * A profile and an expedition are each one.
 */
export interface Growth {
  dupes?: Readonly<Record<string, number>> | undefined;
  levels?: Readonly<Record<string, number>> | undefined;
  ascensions?: Readonly<Record<string, number>> | undefined;
  /** The weapon each character wields, and its reinforcement (`weapons.ts`). */
  weapons?: Readonly<Record<string, Wielded>> | undefined;
}

/** Plain JSON, like combat state. */
export interface Expedition {
  party: string[];
  /**
   * The party's dupe levels, levels and ascensions when the run began, by character (P0, level 1 and
   * none left out): a copy pulled, a level gained or an ascension made mid-run counts from the next run.
   */
  dupes?: Record<string, number>;
  levels?: Record<string, number>;
  ascensions?: Record<string, number>;
  /** The party's weapons and steps when the run began, from its preset, by character; a change mid-run counts from the next run. */
  weapons?: Record<string, Wielded>;
  /** The run's depth (`depth.ts`): its enemies' level and its rewards' multiplier. Absent is Depth 1. */
  depth?: number;
  board: Board;
  /**
   * map: choosing where to walk. tile: stopped on a Shop, Camp, Event, Symptom or Bloom node.
   * fight: stopped on a fight. reward: the Victory panel after a won fight, with a normal fight's
   * card pick or an elite's relic pick. outcome: what an Event or Bloom node choice did. won and lost end the run.
   */
  phase: 'map' | 'tile' | 'fight' | 'reward' | 'outcome' | 'won' | 'lost';
  /** The tile the party stepped from last, for turning back from a Symptom. */
  from?: string;
  /** The current fight's combat seed. */
  fightSeed?: number;
  hp: number | null;
  gauges: number[];
  /** Bloom clock ticks so far. */
  clock: number;
  relics: string[];
  offered: string[];
  /** Cards on offer on the Victory panel, each with the member it would go to. */
  offeredCards: RunCard[];
  /** The cards the run has gained (card rewards, Symptoms and run-scoped Curses), dealt into every fight. */
  deck: RunCard[];
  obols: number;
  /** Elite tiles beaten, for banking a lost or abandoned run. */
  elites: number;
  /** Other fights won (not elite tiles or the Boss), for banking a won run; absent is none. */
  fights?: number;
  /** The material the Boss gave, once she is beaten. */
  material?: string;
  /** What the last won fight gave, for the Victory panel: Obols, including the bonus (percent) of the Bloom stage it started at. */
  spoils?: { obols: number; bonus: number; stage: BloomStage };
  /** Each Shop's stock by tile key, once entered. */
  shops: Record<string, ShopStock>;
  /** From Fruiting on: tiles still to walk before the next Bloom node. */
  bloomDue?: number;
  /** What the last Event or Bloom node choice did, while its panel shows. */
  outcome?: Outcome;
  rng: Streams<ExpeditionStream>;
}

export function startExpedition(
  seed: number,
  party: string[],
  def: ExpeditionDef,
  motifs: Readonly<Record<string, MotifDef>>,
  growth: Growth = {},
  depth = 1,
): Expedition {
  const of = (table: Growth['dupes'], above: number) => Object.fromEntries(party.filter((id) => (table?.[id] ?? 0) > above).map((id) => [id, table![id]!]));
  const dupes = of(growth.dupes, 0);
  const levels = of(growth.levels, 1);
  const ascensions = of(growth.ascensions, 0);
  const weapons = Object.fromEntries(party.filter((id) => growth.weapons?.[id]).map((id) => [id, { ...growth.weapons![id]! }]));
  return {
    party,
    ...(Object.keys(dupes).length > 0 && { dupes }),
    ...(Object.keys(levels).length > 0 && { levels }),
    ...(Object.keys(ascensions).length > 0 && { ascensions }),
    ...(Object.keys(weapons).length > 0 && { weapons }),
    ...(depth > 1 && { depth }),
    board: generateBoard(seed, def.board, motifs, depth),
    phase: 'map',
    hp: null,
    gauges: party.map(() => 0),
    clock: 0,
    relics: [],
    offered: [],
    offeredCards: [],
    deck: [],
    obols: 0,
    elites: 0,
    shops: {},
    rng: createStreams(seed, EXPEDITION_STREAMS),
  };
}

/**
 * Walks toward a tile. Returns the expedition after each step, so the walk can be shown tile by
 * tile; the last one has stopped and says what happens next. From Fruiting on, the steps count
 * toward the next Bloom node, which appears once the walk ends. Undefined if the party can't go there.
 */
export function move(exp: Expedition, to: string, def: ExpeditionDef, registry: Registry): Expedition[] | undefined {
  if (!canMove(exp)) return undefined;
  const result = walk(exp.board, to);
  if (!result) return undefined;
  let from = exp.board.at;
  const states = result.trail.map((board) => {
    const state: Expedition = { ...structuredClone(exp), board, from, phase: 'map' };
    delete state.fightSeed;
    from = board.at;
    return state;
  });
  const last = states.at(-1)!;
  arrive(last, def, registry);
  if (reached(last.clock, 'fruiting')) sow(last, states.length, def);
  return states;
}

/**
 * The party can walk from the map, or away from a Shop or Camp. An Event or Bloom node must be
 * chosen first, and an unpaid Symptom paid or turned back from.
 */
export function canMove(exp: Expedition): boolean {
  if (exp.phase === 'map') return true;
  const tile = exp.board.tiles[exp.board.at];
  return exp.phase === 'tile' && (tile?.kind === 'shop' || tile?.kind === 'camp');
}

/** The run-scoped Curses an Event may roll: only cards marked run-scoped. */
const runCurses = (def: ExpeditionDef, registry: Registry): string[] => def.board.curses.filter((id) => registry.cards[id]?.curse === 'run');

/** What stopping on the current tile means. A Shop entered for the first time rolls its stock, and an Event its Symptom and Curse cards. */
function arrive(exp: Expedition, def: ExpeditionDef, registry: Registry): void {
  const tile = exp.board.tiles[exp.board.at]!;
  if (!stopsOn(tile)) exp.phase = 'map';
  else if (tile.kind === 'fight' || tile.kind === 'elite' || tile.kind === 'boss') startFight(exp);
  else exp.phase = 'tile';
  if (tile.kind === 'shop') exp.shops[exp.board.at] ??= rollShop(exp, def, registry);
  if (tile.kind === 'event') {
    const event = registry.events[tile.content ?? ''];
    const offersSymptom = event?.choices.some((c) => c.outcomes.some((o) => o.do === 'symptom'));
    const offersCurse = event?.choices.some((c) => c.outcomes.some((o) => o.do === 'curse'));
    if (offersSymptom && tile.card === undefined && def.board.symptoms.length > 0) {
      tile.card = def.board.symptoms[nextInt(exp.rng, 'events', def.board.symptoms.length)]!;
    }
    const curses = runCurses(def, registry);
    if (offersCurse && tile.curse === undefined && curses.length > 0) {
      tile.curse = curses[nextInt(exp.rng, 'events', curses.length)]!;
    }
  }
}

function startFight(exp: Expedition): void {
  exp.phase = 'fight';
  exp.fightSeed = nextInt(exp.rng, 'fights', 2 ** 31);
}

/** Counts a walk's steps toward the next Bloom node, and sows it once they are walked. With no room, it waits for the next walk. */
function sow(exp: Expedition, steps: number, def: ExpeditionDef): void {
  const due = (exp.bloomDue ?? bloomNodeDue(exp.rng, 'bloom')) - steps;
  if (due > 0) {
    exp.bloomDue = due;
    return;
  }
  const board = spawnBloomNode(exp.board, exp.rng, 'bloom', { fight: poolsAt(def.board.bands, exp.depth).fight, symptoms: def.board.symptoms });
  if (board) exp.board = board;
  exp.bloomDue = board ? bloomNodeDue(exp.rng, 'bloom') : 0;
}

/** One relic of each tier from those not owned or stocked by another Shop (a tier with none left stays empty), and Mend. */
function rollShop(exp: Expedition, def: ExpeditionDef, registry: Registry): ShopStock {
  const taken = new Set([...exp.relics, ...Object.values(exp.shops).flatMap((s) => s.relics.map((r) => r.relic))]);
  const relics = SHOP_TIERS.flatMap((tier) => {
    const pool = def.relicPool.filter((id) => registry.relics[id]?.tier === tier && !taken.has(id));
    if (pool.length === 0) return [];
    return [{ relic: pool[nextInt(exp.rng, 'shops', pool.length)]!, price: def.shop.prices[tier] }];
  });
  return { relics, mend: { ...def.shop.mend }, remove: { ...def.shop.remove } };
}

/**
 * The combat setup for the fight the party is standing on, scaled by the Bloom's stage. The Bloom
 * never scales the Boss; a Boss fight that starts at Fruiting is its Fruiting encounter, if it has
 * one (owner, 24 Oct).
 */
export function expeditionFight(exp: Expedition, registry: Registry): CombatSetup {
  const tile = exp.board.tiles[exp.board.at];
  const boss = tile?.kind === 'boss';
  const authored = registry.encounters[tile?.content ?? ''];
  const encounter = boss && authored?.fruiting && reached(exp.clock, 'fruiting') ? registry.encounters[authored.fruiting] : authored;
  if (exp.phase !== 'fight' || !encounter) throw new Error('There is no fight here.');
  const setup: CombatSetup = { seed: exp.fightSeed ?? 0, party: exp.party, enemies: encounter.enemies, relics: exp.relics, gauges: exp.gauges };
  if (exp.hp !== null) setup.partyHp = exp.hp;
  if (exp.deck.length > 0) setup.deck = exp.deck;
  if (exp.dupes) setup.dupes = exp.party.map((id) => exp.dupes?.[id] ?? 0);
  if (exp.levels) setup.levels = exp.party.map((id) => exp.levels?.[id] ?? 1);
  if (exp.ascensions) setup.ascensions = exp.party.map((id) => exp.ascensions?.[id] ?? 0);
  if (exp.weapons) setup.weapons = exp.party.map((id) => exp.weapons?.[id] ?? null);
  if (exp.depth && exp.depth > 1) setup.enemyLevel = exp.depth;
  const scale = boss ? 0 : stageOf(exp.clock).enemyScale;
  if (scale > 0) setup.enemyScale = scale;
  return setup;
}

/**
 * Carries a finished fight back: a loss ends the run and the Boss wins it. Any other win gives
 * Obols (more at later Bloom stages), ticks the clock (except a Bloom node's fight) and opens the
 * Victory panel, where an elite offers relics and any other fight offers cards.
 */
export function finishExpeditionFight(exp: Expedition, combat: CombatState, def: ExpeditionDef, registry: Registry): Expedition {
  if (exp.phase !== 'fight' || combat.phase !== 'ended') throw new Error('The fight is not over.');
  const next = structuredClone(exp);
  delete next.fightSeed;
  next.hp = combat.party.hp;
  next.gauges = combat.members.map((m) => m.gauge);
  const kind = exp.board.tiles[exp.board.at]?.kind;
  if (combat.outcome === 'defeat') next.phase = 'lost';
  else if (kind === 'boss') {
    next.phase = 'won';
    const { materials } = def.banking;
    if (materials.length > 0) next.material = materials[nextInt(next.rng, 'rewards', materials.length)]!;
  } else {
    // The stage the fight started at, before its own tick.
    const { obolBonus: bonus, id: stage } = stageOf(exp.clock);
    const obols = Math.floor(((kind === 'elite' ? def.obols.elite : def.obols.fight) * (100 + bonus)) / 100);
    next.obols += obols;
    next.spoils = { obols, bonus, stage };
    next.board = resolveTile(next.board);
    next.phase = 'reward';
    if (kind !== 'bloom') tick(next, def);
    if (kind !== 'elite') next.fights = (next.fights ?? 0) + 1;
    if (kind === 'elite') {
      next.elites += 1;
      const pool = def.relicPool.filter((id) => !exp.relics.includes(id));
      shuffleInPlace(pool, next.rng, 'rewards');
      next.offered = pool.slice(0, def.offer);
    } else next.offeredCards = rollCards(next, def, registry);
  }
  return next;
}

/**
 * Who may own a card: its owner if she is in the party; for a Domain's generic card, the party's
 * members of that Domain, or every member for a Domain that slots into any team (owner, 24 Oct).
 */
export function eligibleOwners(card: string, party: readonly string[], registry: Registry): string[] {
  const def = registry.cards[card];
  if (def?.owner !== undefined) return party.includes(def.owner) ? [def.owner] : [];
  if (def?.domain === undefined) return [];
  if (registry.domains[def.domain]?.anyTeam) return [...party];
  return party.filter((id) => registry.characters[id]?.domain === def.domain);
}

/** A card offer: different cards from the pool that someone in the party may own, each given to a random eligible owner. */
function rollCards(exp: Expedition, def: ExpeditionDef, registry: Registry): RunCard[] {
  const pool = def.cards.pool.filter((card) => eligibleOwners(card, exp.party, registry).length > 0);
  shuffleInPlace(pool, exp.rng, 'cards');
  return pool.slice(0, def.cards.offer).map((card) => {
    const owners = eligibleOwners(card, exp.party, registry);
    return { card, owner: owners[nextInt(exp.rng, 'cards', owners.length)]! };
  });
}

/** Closes the Victory panel, taking one offered relic (or none), and returns to the map. */
export function chooseExpeditionRelic(exp: Expedition, relic: string | null): Expedition {
  if (exp.phase !== 'reward') throw new Error('Nothing is on offer.');
  if (relic !== null && !exp.offered.includes(relic)) throw new Error(`"${relic}" was not offered.`);
  const next = closeVictory(exp);
  if (relic !== null) next.relics.push(relic);
  return next;
}

/** Closes the Victory panel, taking the offered card at this index (or none) into the run's deck, and returns to the map. */
export function chooseExpeditionCard(exp: Expedition, index: number | null): Expedition {
  if (exp.phase !== 'reward') throw new Error('Nothing is on offer.');
  const card = index === null ? undefined : exp.offeredCards[index];
  if (index !== null && !card) throw new Error(`No card is offered at ${index}.`);
  const next = closeVictory(exp);
  if (card) next.deck.push(card);
  return next;
}

function closeVictory(exp: Expedition): Expedition {
  const next = structuredClone(exp);
  next.offered = [];
  next.offeredCards = [];
  delete next.spoils;
  next.phase = 'map';
  return next;
}

/** A character as she fights: at her dupe level, level and ascensions, with her weapon's main stat, if given (an expedition's or a profile's). */
export function fieldedCharacter(id: string, registry: Registry, growth: Growth = {}) {
  const def = registry.characters[id];
  if (!def) return undefined;
  const grown = withGrowth(withDupes(def, growth.dupes?.[id]), growth.levels?.[id], growth.ascensions?.[id]);
  const weapon = registry.weapons[growth.weapons?.[id]?.weapon ?? ''];
  return weapon ? { ...grown, stats: withWeaponStat(grown.stats, weapon) } : grown;
}

/**
 * A run card's text with its owner's stats (at her dupe level and level) as numbers; what depends on
 * the fight shows as written. Given the run party's HP, a `percent` formula shows the share it heals
 * or costs for that party; without it, it reads as its share of max or current HP (`1% of max HP`).
 */
export function runCardText(card: RunCard, registry: Registry, options: TextOptions = {}, growth: Growth = {}, party?: Record<PartyHp, number>): string {
  const def = registry.cards[card.card];
  const stats = fieldedCharacter(card.owner ?? '', registry, growth)?.stats;
  if (!def) return card.card;
  const byStats = stats ? showStats(stats, options.mark) : formulaText;
  const show: ShowAmount = (f, kind) => {
    if (typeof f === 'object' && 'percent' in f) {
      if (!party) return `${f.percent}% of ${f.of === 'hp' ? 'current' : 'max'} HP`;
      const text = String(Math.floor(shareOf(f, party)));
      return options.mark ? options.mark(text, kind === 'stacks' || kind === 'heal' ? undefined : kind) : text;
    }
    return byStats(f, kind);
  };
  return describeCard(def, registry, show, options);
}

/** The party's max HP: its members' HP added up, as combat starts it. */
export function expeditionMaxHp(exp: Expedition, registry: Registry): number {
  return exp.party.reduce((sum, id) => sum + (fieldedCharacter(id, registry, exp)?.stats.hp ?? 0), 0);
}

/** The run party's HP as formulas read it: its current HP (full if never hurt) and its max HP. */
export function expeditionPartyHp(exp: Expedition, registry: Registry): Record<PartyHp, number> {
  const maxHp = expeditionMaxHp(exp, registry);
  return { hp: exp.hp ?? maxHp, maxHp };
}

/** The stock of the Shop the party is in, if it is in one. */
export function shopHere(exp: Expedition): ShopStock | undefined {
  return exp.phase === 'tile' ? exp.shops[exp.board.at] : undefined;
}

/** Why a relic can't be bought here now, or undefined if it can. */
export function cannotBuy(exp: Expedition, relic: string): string | undefined {
  const offer = shopHere(exp)?.relics.find((r) => r.relic === relic);
  if (!offer) return 'Not for sale here.';
  if (offer.sold) return 'Sold.';
  if (exp.relics.includes(relic)) return 'Already owned.';
  if (exp.obols < offer.price) return 'Not enough Obols.';
  return undefined;
}

export function buyRelic(exp: Expedition, relic: string): Expedition {
  const reason = cannotBuy(exp, relic);
  if (reason) throw new Error(reason);
  const next = structuredClone(exp);
  const offer = next.shops[next.board.at]!.relics.find((r) => r.relic === relic)!;
  offer.sold = true;
  next.obols -= offer.price;
  next.relics.push(relic);
  return next;
}

/** The HP Mend would heal here now: its share of max HP, up to full. */
export function mendHeal(exp: Expedition, registry: Registry): number {
  const shop = shopHere(exp);
  if (!shop) return 0;
  const max = expeditionMaxHp(exp, registry);
  return Math.min(Math.floor((max * shop.mend.percent) / 100), max - (exp.hp ?? max));
}

/** Why Mend can't be used here now, or undefined if it can. */
export function cannotMend(exp: Expedition, registry: Registry): string | undefined {
  const shop = shopHere(exp);
  if (!shop) return 'There is no Shop here.';
  if (shop.mend.used) return 'Already used here.';
  if (mendHeal(exp, registry) <= 0) return 'The party is at full HP.';
  if (exp.obols < shop.mend.price) return 'Not enough Obols.';
  return undefined;
}

export function mend(exp: Expedition, registry: Registry): Expedition {
  const reason = cannotMend(exp, registry);
  if (reason) throw new Error(reason);
  const next = structuredClone(exp);
  const shop = next.shops[next.board.at]!;
  next.hp = (exp.hp ?? expeditionMaxHp(exp, registry)) + mendHeal(exp, registry);
  next.obols -= shop.mend.price;
  shop.mend.used = true;
  return next;
}

/** The Shop's card removal price: the stock's own, or the definition's for an old save without one. */
const removePrice = (shop: ShopStock, def: ExpeditionDef): number => shop.remove?.price ?? def.shop.remove.price;

/** The deck entries a Shop may remove: everything in the run deck except Symptoms (starter cards are not in it). */
export function eligibleDeckIndices(exp: Expedition, registry: Registry): number[] {
  return exp.deck.flatMap((c, index) => {
    const card = registry.cards[c.card];
    return card && !isSymptomCard(card) ? [index] : [];
  });
}

/** Why a card can't be removed at this Shop now, or undefined if one can. */
export function cannotRemove(exp: Expedition, def: ExpeditionDef, registry: Registry): string | undefined {
  const shop = shopHere(exp);
  if (!shop) return 'There is no Shop here.';
  if (shop.remove?.used) return 'Already used here.';
  if (eligibleDeckIndices(exp, registry).length === 0) return 'No card to remove.';
  if (exp.obols < removePrice(shop, def)) return 'Not enough Obols.';
  return undefined;
}

/** Removes one deck entry (an eligible index in `exp.deck`) for Obols, once per Shop; no clock tick and the Shop stays open. */
export function removeCard(exp: Expedition, index: number, def: ExpeditionDef, registry: Registry): Expedition {
  const reason = cannotRemove(exp, def, registry);
  if (reason) throw new Error(reason);
  if (!eligibleDeckIndices(exp, registry).includes(index)) throw new Error('No card to remove there.');
  const next = structuredClone(exp);
  const shop = next.shops[next.board.at]!;
  next.deck.splice(index, 1);
  next.obols -= removePrice(shop, def);
  shop.remove = { price: removePrice(shop, def), used: true };
  return next;
}

/** Steps back onto the map from a Shop or Camp, which stays for later. */
export function leaveTile(exp: Expedition): Expedition {
  if (!canMove(exp) || exp.phase !== 'tile') throw new Error('There is nothing here to leave.');
  return { ...structuredClone(exp), phase: 'map' };
}

/** The HP a Camp's Rest would heal now: its share of max HP, up to full. */
export function restHeal(exp: Expedition, def: ExpeditionDef, registry: Registry): number {
  const max = expeditionMaxHp(exp, registry);
  return Math.min(Math.floor((max * def.camp.percent) / 100), max - (exp.hp ?? max));
}

/** Why the party can't Rest here now, or undefined if it can. */
export function cannotRest(exp: Expedition, def: ExpeditionDef, registry: Registry): string | undefined {
  if (exp.phase !== 'tile' || exp.board.tiles[exp.board.at]?.kind !== 'camp') return 'There is no Camp here.';
  if (restHeal(exp, def, registry) <= 0) return 'The party is at full HP.';
  return undefined;
}

/** Rests at the Camp: heals, ticks the clock and uses the Camp up. */
export function rest(exp: Expedition, def: ExpeditionDef, registry: Registry): Expedition {
  const reason = cannotRest(exp, def, registry);
  if (reason) throw new Error(reason);
  const next = structuredClone(exp);
  next.hp = (exp.hp ?? expeditionMaxHp(exp, registry)) + restHeal(exp, def, registry);
  next.board = resolveTile(next.board);
  next.phase = 'map';
  tick(next, def);
  return next;
}

/** The run-scoped Curses in the run's deck, with their deck indices, in deck order. */
export function cursesInDeck(exp: Expedition, registry: Registry): { index: number; card: string }[] {
  return exp.deck.flatMap((c, index) => (registry.cards[c.card]?.curse === 'run' ? [{ index, card: c.card }] : []));
}

/** Why the party can't Purge here now, or undefined if it can. */
export function cannotPurge(exp: Expedition, registry: Registry): string | undefined {
  if (exp.phase !== 'tile' || exp.board.tiles[exp.board.at]?.kind !== 'camp') return 'There is no Camp here.';
  if (cursesInDeck(exp, registry).length === 0) return 'No Curse in the deck.';
  return undefined;
}

/** Purges one run-scoped Curse (the given index into `cursesInDeck`) at the Camp: ticks the clock and uses the Camp up. */
export function purge(exp: Expedition, index: number, def: ExpeditionDef, registry: Registry): Expedition {
  const reason = cannotPurge(exp, registry);
  if (reason) throw new Error(reason);
  const curse = cursesInDeck(exp, registry)[index];
  if (!curse) throw new Error('No Curse to purge there.');
  const next = structuredClone(exp);
  next.deck.splice(curse.index, 1);
  next.board = resolveTile(next.board);
  next.phase = 'map';
  tick(next, def);
  return next;
}

/** Why the party can't keep Vigil here now, or undefined if it can. */
export function cannotVigil(exp: Expedition): string | undefined {
  if (exp.phase !== 'tile' || exp.board.tiles[exp.board.at]?.kind !== 'camp') return 'There is no Camp here.';
  if (exp.gauges.every((g) => g >= GAUGE_MAX)) return 'Every ultimate is full.';
  return undefined;
}

/** Keeps Vigil at the Camp: every member gains ultimate charge, up to full; ticks the clock and uses the Camp up. */
export function vigil(exp: Expedition, def: ExpeditionDef): Expedition {
  const reason = cannotVigil(exp);
  if (reason) throw new Error(reason);
  const next = structuredClone(exp);
  next.gauges = next.gauges.map((g) => Math.min(GAUGE_MAX, g + def.camp.vigilCharge));
  next.board = resolveTile(next.board);
  next.phase = 'map';
  tick(next, def);
  return next;
}

/** Takes the Symptom tile's card into the run's deck, which pays the toll: the tile is free to pass from then on. */
export function takeSymptom(exp: Expedition): Expedition {
  const tile = exp.board.tiles[exp.board.at];
  if (exp.phase !== 'tile' || tile?.kind !== 'symptom' || tile.paid || tile.card === undefined) throw new Error('There is no Symptom to take here.');
  const next = structuredClone(exp);
  next.deck.push({ card: tile.card });
  next.board = resolveTile(next.board);
  next.phase = 'map';
  return next;
}

/** An ownerless card's (Symptom's or Curse's) text with its numbers for the party as it stands (HP costs are a share of HP). */
export function ownerlessCardText(exp: Expedition, card: string, registry: Registry): string {
  const def = registry.cards[card];
  if (!def) return card;
  const party = expeditionPartyHp(exp, registry);
  // The front member plays it, so its stat numbers are hers.
  const front = fieldedCharacter(exp.party[0] ?? '', registry, exp)?.stats;
  const byStats = front ? showStats(front) : formulaText;
  return describeCard(def, registry, (f, kind) => (typeof f === 'object' && 'percent' in f ? String(Math.floor(shareOf(f, party))) : byStats(f, kind)));
}

/** The Event the party is standing on, while it waits for a choice. */
export function eventHere(exp: Expedition, registry: Registry): EventDef | undefined {
  const tile = exp.board.tiles[exp.board.at];
  return exp.phase === 'tile' && tile?.kind === 'event' ? registry.events[tile.content ?? ''] : undefined;
}

/** Relics of a tier an Event could give: in the pool and not owned. */
const relicsOf = (exp: Expedition, tier: RelicTier, def: ExpeditionDef, registry: Registry) =>
  def.relicPool.filter((id) => registry.relics[id]?.tier === tier && !exp.relics.includes(id));

/** The run-scoped Curse the Event tile offers, if it names a valid one. */
const eventCurse = (exp: Expedition, registry: Registry): string | undefined => {
  const curse = exp.board.tiles[exp.board.at]?.curse;
  return curse !== undefined && registry.cards[curse]?.curse === 'run' ? curse : undefined;
};

/** One line per outcome of an Event choice, with its numbers for the party as it stands. */
export function describeChoice(exp: Expedition, choice: EventChoiceDef, registry: Registry): string[] {
  if (choice.outcomes.length === 0) return ['Nothing happens.'];
  const max = expeditionMaxHp(exp, registry);
  const hp = exp.hp ?? max;
  const tile = exp.board.tiles[exp.board.at];
  const card = tile?.card;
  const curse = eventCurse(exp, registry);
  return choice.outcomes.map((o) => {
    switch (o.do) {
      case 'obols':
        return `Gain ${o.amount} Obols.`;
      case 'pay':
        return `Pay ${o.amount} Obols.`;
      case 'relic':
        return `Gain a random ${titleCase(o.tier)} relic.`;
      case 'loseHp':
        return `The party loses ${Math.floor((hp * o.percent) / 100)} HP (${o.percent}% of current).`;
      case 'heal':
        return `Heal ${Math.min(Math.floor((max * o.percent) / 100), max - hp)} HP (${o.percent}% of max).`;
      case 'charge':
        return `Every party member gains ${o.amount} ultimate charge.`;
      case 'symptom':
        return `Take the Symptom ${registry.cards[card ?? '']?.name ?? card}.`;
      case 'curse':
        return curse === undefined ? 'Take a Curse.' : `Take the Curse ${registry.cards[curse]?.name ?? curse}.`;
      case 'tick':
        return `The Bloom clock ticks ${o.count === 1 ? 'once' : `${o.count} times`} more.`;
    }
  });
}

/** Why an Event choice can't be taken now, or undefined if it can. */
export function cannotChoose(exp: Expedition, index: number, def: ExpeditionDef, registry: Registry): string | undefined {
  const choice = eventHere(exp, registry)?.choices[index];
  if (!choice) return 'There is no such choice here.';
  for (const o of choice.outcomes) {
    if (o.do === 'pay' && exp.obols < o.amount) return 'Not enough Obols.';
    if (o.do === 'relic' && relicsOf(exp, o.tier, def, registry).length === 0) return `No ${titleCase(o.tier)} relic is left.`;
    if (o.do === 'symptom' && exp.board.tiles[exp.board.at]?.card === undefined) return 'No Symptom is left.';
    if (o.do === 'curse' && eventCurse(exp, registry) === undefined) return 'No Curse is left.';
  }
  return undefined;
}

/** Takes an Event choice: its outcomes in order, then the Event's own tick. The Event is used up. */
export function chooseEvent(exp: Expedition, index: number, def: ExpeditionDef, registry: Registry): Expedition {
  const reason = cannotChoose(exp, index, def, registry);
  if (reason) throw new Error(reason);
  const choice = eventHere(exp, registry)!.choices[index]!;
  const next = structuredClone(exp);
  const outcome: Outcome = { event: eventHere(exp, registry)!.id, ticks: 1 };
  for (const o of choice.outcomes) applyOutcome(next, o, outcome, def, registry);
  next.board = resolveTile(next.board);
  for (let i = 0; i < outcome.ticks!; i++) tick(next, def);
  next.outcome = outcome;
  next.phase = 'outcome';
  return next;
}

function applyOutcome(exp: Expedition, o: EventOutcome, out: Outcome, def: ExpeditionDef, registry: Registry): void {
  const max = expeditionMaxHp(exp, registry);
  const hp = exp.hp ?? max;
  const add = (key: 'hp' | 'obols' | 'charge' | 'ticks', n: number) => (out[key] = (out[key] ?? 0) + n);
  switch (o.do) {
    case 'obols':
      exp.obols += o.amount;
      add('obols', o.amount);
      break;
    case 'pay':
      exp.obols -= o.amount;
      add('obols', -o.amount);
      break;
    case 'relic': {
      const pool = relicsOf(exp, o.tier, def, registry);
      out.relic = pool[nextInt(exp.rng, 'events', pool.length)]!;
      exp.relics.push(out.relic);
      break;
    }
    case 'loseHp': {
      const lost = Math.floor((hp * o.percent) / 100);
      exp.hp = hp - lost;
      add('hp', -lost);
      break;
    }
    case 'heal': {
      const healed = Math.min(Math.floor((max * o.percent) / 100), max - hp);
      exp.hp = hp + healed;
      add('hp', healed);
      break;
    }
    case 'charge':
      exp.gauges = exp.gauges.map((g) => Math.min(GAUGE_MAX, g + o.amount));
      add('charge', o.amount);
      break;
    case 'symptom':
      out.card = exp.board.tiles[exp.board.at]!.card!;
      exp.deck.push({ card: out.card });
      break;
    case 'curse': {
      const curse = eventCurse(exp, registry);
      if (curse !== undefined) {
        out.card = curse;
        exp.deck.push({ card: curse });
      }
      break;
    }
    case 'tick':
      add('ticks', o.count);
      break;
  }
}

/** The HP a Bloom node's gamble puts at stake: a share of current HP, rounded down. */
export function gambleStake(exp: Expedition, registry: Registry): number {
  return Math.floor(((exp.hp ?? expeditionMaxHp(exp, registry)) * BLOOM_NODES.gamble) / 100);
}

/** Whether the party stands on a Bloom node that waits for its choice. */
export const onBloomNode = (exp: Expedition): boolean => exp.phase === 'tile' && exp.board.tiles[exp.board.at]?.kind === 'bloom';

/**
 * Takes a Bloom node's choice, which uses the node up and doesn't tick the clock: its fight, a
 * 50/50 gamble to heal (up to full) or lose a share of current HP, or its Symptom card.
 */
export function chooseBloom(exp: Expedition, choice: BloomChoice, registry: Registry): Expedition {
  if (!onBloomNode(exp)) throw new Error('There is no Bloom node here.');
  const next = structuredClone(exp);
  if (choice === 'fight') {
    startFight(next);
    return next;
  }
  const max = expeditionMaxHp(exp, registry);
  const hp = exp.hp ?? max;
  if (choice === 'gamble') {
    const stake = gambleStake(exp, registry);
    const change = nextInt(next.rng, 'bloom', 2) === 0 ? -stake : Math.min(stake, max - hp);
    next.hp = hp + change;
    next.outcome = { hp: change };
  } else {
    const card = exp.board.tiles[exp.board.at]!.card!;
    next.deck.push({ card });
    next.outcome = { card };
  }
  next.board = resolveTile(next.board);
  next.phase = 'outcome';
  return next;
}

/** Closes the panel showing what a choice did, and returns to the map. */
export function closeOutcome(exp: Expedition): Expedition {
  if (exp.phase !== 'outcome') throw new Error('There is no outcome to close.');
  const next = structuredClone(exp);
  delete next.outcome;
  next.phase = 'map';
  return next;
}

const titleCase = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

/** One Bloom clock tick, and what the new count does to the board. */
function tick(exp: Expedition, def: ExpeditionDef): void {
  exp.board = bloomTick(exp.board, exp.clock, exp.rng, 'bloom', poolsAt(def.board.bands, exp.depth));
  exp.clock += 1;
}

/** Steps back off an unpaid Symptom to the tile the party came from, if it is still there. */
export function turnBack(exp: Expedition): Expedition | undefined {
  const back = exp.from === undefined ? undefined : exp.board.tiles[exp.from];
  if (exp.phase !== 'tile' || !back || back.kind === 'ruin') return undefined;
  const next = structuredClone(exp);
  next.board.at = exp.from!;
  delete next.from;
  next.phase = 'map';
  return next;
}

/** The M3 test (owner, 19 Oct): one board; an elite's relic pick and Shop stock from the M2 relics. Numbers are placeholders. */
export const M3_EXPEDITION: ExpeditionDef = {
  board: M3_LABYRINTH,
  relicPool: [
    'relic.brass-thimble',
    'relic.seed-packet',
    'relic.cracked-reliquary',
    'relic.vigil-wax',
    'relic.midwifes-shears',
    'relic.choir-bell',
    'relic.blooming-coin',
    'relic.tallow-candle',
    'relic.wandering-thread',
    'relic.knotted-cord',
    'relic.ashen-pin',
    'relic.thorned-crown',
    'relic.beaded-abacus',
    'relic.red-thread',
    'relic.overfilled-vial',
  ],
  offer: 3,
  // Every card reward, offered three at a time (docs/notes/m4-run.md): the starter four's own and the
  // four Domain generic cards first, then the rest of the roster's, by character. `items.test.ts`
  // checks the pool holds every `reward: true` card.
  cards: {
    pool: [
      'maelia.nursing-bud',
      'maelia.pollen-drift',
      'agathe.hymnal-procession',
      'agathe.thurible-swing',
      'anthe.ash-offering',
      'anthe.long-vigil',
      'leonora.ledger-balance',
      'leonora.writ-of-seizure',
      'flesh.grafting-knife',
      'rapture.chalk-circle',
      'spirit.quiet-prayer',
      'unbound.pocket-watch',
      'aranea.measure-the-thread',
      'aranea.cut-the-thread',
      'beatrix.keen-retort',
      'beatrix.closing-argument',
      'faustina.tallow-light',
      'faustina.seven-wicks',
      'hester.pitfall',
      'hester.tangle-line',
      'isadora.petal-ribbon',
      'isadora.ribbon-lash',
      'kibane.fox-lantern',
      'kibane.gauntlet-rake',
      'lian.chisel-mark',
      'lian.falling-slab',
      'marguerite.clean-bandage',
      'marguerite.iodine',
      'naftita.anoint',
      'naftita.laden-table',
      'ottilie.stitch',
      'ottilie.leech-cut',
      'perpetua.anointing-oil',
      'perpetua.rite-of-passage',
      'sabina.penitent-scourge',
      'sabina.sin-eater',
      'virelle.bloodletting',
      'virelle.thorn-spur',
      'yue.incense-stick',
      'yue.moon-ground-salve',
    ],
    offer: 3,
  },
  obols: { fight: 20, elite: 45 },
  // Pulls: M4.3 (owner, 24 Oct). Memories, Ducats and the Boss's material: M5.5 (owner, 29 Oct, placeholders).
  banking: {
    win: 5,
    fruiting: 2,
    perElite: 1,
    elitesMax: 3,
    items: {
      fight: { 'memory.faint': 1, money: 50 },
      elite: { 'memory.clear': 1, money: 150 },
      boss: { 'memory.vivid': 1, money: 500 },
    },
    materials: ['material.flesh', 'material.rapture', 'material.spirit', 'material.unbound'],
  },
  shop: {
    prices: { common: 50, uncommon: 80, rare: 120, cursed: 30 },
    mend: { price: 40, percent: 25 },
    remove: { price: 45 },
  },
  camp: { percent: 30, vigilCharge: 25 },
};

import type { EventType } from './events.ts';
import type { Formula } from './formula.ts';
import type { Operation } from './operation.ts';

// Content definition shapes the engine reads. Content builds and validates these;
// the engine receives them through the registry argument and never imports content.

/** One operation call as JSON data, e.g. `{ op: 'damage', amount: ... }`. */
export interface OpCall {
  op: string;
  [arg: string]: unknown;
}

export interface TriggerFilter {
  /** Relation of the event's source to the trigger's holder. `party`: any party member, or the party. */
  source?: 'self' | 'other' | 'party';
  /** `party`: the shared party pool was the target (the party took the damage, gained the Shield). */
  target?: 'self' | 'party';
  resource?: string;
  /** For status events: only this status. */
  status?: string;
  /** Raised by a card or ultimate itself, not by another trigger. */
  direct?: true;
  /** Raised while a card was resolving (a volley a card triggered), not by an ultimate or a trigger. */
  fromCard?: true;
  /** For `cardPlayed`: only cards in these personal slots. */
  slots?: CardSlot[];
  /** For `cardPlayed`: not cards in these personal slots (a card with no slot passes). */
  notSlots?: CardSlot[];
  /** For `cardPlayed`: only cards with this keyword. */
  keyword?: Keyword;
  /** For `combatEnd`: only this outcome. A won fight's triggers resolve before the fight ends, and start no chains. */
  outcome?: 'victory';
  /** Not events that came about this way (`volley`: not a volley's hits). */
  notVia?: string;
}

export interface TriggerDef {
  on: EventType;
  filter?: TriggerFilter;
  /** `turn`: fires at most once per turn. */
  once?: 'turn';
  /** For `cardPlayed`: resolves before the card's own effects (an Embryo its consumes can spend), not after. */
  early?: true;
  do: OpCall[];
}

/**
 * A number change applied by the pipeline in docs/ARCHITECTURE.md ("Modifiers and formulas").
 * `flat` adds on the source side; `outgoingMul` multiplies on the source side; `incomingMul`
 * multiplies on the target side (damage only).
 */
export interface ModifierDef {
  /**
   * `volleys`: extra passes for every volley (flat only), each choosing its targets afresh.
   * `stacks`: the stacks a status is applied with. `stackLoss`: the stacks a status's own
   * triggers take off its bearer (Bleed's tick). `heal`: the party's heals. `overheal`: the share
   * of a party heal past max HP that becomes Shield (flat only).
   */
  value: 'damage' | 'shield' | 'volleys' | 'stacks' | 'stackLoss' | 'critRate' | 'heal' | 'overheal';
  step: 'flat' | 'outgoingMul' | 'incomingMul';
  amount: Formula;
  /** For `stacks` and `stackLoss`: only this status. */
  status?: string;
  /**
   * A party member's modifier that acts on another side instead of her own: `enemies`, every enemy's
   * (Bleed on enemies keeping its stacks); `party`, every party member's and the party's own (a weapon
   * that makes all Tentacles hit harder).
   */
  on?: 'enemies' | 'party';
  /** Only while one of the source's cards is resolving (not a trigger or an ultimate). */
  fromCard?: true;
  /** Only while a card with this keyword is resolving. */
  keyword?: Keyword;
  /** Only while a card of this personal slot is resolving. */
  slot?: CardSlot;
  /** Only for a volley's hits (Tentacles). */
  volley?: true;
  /** Only inside an ifConsume branch that spent this resource (damage that consumes Essence). */
  consumes?: string;
  /** Only against a target holding one of these statuses. */
  targetHas?: string[];
}

/** Anything that can hold triggers and modifiers. */
export interface Hooks {
  triggers?: TriggerDef[];
  modifiers?: ModifierDef[];
}

/** `chosenAlly`: a party member the player aims at. */
export type CardTarget = 'none' | 'self' | 'party' | 'chosenEnemy' | 'chosenAlly' | 'allEnemies';
export type CardSlot = 'strike' | 'defense' | 'transcend' | 'flavourA' | 'flavourB';
/** Retain: stays in hand at cleanup. Ritual: a Spirit card that Retains. Exhaust: goes to the Graveyard when played. */
/** `fleeting`: goes to the Graveyard when played and when it leaves the hand at end of turn. */
export type Keyword = 'retain' | 'ritual' | 'exhaust' | 'fleeting';

export interface CardDef {
  id: string;
  name: string;
  /**
   * Character ID. Absent for a Domain's generic card, which goes to a member when gained, and for
   * the party's own cards (Symptoms and Curses), which the front member plays.
   */
  owner?: string;
  /** A Domain's generic card: any member of that Domain may own it. */
  domain?: string;
  /** Gained as a run's card reward, not dealt from the start. */
  reward?: boolean;
  /** Personal card slot; generated cards have none. */
  slot?: CardSlot;
  /** Made during combat (createCard, or inflictCurse for a combat-scoped Curse), not dealt into the deck. */
  generated?: boolean;
  /**
   * A Curse (owner, 24 Dec): a purely harmful party card. `run`: lives in the run deck, granted
   * by Events; `combat`: generated in a fight by `inflictCurse` and gone when it ends.
   */
  curse?: 'run' | 'combat';
  cost: number;
  target: CardTarget;
  keywords?: Keyword[];
  /**
   * Authored rules text. `{path}` slots point at formulas inside this card, e.g.
   * `{effects.0.amount}`, and show live numbers. Without it, text is generated from the effects.
   */
  text?: string;
  /** Ultimate charge for the owner, once per play (a repeated card does not charge again). */
  charge?: number;
  effects: OpCall[];
  /** What it does when it is discarded from the hand unplayed: at end of turn, or by a card's discard. */
  discarded?: OpCall[];
  /** A dupe level's version of one of its owner's five cards, dealt in that card's place (`DupeDef.cards`). */
  variantOf?: string;
}

/**
 * A passive: always combat- or run-scoped. Its text slots point inside it, e.g.
 * `{triggers.0.do.0.amount}`. Content requires the name, scope and text; engine fixtures may omit them.
 */
export interface PassiveDef extends Hooks {
  name?: string;
  scope?: 'combat' | 'run';
  text?: string;
}

/**
 * Fired at a full gauge by a deliberate confirm; costs no Mana. Its text slots point inside it.
 * Once its owner Transcends, `transcended` replaces it for the rest of the combat.
 */
export interface UltimateDef {
  name: string;
  text: string;
  /** `chosenEnemy`: the player aims it at an enemy, as with a card; its `chosen` damage and `targetStacks` read that enemy. */
  target?: 'chosenEnemy';
  effects: OpCall[];
  transcended?: { text: string; effects: OpCall[] };
}

/** How a character's stats grow (docs/notes/m6-scaling.md, 4.5): fixed per character. */
export type Role = 'attacker' | 'sentinel' | 'support' | 'hybrid';

/** HP, Attack and Defense as written; crit rate and crit damage (percent) only once growth or a dupe sets them. */
export interface Stats {
  hp: number;
  attack: number;
  defense: number;
  critRate?: number;
  critDamage?: number;
}

/** A weapon's main stat: a share of the wielder's HP, Attack or Defense in percent, or crit points added. */
export type WeaponStat = 'hp' | 'attack' | 'defense' | 'critRate' | 'critDamage';

/** A weapon at one reinforcement step: its effect's hooks, held by the wielder, and its rules text. */
export interface WeaponStep extends Hooks {
  text: string;
}

/**
 * A weapon (docs/notes/weapons.md): one per character, any character may wield any. The main stat
 * always applies; the effect is written on a mechanic, so it does nothing for a wielder who never
 * uses it. `steps` are the effect at +0 to +5. A signature names the character it was made for,
 * which only the screens read.
 */
export interface WeaponDef {
  id: string;
  name: string;
  rarity: 'ssr' | 'sr' | 'r';
  domain?: string;
  signature?: string;
  main: { stat: WeaponStat; amount: number };
  steps: WeaponStep[];
}

export interface CharacterDef {
  id: string;
  name: string;
  /** Her epithet, shown with her name outside combat ("Maelia, Midwife of the Bloom"). */
  title?: string;
  domain: string;
  /** How her stats grow; content always sets it, and engine fixtures without one grow as Hybrids. */
  role?: Role;
  stats: Stats;
  cards: string[];
  passive?: PassiveDef;
  ultimate?: UltimateDef;
  /** Dupe levels P1 to P5, in order (DESIGN.md, "Character dupes"). */
  dupes?: DupeDef[];
}

/**
 * One dupe level. What it sets replaces the character's own from that level up, so a later level
 * that changes the passive again restates the earlier change. `cards` swaps a personal card for its
 * variant (base card ID to variant card ID).
 */
export interface DupeDef {
  /** What the level does, in a line for the character page. */
  text: string;
  stats?: CharacterDef['stats'];
  passive?: PassiveDef;
  cards?: Record<string, string>;
  ultimate?: UltimateDef;
}

/** One thing an enemy can do on its turn, shown in advance with its exact numbers. */
export interface IntentDef {
  id: string;
  name: string;
  effects: OpCall[];
}

export interface EnemyDef extends Hooks {
  id: string;
  name: string;
  /** Shown in the combat inspection window. Content requires it; engine fixtures may omit it. */
  description?: string;
  /** HP of its first bar. */
  hp: number;
  /** Used in order, then from the start again. An enemy without intents does nothing. */
  intents?: IntentDef[];
  /**
   * Later HP bars, in order (a Boss; DESIGN.md "Bosses"). When a bar empties, the next comes up
   * full, the rest of the hit is lost, and the enemy takes no damage until its Rouse has acted.
   */
  phases?: PhaseDef[];
  /** `resistsControl`: elites and bosses turn Stun and Delay into Falter. */
  traits?: 'resistsControl'[];
  /** How large it stands on the field (presentation only). */
  size?: 'small' | 'normal' | 'large' | 'huge';
}

/** One later HP bar of an enemy: its HP, the Rouse that begins it, and the intents it cycles through after. */
export interface PhaseDef {
  name: string;
  hp: number;
  rouse: IntentDef;
  intents: IntentDef[];
}

/** A fight: which enemies, in slot order, with optional HP overrides and starting statuses for this encounter. */
export interface EncounterDef {
  id: string;
  tier: 'normal' | 'elite' | 'boss';
  enemies: EnemyEntry[];
  /** An encounter fought instead when the fight starts at Fruiting. The run reads it; the engine never does. */
  fruiting?: string;
}

/** `status`: it starts with one stack of this status (Delay: it acts a step behind). */
/** `slot`: where it stands at the start, if not by its order (a summoner at the back, its summons arriving in front). */
export type EnemyEntry = string | { enemy: string; hp?: number; status?: string; slot?: number };

/**
 * A hand-authored piece of the Labyrinth (DESIGN.md "Motifs"), drawn as rows of hex cells; the
 * legend is in src/game/motif.ts. Start motifs hold the entrance, route motifs chain toward the
 * Boss, the end motif holds the Boss, and side motifs hang off a route motif's socket.
 */
export interface MotifDef {
  id: string;
  place: 'start' | 'route' | 'end' | 'side';
  rows: string[];
}

/**
 * A Labyrinth Event (docs/notes/m3-labyrinth.md): a short scene and its choices. Choosing is
 * mandatory once the party stands on it, and every choice ticks the Bloom clock. The run applies
 * the outcomes (src/game/expedition.ts); the engine never reads them.
 */
export interface EventDef {
  id: string;
  name: string;
  /** The scene, shown above the choices. */
  text: string;
  choices: EventChoiceDef[];
}

export interface EventChoiceDef {
  /** What the party does, e.g. "Take the Obols". */
  label: string;
  /** In order. None: nothing happens. */
  outcomes: EventOutcome[];
}

export type EventOutcome =
  | { do: 'obols'; amount: number }
  /** A price: the choice can't be taken without the Obols. */
  | { do: 'pay'; amount: number }
  /** A random relic of the tier the party doesn't own. The choice can't be taken if none is left. */
  | { do: 'relic'; tier: NonNullable<RelicDef['tier']> }
  /** A percentage of current HP, rounded down. */
  | { do: 'loseHp'; percent: number }
  /** A percentage of max HP, rounded down, up to full. */
  | { do: 'heal'; percent: number }
  /** Ultimate charge for every party member. */
  | { do: 'charge'; amount: number }
  /** The Symptom card the Event shows joins the run's deck. */
  | { do: 'symptom' }
  /** The run-scoped Curse the Event shows joins the run's deck. */
  | { do: 'curse' }
  /** Extra Bloom clock ticks, on top of the Event's own. */
  | { do: 'tick'; count: number };

/**
 * A gacha banner (docs/DESIGN.md, "Gacha"): the character banner and the weapon banner. The
 * profile's gacha pulls on it (src/game/gacha.ts); the engine never reads it.
 */
export interface BannerDef {
  id: string;
  name: string;
  /** What its SSRs are: characters, or signature weapons. */
  kind: 'character' | 'weapon';
  /** Banners in one family share a pity counter; the character and weapon banners track separately. */
  pity: string;
  /** The SSRs. The player's Focus is one of them; the others are what a lost 50/50 gives, each as likely. The pool only grows. */
  pool: string[];
  /** An SR is one of these weapons, each as likely (docs/notes/weapons.md). */
  sr: string[];
  /** An R is one of `weapons` with `chance`, each as likely, and otherwise `items` (Memories and Ducats). */
  r: { weapons: string[]; chance: number; items: Record<string, number> };
}

export interface StatusDef extends Hooks {
  id: string;
  stacking: 'add' | 'refresh' | 'highest';
  /** The most stacks it can reach; stacks past it are lost. */
  max?: number;
  /** Control: the bearer skips its next action, then this status is removed. `advance` loses that intent (Stun); `hold` keeps it shown for next turn (Delay). */
  skipsAction?: 'advance' | 'hold';
  /** On a bearer that resists control, this status is applied instead (Stun and Delay become Falter). */
  resistedAs?: string;
  /** Removed right after the bearer's next action (Falter); one its own action applied lasts until the action after (Cocoon). */
  endsAfterAction?: boolean;
  /** Its bearer takes no damage. Statuses still land, and damage over time still ticks (Cocoon). */
  wardsDamage?: true;
  /**
   * An enemy whose stacks reach its current HP is executed at once (Final Verdict): checked after
   * every operation, never while it rouses. It deals no damage; a Boss loses only its current bar.
   */
  executes?: true;
  /**
   * Stacks are turns, counted on the turns where the status matters: the bearer's own (Weak) or
   * the other side's (Vulnerable). One comes off at the end of each such turn, except the turn
   * the stacks landed in.
   */
  lasts?: 'ownTurns' | 'opposingTurns';
  /** Gone when the party's turn ends, after its end-of-turn effects and damage over time ("this turn"). */
  endsWithTurn?: true;
  /**
   * The resource holding the most the party can have this combat (Threads' cap, 3 or 5). While it is
   * above 0 the HUD always shows the status as "stacks / cap", even when empty.
   */
  cap?: string;
  /** For stacks that seek the enemy with the lowest HP (a Pursuit's): the mark on that enemy's plate, its name and rule. */
  seeks?: { name: string; help: string };
  /** A HUD icon key, and the badge tooltip's plain-language rule. */
  icon?: string;
  help?: string;
}

/** Content requires the name, tier and text; engine fixtures may omit them. */
export interface RelicDef extends Hooks {
  id: string;
  name?: string;
  tier?: 'common' | 'uncommon' | 'rare' | 'cursed';
  /** Plain rules text for its tooltip. */
  text?: string;
}

export interface ResourceDef {
  id: string;
  /** Display name, e.g. "damage per hit". */
  name: string;
  /** Value at combat start, worked out once from fielded stats; 0 if absent. */
  start?: Formula;
  /**
   * A stored damage amount (Rapture's potency), not a count: kept exact as it is gained, shown and
   * dealt rounded down (docs/notes/m6-scaling.md, 4.11). A count is always whole.
   */
  amount?: true;
}

/**
 * A Domain's pooled resources and automatic hooks. Its hooks are active while any party member
 * belongs to it, and resolve after everyone else's triggers on the same event.
 */
export interface DomainDef {
  id: string;
  name: string;
  resources: ResourceDef[];
  /** Slots into any team: its generic cards are offered to every party and may go to any member. */
  anyTeam?: boolean;
  /** The profile item its characters ascend with (an ascension material). */
  material?: string;
  triggers?: TriggerDef[];
  /**
   * The HUD badge: a count, and optionally damage for each one (shown as count × each = total).
   * `icon` names a HUD icon; `help` is the tooltip's plain-language rule.
   */
  counter?: { label: string; icon?: string; help?: string; count: Formula; each?: Formula };
}

export interface Registry {
  cards: Readonly<Record<string, CardDef>>;
  characters: Readonly<Record<string, CharacterDef>>;
  enemies: Readonly<Record<string, EnemyDef>>;
  statuses: Readonly<Record<string, StatusDef>>;
  relics: Readonly<Record<string, RelicDef>>;
  domains: Readonly<Record<string, DomainDef>>;
  encounters: Readonly<Record<string, EncounterDef>>;
  motifs: Readonly<Record<string, MotifDef>>;
  events: Readonly<Record<string, EventDef>>;
  weapons: Readonly<Record<string, WeaponDef>>;
  /** Bounded escape hatch: kit-specific operations, listed so their number stays visible. */
  customOps?: Readonly<Record<string, Operation>>;
}

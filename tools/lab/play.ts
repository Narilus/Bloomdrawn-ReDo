import {
  apply,
  cardCost,
  characterOf,
  choicesOf,
  GAUGE_MAX,
  previewIntent,
  previewUltimate,
  previewPartyTicks,
  hasKeyword,
  previewCard,
  startCombat,
  validate,
  PARTY,
  type CombatState,
  type Command,
  type EnemyEntry,
  type EngineEvent,
  type Preview,
  type Registry,
  type Wielded,
} from '../../src/engine/index.ts';

// The lab's simple player and its seeded fights against practice dummies, shared by the damage
// curves (curves.ts) and the depth model (depth.ts). A measuring tool, not a test.

export const DUMMY = 'enemy.practice-dummy';

export interface Setup {
  name: string;
  party: string[];
  /** Play a Ritual only once it costs this or less. */
  holdRitualsAt?: number;
  ultimates: boolean;
  /**
   * Play a card that gives Shield first whenever the enemies' shown damage this turn is more than the
   * party's Shield: the measuring player puts survival first (owner, 5 Dec). On unless false.
   */
  blocks?: boolean;
  /** Never play a card while it would consume this resource (Faustina's Tentacles kept, 20 Dec). */
  spare?: string;
  /**
   * The sequence-aware player (Aranea's kit note, 22 Dec): after blocking first, it tries each play and
   * ultimate it could make, follows each with the simple player to the end of the turn, and makes the one
   * that leaves the enemies furthest down (bars broken, then HP, executing stacks and Shield) and the party
   * furthest up (HP and Shield, counted the same as the enemies'). Ties go to the simple player.
   */
  lookahead?: boolean;
}

export interface FightOptions {
  turns: number;
  /** How many dummies stand in the fight: cards that hit every enemy are worth more against several. */
  enemies: number;
  /** Every member's level; 1 if absent. */
  level?: number;
  /** Every member's ascensions; none if absent. */
  ascensions?: number;
  /** Every member's dupe level (those with dupes), or each member's in party order; P0 if absent. */
  dupes?: number | number[];
  /** Each member's weapon, in party order; none if absent. */
  weapons?: (Wielded | null)[];
}

export interface Fight {
  /** Damage on each turn, the player's turn and its end together. */
  perTurn: number[];
  /** Of which from ultimates. */
  ultimate: number[];
  cards: number;
  /** Resources at the start of turn 6. */
  turn6: Record<string, number>;
  /** Shield the party gained in all. */
  shield: number;
}

const flatten = (previews: Preview[]): Preview[] => previews.flatMap((p) => [p, ...(p.resolves === false ? [] : flatten(p.branch ?? []))]);
/** Whether a play would consume the resource the player spares. */
const spends = (preview: Preview[], spare: string | undefined) =>
  spare !== undefined && flatten(preview).some((p) => p.op === 'ifConsume' && p.resource === spare && p.resolves && (p.amount ?? 0) > 0);
const previewDamage = (previews: Preview[]) =>
  flatten(previews).filter((p) => p.op === 'damage' || p.op === 'volley' || p.op === 'loseHp').reduce((n, p) => n + (p.amount ?? 0), 0);
const enemyDamage = (events: EngineEvent[], state: CombatState) =>
  events.filter((e) => e.type === 'damageDealt' && state.enemies.some((x) => x.id === e.target)).reduce((n, e) => n + (e.amount ?? 0), 0);

/**
 * Whether a play only heals (no damage, Shield, resource or volley), and the party isn't missing at
 * least what it would heal at full strength: the simple player keeps such a heal for when it counts
 * (survival kits, 9 Dec), rather than spending it at full HP.
 */
function wastedHeal(state: CombatState, preview: (s: CombatState) => Preview[] | undefined): boolean {
  const shown = flatten(preview(state) ?? []);
  if (!shown.some((p) => p.op === 'heal') || shown.some((p) => ['damage', 'volley', 'loseHp', 'gainShield', 'gainResource'].includes(p.op))) return false;
  const hurt = structuredClone(state);
  hurt.party.hp = 1;
  const full = flatten(preview(hurt) ?? []).filter((p) => p.op === 'heal').reduce((n, p) => n + (p.amount ?? 0), 0);
  return state.party.maxHp - state.party.hp < full;
}

/**
 * The simple player's pick for a play or ultimate that asks for one: the card that costs the most
 * (a copy is worth most there). Undefined if it asks for a pick and there is none; the command as it
 * was if it asks for none.
 */
function withPick<C extends Exclude<Command, { type: 'endTurn' }>>(state: CombatState, command: C, registry: Registry): C | undefined {
  const choices = choicesOf(state, command, registry);
  if (choices === undefined) return command;
  const piles = [...state.piles.hand, ...state.piles.draw];
  const cost = (uid: string) => {
    const card = piles.find((c) => c.uid === uid);
    return card ? cardCost(state, card, registry) : 0;
  };
  const best = [...choices].sort((a, b) => cost(b) - cost(a))[0];
  return best === undefined ? undefined : { ...command, choice: best };
}

/** The party member a card aimed at an ally goes to: the lowest gauge that isn't full, or the first member. */
const allyTarget = (state: CombatState) =>
  [...state.members].filter((m) => m.gauge < GAUGE_MAX).sort((a, b) => a.gauge - b.gauge)[0]?.id ?? state.members[0]!.id;

/** The simple player: a ready ultimate, a Shield card while shown damage is unblocked, the Transcend, cards that deal no damage, damage cards by damage shown, Defense last. A play that only heals waits until the party is missing what it heals. */
export function choose(state: CombatState, registry: Registry, setup: Setup): Command | undefined {
  const target = state.enemies.find((e) => e.hp > 0)?.id;
  // The sequence-aware player weighs ultimates with its other plays, after blocking.
  if (setup.ultimates && !setup.lookahead) {
    for (const m of state.members) {
      // An ultimate aimed at an enemy goes where cards go: the first living one.
      const aimed = target && characterOf(m, registry)?.ultimate?.target === 'chosenEnemy' ? { target } : {};
      const fire = withPick<Extract<Command, { type: 'fireUltimate' }>>(state, { type: 'fireUltimate', member: m.id, ...aimed }, registry);
      if (fire && validate(state, fire, registry) === undefined && !wastedHeal(state, (s) => previewUltimate(s, m.id, registry, fire.choice, fire.target))) return fire;
    }
  }
  if (setup.blocks !== false) {
    const shown = flatten([...state.enemies.flatMap((e) => previewIntent(state, e.id, registry)), ...previewPartyTicks(state, registry)]);
    const incoming = shown.filter((p) => (p.op === 'damage' || p.op === 'loseHp') && p.target === PARTY).reduce((n, p) => n + (p.amount ?? 0), 0);
    if (incoming > state.party.shield) {
      for (const card of state.piles.hand) {
        const aimed = registry.cards[card.card]?.target === 'chosenAlly' ? { target: allyTarget(state) } : {};
        const command = withPick(state, { type: 'playCard', card: card.uid, ...aimed }, registry);
        const preview = command && validate(state, command, registry) === undefined ? previewCard(state, command, registry) : undefined;
        if (preview && !spends(preview, setup.spare) && flatten(preview).some((p) => p.op === 'gainShield')) return command;
      }
    }
  }
  return setup.lookahead ? lookahead(state, registry, setup) : simplePlay(state, registry, setup);
}

/**
 * How far down the enemies are: bars broken count above any HP, and stacks of a status that executes
 * (Final Verdict) count as HP already taken, up to what the enemy has left.
 */
const enemyProgress = (state: CombatState, registry: Registry) =>
  state.enemies.reduce((n, e) => {
    const hp = Math.max(0, e.hp);
    const doomed = e.statuses.filter((x) => registry.statuses[x.status]?.executes).reduce((m, x) => m + x.stacks - (x.pending ?? 0), 0);
    return n + (e.phase ?? 0) * 1e6 - hp + Math.min(hp, doomed) - e.shield;
  }, 0);

/** The rest of a turn played by the simple player, without ending it. */
function rollout(state: CombatState, registry: Registry, plain: Setup): CombatState {
  for (let i = 0; i < 40 && state.phase === 'player'; i++) {
    const command = choose(state, registry, plain);
    if (!command) break;
    const result = apply(state, command, registry);
    if (!result.ok) break;
    state = result.state;
  }
  return state;
}

function lookahead(state: CombatState, registry: Registry, setup: Setup): Command | undefined {
  const plain = { ...setup, lookahead: false };
  const simple = choose(state, registry, plain);
  const target = state.enemies.find((e) => e.hp > 0)?.id;
  const options: Command[] = [];
  if (setup.ultimates) {
    for (const m of state.members) {
      const aimed = target && characterOf(m, registry)?.ultimate?.target === 'chosenEnemy' ? { target } : {};
      const fire = withPick<Extract<Command, { type: 'fireUltimate' }>>(state, { type: 'fireUltimate', member: m.id, ...aimed }, registry);
      if (fire && validate(state, fire, registry) === undefined) options.push(fire);
    }
  }
  for (const card of state.piles.hand) {
    const def = registry.cards[card.card];
    if (!def) continue;
    const aimed = def.target === 'chosenEnemy' && target ? { target } : def.target === 'chosenAlly' ? { target: allyTarget(state) } : {};
    const command = withPick(state, { type: 'playCard', card: card.uid, ...aimed }, registry);
    if (!command || validate(state, command, registry) !== undefined) continue;
    const preview = previewCard(state, command, registry);
    if (!preview || spends(preview, setup.spare) || wastedHeal(state, (s) => previewCard(s, command, registry))) continue;
    options.push(command);
  }
  const score = (command: Command) => {
    const result = apply(state, command, registry);
    if (!result.ok) return -Infinity;
    const end = rollout(result.state, registry, plain);
    // The party's HP and Shield count as much as the enemies', so heals and blocks keep their worth.
    return enemyProgress(end, registry) + end.party.hp + end.party.shield;
  };
  let best = simple ? { command: simple, score: score(simple) } : undefined;
  for (const command of options) {
    const value = score(command);
    if (!best || value > best.score) best = { command, score: value };
  }
  return best?.command;
}

/** The simple player's choice once it has no ultimate to fire and nothing to block: the Transcend, cards that deal no damage, damage cards by damage shown, Defense last. */
function simplePlay(state: CombatState, registry: Registry, setup: Setup): Command | undefined {
  const target = state.enemies.find((e) => e.hp > 0)?.id;
  let best: { command: Command; score: number } | undefined;
  for (const card of state.piles.hand) {
    const def = registry.cards[card.card];
    if (!def) continue;
    if (setup.holdRitualsAt !== undefined && hasKeyword(def.keywords, 'ritual') && cardCost(state, card, registry) > setup.holdRitualsAt) continue;
    const aimed = def.target === 'chosenEnemy' && target ? { target } : def.target === 'chosenAlly' ? { target: allyTarget(state) } : {};
    const command = withPick(state, { type: 'playCard', card: card.uid, ...aimed }, registry);
    if (!command) continue;
    const preview = previewCard(state, command, registry);
    if (!preview || spends(preview, setup.spare) || wastedHeal(state, (s) => previewCard(s, command, registry))) continue;
    const damage = previewDamage(preview);
    const score = def.slot === 'transcend' ? 1e6 : def.slot === 'defense' ? -1 : damage === 0 ? 1e5 : damage;
    if (!best || score > best.score) best = { command, score };
  }
  return best?.command;
}

export function fight(seed: number, setup: Setup, registry: Registry, options: FightOptions): Fight {
  const { turns, enemies, level = 1, ascensions = 0, dupes = 0, weapons } = options;
  const party = setup.party;
  const dupeLevels = Array.isArray(dupes) ? dupes : party.map((id) => (registry.characters[id]?.dupes?.length ? dupes : 0));
  const start = startCombat(
    { seed, party, enemies: Array<string>(enemies).fill(DUMMY), levels: party.map(() => level), ascensions: party.map(() => ascensions), dupes: dupeLevels, ...(weapons && { weapons }) },
    registry,
  );
  let state = start.state;
  const perTurn = Array<number>(turns).fill(0);
  const ultimate = Array<number>(turns).fill(0);
  let cards = 0;
  const shieldOf = (events: EngineEvent[]) => events.filter((e) => e.type === 'shieldGained' && e.target === PARTY).reduce((n, e) => n + (e.amount ?? 0), 0);
  // Shield from the first turn's start (a passive that shields on turn 1) counts too.
  let shield = shieldOf(start.events);
  let turn6: Record<string, number> = {};
  while (state.turn <= turns && state.phase === 'player') {
    const turn = state.turn;
    if (turn === 6 && Object.keys(turn6).length === 0) turn6 = { ...state.resources };
    const command = choose(state, registry, setup) ?? ({ type: 'endTurn' } as const);
    const result = apply(state, command, registry);
    if (!result.ok) throw new Error(`${setup.name}, seed ${seed}: ${result.reason}`);
    const dealt = enemyDamage(result.events, result.state);
    perTurn[turn - 1]! += dealt;
    if (command.type === 'fireUltimate') ultimate[turn - 1]! += dealt;
    if (command.type === 'playCard') cards += 1;
    shield += shieldOf(result.events);
    state = result.state;
  }
  return { perTurn, ultimate, cards, turn6, shield };
}

export const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);

export interface EncounterResult {
  /** The turn the last enemy fell; the turn the party fell, or `maxTurns`, if it never did. */
  turns: number;
  won: boolean;
  /** Damage the enemies dealt the party each turn, before Shield, statuses' ticks included. */
  incoming: number[];
  /** The biggest turn's incoming damage, as a share of the party's max HP. */
  worst: number;
  /** Party HP lost over the fight, after Shield and net of heals, as a share of its max HP; 1 if it fell. */
  lost: number;
  /** HP the party healed over the fight, as a share of its max HP. */
  healed: number;
}

export interface EncounterOptions {
  level: number;
  ascensions: number;
  dupes: number;
  enemyLevel: number;
  maxTurns: number;
  /** Each member's weapon, in party order; none if absent. */
  weapons?: (Wielded | null)[];
}

/**
 * A real encounter from full HP with empty gauges, as a Trial is fought, played by the simple player
 * until it is won, lost or `maxTurns` pass. A registry whose characters can't die measures threat however
 * long the fight runs; the game's own measures what the party actually loses.
 */
export function encounterFight(seed: number, setup: Setup, registry: Registry, enemies: EnemyEntry[], options: EncounterOptions): EncounterResult {
  const party = setup.party;
  const dupeLevels = party.map((id) => (registry.characters[id]?.dupes?.length ? options.dupes : 0));
  let state = startCombat(
    {
      seed,
      party,
      enemies,
      levels: party.map(() => options.level),
      ascensions: party.map(() => options.ascensions),
      dupes: dupeLevels,
      ...(options.weapons && { weapons: options.weapons }),
      ...(options.enemyLevel > 1 && { enemyLevel: options.enemyLevel }),
    },
    registry,
  ).state;
  const maxHp = state.party.maxHp;
  const incoming: number[] = [];
  let healed = 0;
  while (state.phase === 'player' && state.turn <= options.maxTurns) {
    const turn = state.turn;
    const command = choose(state, registry, setup) ?? ({ type: 'endTurn' } as const);
    const result = apply(state, command, registry);
    if (!result.ok) throw new Error(`${setup.name}, seed ${seed}: ${result.reason}`);
    const taken = result.events.filter((e) => e.type === 'damageDealt' && e.target === PARTY).reduce((n, e) => n + (e.amount ?? 0), 0);
    incoming[turn - 1] = (incoming[turn - 1] ?? 0) + taken;
    healed += result.events.filter((e) => e.type === 'healed' && e.target === PARTY).reduce((n, e) => n + (e.amount ?? 0), 0);
    state = result.state;
  }
  const won = state.outcome === 'victory';
  const fell = state.outcome === 'defeat';
  return {
    turns: won || fell ? state.turn : options.maxTurns,
    won,
    incoming,
    worst: Math.max(0, ...incoming.map((n) => n ?? 0)) / maxHp,
    lost: fell ? 1 : Math.max(0, maxHp - state.party.hp) / maxHp,
    healed: healed / maxHp,
  };
}

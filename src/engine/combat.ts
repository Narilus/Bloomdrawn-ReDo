import type { CardDef, EnemyEntry, OpCall, Registry } from './defs.ts';
import { characterOf } from './dupes.ts';
import type { EngineEvent } from './events.ts';
import { cardKeywords, evaluate, fallen, hasKeyword } from './formula.ts';
import type { OpContext } from './operation.ts';
import { drawCards } from './piles.ts';
import { getOp } from './ops/index.ts';
import { carryOutExecutions, createResolution, drain, emit, enqueue, isOver, queueDiscarded, ROOT, type Resolution } from './resolve.ts';
import { allIntents, enemyMaxHp, intentOf, intentsOf } from './phases.ts';
import { addStacks, landingStatus, takeStacks } from './statuses.ts';
import { createStreams, shuffleInPlace } from './rng.ts';
import {
  BASE_MANA,
  COMBAT_STREAMS,
  ENEMY_SLOTS_MAX,
  GAUGE_MAX,
  HAND_DRAW,
  isAlive,
  PARTY,
  vitalsOf,
  type CardInstance,
  type Enemy,
  type CombatState,
  type EntityId,
  type Member,
  type Vitals,
  type Wielded,
} from './state.ts';

/** `choice`: the card picked for a card or ultimate that asks for one (`choicesOf`). */
export type Command =
  | { type: 'playCard'; card: EntityId; target?: EntityId; choice?: EntityId }
  /** `target`: the enemy an ultimate that aims at one hits (`UltimateDef.target`). */
  | { type: 'fireUltimate'; member: EntityId; target?: EntityId; choice?: EntityId }
  | { type: 'endTurn' };

export type ApplyResult =
  /** `vitals[i]` is HP and Shield right after `events[i]`. */
  | { ok: true; state: CombatState; events: EngineEvent[]; vitals: Vitals[] }
  | { ok: false; reason: string; state: CombatState };

/** A card the run has gained. `owner` is the character who plays it; without one, the front member does (Symptoms and Curses). */
export interface RunCard {
  card: string;
  owner?: string;
}

export interface CombatSetup {
  seed: number;
  /** Character IDs in slot order; slot 0 is the front. */
  party: string[];
  /** Enemy IDs in slot order, each optionally with an HP override, a starting status or its own slot. */
  enemies: EnemyEntry[];
  /** Relic IDs in acquisition order. */
  relics?: string[];
  /** Current party HP carried in from the run; defaults to full. */
  partyHp?: number;
  /** Ultimate gauges carried in from the run, in slot order; default 0. */
  gauges?: number[];
  /** Dupe levels from the profile, in slot order; default 0 (P0). */
  dupes?: number[];
  /** Levels from the profile, in slot order; default 1. */
  levels?: number[];
  /** Ascensions made, from the profile, in slot order; default 0. */
  ascensions?: number[];
  /** Weapons wielded, from the profile, in slot order; null or absent for none. */
  weapons?: (Wielded | null)[];
  /** Percent added to every enemy's max HP and to the damage enemies deal (the run's Bloom stage); default 0. */
  enemyScale?: number;
  /** Every enemy's level, scaling its HP and damage (`enemyLevelScale`); default 1. */
  enemyLevel?: number;
  /** The cards the run has gained, dealt in after the personal cards. */
  deck?: RunCard[];
}

/** What combat start resolved, for presentation to play like any command (a Choir Bell volley). */
export interface CombatStart {
  state: CombatState;
  events: EngineEvent[];
  vitals: Vitals[];
  /** HP and Shield before combat start resolved. */
  before: Vitals;
}

/** Builds a combat, shuffles the deck and resolves combat start through the first draw. */
export function startCombat(setup: CombatSetup, registry: Registry): CombatStart {
  let uid = 0;
  const next = (prefix: string): EntityId => `${prefix}${uid++}`;
  const lookup = <T>(table: Readonly<Record<string, T>>, id: string, kind: string): T => {
    const def = table[id];
    if (!def) throw new Error(`Unknown ${kind} "${id}"`);
    return def;
  };

  const members: Member[] = setup.party.map((character, slot) => {
    lookup(registry.characters, character, 'character');
    const member: Member = { id: `m${slot}`, character, gauge: Math.min(GAUGE_MAX, Math.max(0, setup.gauges?.[slot] ?? 0)) };
    const dupes = Math.floor(setup.dupes?.[slot] ?? 0);
    if (dupes > 0) member.dupes = dupes;
    const level = Math.floor(setup.levels?.[slot] ?? 1);
    if (level > 1) member.level = level;
    const ascensions = Math.floor(setup.ascensions?.[slot] ?? 0);
    if (ascensions > 0) member.ascensions = ascensions;
    const wielded = setup.weapons?.[slot];
    if (wielded) {
      lookup(registry.weapons, wielded.weapon, 'weapon');
      const step = Math.floor(wielded.step ?? 0);
      member.weapon = step > 0 ? { weapon: wielded.weapon, step } : { weapon: wielded.weapon };
    }
    return member;
  });
  const characters = members.map((m) => characterOf(m, registry)!);
  const maxHp = characters.reduce((sum, c) => sum + c.stats.hp, 0);
  const deck: CardInstance[] = characters.flatMap((c, slot) =>
    c.cards.map((card) => {
      lookup(registry.cards, card, 'card');
      return { uid: next('c'), card, owner: `m${slot}` };
    }),
  );
  for (const { card, owner } of setup.deck ?? []) {
    const slot = owner === undefined ? 0 : setup.party.indexOf(owner);
    lookup(registry.cards, card, 'card');
    if (slot < 0) throw new Error(`"${card}" belongs to ${owner}, who is not in the party`);
    deck.push({ uid: next('c'), card, owner: `m${slot}` });
  }
  const enemyLevel = Math.floor(setup.enemyLevel ?? 1);
  const scaling = { ...(setup.enemyScale ? { enemyScale: setup.enemyScale } : {}), ...(enemyLevel > 1 ? { enemyLevel } : {}) };
  const enemies = setup.enemies.map((entry, slot) => {
    const id = typeof entry === 'string' ? entry : entry.enemy;
    lookup(registry.enemies, id, 'enemy');
    if (typeof entry === 'string') return newEnemy(registry, id, next('e'), slot, scaling);
    const enemy = newEnemy(registry, id, next('e'), slot, scaling, entry.hp);
    if (entry.status !== undefined) {
      const resistsControl = !!registry.enemies[id]?.traits?.includes('resistsControl');
      const def = lookup(registry.statuses, landingStatus({ id: enemy.id, statuses: enemy.statuses, resistsControl }, entry.status, registry), 'status');
      addStacks(enemy.statuses, def, 1);
    }
    return enemy;
  });
  const summons = enemies.reduce((n, e) => n + summonCapacity(registry, e.enemy), 0);
  const enemySlots = Math.min(ENEMY_SLOTS_MAX, Math.max(enemies.length, enemies.length + summons));
  setup.enemies.forEach((entry, i) => {
    if (typeof entry === 'string' || entry.slot === undefined) return;
    if (entry.slot >= enemySlots) throw new Error(`Enemy slot ${entry.slot} is past the fight's ${enemySlots}`);
    enemies[i]!.slot = entry.slot;
  });
  if (new Set(enemies.map((e) => e.slot)).size < enemies.length) throw new Error('Two enemies start in one slot');
  const relics = (setup.relics ?? []).map((id) => {
    lookup(registry.relics, id, 'relic');
    return { id: next('r'), relic: id };
  });

  const state: CombatState = {
    turn: 0,
    phase: 'player',
    outcome: null,
    mana: 0,
    maxMana: BASE_MANA,
    manaDebt: 0,
    manaSpent: 0,
    usedThisTurn: [],
    next: { costDelta: 0, repeat: 0 },
    party: { hp: Math.min(setup.partyHp ?? maxHp, maxHp), maxHp, shield: 0, statuses: [] },
    members,
    enemies,
    enemySlots,
    relics,
    piles: { draw: deck, hand: [], discard: [], graveyard: [] },
    resources: {},
    rng: createStreams(setup.seed, COMBAT_STREAMS),
    nextUid: uid,
  };
  Object.assign(state, scaling);
  state.resources = startingResources(state, characters.map((c) => c.domain), registry);
  shuffleInPlace(state.piles.draw, state.rng, 'shuffle');

  const before = vitalsOf(state);
  const rc = createResolution(state, registry);
  emit(rc, { type: 'combatStart' }, ROOT);
  drain(rc);
  if (!isOver(rc)) beginTurn(rc);
  return { state: rc.state, events: rc.events, vitals: rc.vitals, before };
}

/** A fresh enemy at full HP (or an encounter's HP), at the fight's enemy level and scale, showing its first intent. */
export function newEnemy(registry: Registry, enemy: string, id: EntityId, slot: number, scaling: Pick<CombatState, 'enemyScale' | 'enemyLevel'>, hp?: number): Enemy {
  const def = registry.enemies[enemy];
  const max = enemyMaxHp(hp ?? def?.hp ?? 1, scaling);
  return {
    id, enemy, slot, hp: max, maxHp: max, shield: 0, statuses: [],
    ...(def?.intents?.length ? { intent: 0 } : {}),
    ...(def?.phases?.length ? { phase: 0 } : {}),
  };
}

/** How many enemies one enemy can summon at most: the most one intent in any phase brings, adding the `max` of each summon in it (Call the Crew). */
function summonCapacity(registry: Registry, enemy: string): number {
  const room = (effects: readonly OpCall[]) => effects.filter((c) => c.op === 'summon').reduce((n, c) => n + Number(c.max ?? 0), 0);
  return Math.max(0, ...allIntents(registry.enemies[enemy]).map((i) => room(i.effects)));
}

/** Pooled resources of the Domains present, at their starting values, read from the party as fielded. */
function startingResources(state: CombatState, domains: string[], registry: Registry): Record<string, number> {
  const resources: Record<string, number> = {};
  for (const id of new Set(domains)) {
    for (const r of registry.domains[id]?.resources ?? []) {
      const start = r.start === undefined ? 0 : evaluate(r.start, state, { source: PARTY }, registry);
      resources[r.id] = r.amount ? start : Math.floor(start);
    }
  }
  return resources;
}

/** What a card in hand costs right now: printed cost, its own changes and any next-card discount, never below 0. */
export function cardCost(state: CombatState, card: CardInstance, registry: Registry): number {
  const def = registry.cards[card.card];
  if (!def) return 0;
  return Math.max(0, (card.cost ?? def.cost) + (card.costDelta ?? 0) + state.next.costDelta);
}

/**
 * Validates a complete command, then resolves it on a copy. A rejection returns the
 * original state object untouched and raises no events.
 */
export function apply(state: CombatState, command: Command, registry: Registry): ApplyResult {
  const reason = validate(state, command, registry);
  if (reason !== undefined) return { ok: false, reason, state };

  const rc = createResolution(structuredClone(state), registry);
  if (command.type === 'playCard') playCard(rc, command);
  else if (command.type === 'fireUltimate') fireUltimate(rc, command.member, command.choice, command.target);
  else endTurn(rc);
  return { ok: true, state: rc.state, events: rc.events, vitals: rc.vitals };
}

/**
 * Why a command would be rejected, or undefined. `pickLater`: judge a command that will still
 * get its pick (the hand asking whether a card can be played before the picker opens).
 */
export function validate(state: CombatState, command: Command, registry: Registry, options: { pickLater?: boolean } = {}): string | undefined {
  if (state.phase !== 'player') return 'It is not the player phase.';
  if (command.type === 'endTurn') return undefined;
  if (command.type === 'fireUltimate') return validateUltimate(state, command, registry, options.pickLater);

  const card = state.piles.hand.find((c) => c.uid === command.card);
  if (!card) return 'That card is not in hand.';
  const def = registry.cards[card.card];
  if (!def) return `Unknown card "${card.card}".`;
  if (cardCost(state, card, registry) > state.mana) return 'Not enough Mana.';

  if (def.target === 'chosenEnemy') {
    const target = state.enemies.find((e) => e.id === command.target);
    if (!target || !isAlive(target)) return 'Choose a living enemy.';
  } else if (def.target === 'chosenAlly') {
    if (!state.members.some((m) => m.id === command.target)) return 'Choose a party member.';
  } else if (command.target !== undefined) {
    return 'This card does not take a target.';
  }

  const ctx = playContext(card, command.target, state, command.choice);
  if (options.pickLater) return validateCalls(state, def.effects, ctx, registry, true);
  return validateChoice(state, def.effects, ctx, registry) ?? validateCalls(state, def.effects, ctx, registry);
}

function validateUltimate(state: CombatState, command: Extract<Command, { type: 'fireUltimate' }>, registry: Registry, pickLater = false): string | undefined {
  const member = state.members.find((m) => m.id === command.member);
  const ultimate = member && characterOf(member, registry)?.ultimate;
  if (!member || !ultimate) return 'No such ultimate.';
  if (member.gauge < GAUGE_MAX) return 'That ultimate is not charged.';
  if (ultimate.target === 'chosenEnemy') {
    const target = state.enemies.find((e) => e.id === command.target);
    if (!target || !isAlive(target)) return 'Choose a living enemy.';
  } else if (command.target !== undefined) {
    return 'This ultimate does not take a target.';
  }
  const ctx = ultimateContext(member.id, state, command.choice, command.target);
  const effects = ultimateEffects(member, registry);
  if (pickLater) return validateCalls(state, effects, ctx, registry, true);
  return validateChoice(state, effects, ctx, registry) ?? validateCalls(state, effects, ctx, registry);
}

/** A card or ultimate that asks for a pick needs one of its choices; one that doesn't takes none. */
function validateChoice(state: CombatState, calls: readonly OpCall[], ctx: OpContext, registry: Registry): string | undefined {
  const choices = choicesIn(state, calls, ctx, registry);
  if (choices === undefined) return ctx.choice === undefined ? undefined : 'This does not take a choice.';
  return ctx.choice !== undefined && choices.includes(ctx.choice) ? undefined : 'Choose a card.';
}

/** The first operation's choices among these calls and their children, or undefined if none asks for a pick. */
function choicesIn(state: CombatState, calls: readonly OpCall[], ctx: OpContext, registry: Registry): EntityId[] | undefined {
  for (const call of calls) {
    const op = getOp(registry, call.op);
    const own = op?.choices?.(state, call, ctx, registry);
    if (own !== undefined) return own;
    const nested = op?.children ? choicesIn(state, op.children(call), ctx, registry) : undefined;
    if (nested !== undefined) return nested;
  }
  return undefined;
}

/**
 * The cards the player can pick for this play or ultimate, as the state stands, or undefined if
 * it asks for no pick. An empty list means it asks for one and nothing can be picked: the player
 * can only cancel (owner, 17 Dec).
 */
export function choicesOf(state: CombatState, command: Exclude<Command, { type: 'endTurn' }>, registry: Registry): EntityId[] | undefined {
  if (command.type === 'fireUltimate') {
    const member = state.members.find((m) => m.id === command.member);
    return member ? choicesIn(state, ultimateEffects(member, registry), ultimateContext(member.id, state, undefined, command.target), registry) : undefined;
  }
  const card = state.piles.hand.find((c) => c.uid === command.card);
  const def = card && registry.cards[card.card];
  return card && def ? choicesIn(state, def.effects, playContext(card, command.target, state), registry) : undefined;
}

/** `pickLater`: skip operations that check the player's pick. */
function validateCalls(state: CombatState, calls: readonly OpCall[], ctx: OpContext, registry: Registry, pickLater = false): string | undefined {
  for (const call of calls) {
    const op = getOp(registry, call.op);
    if (!op) return `Unknown operation "${call.op}".`;
    if (pickLater && op.choices) continue;
    const why = op.validate?.(state, call, ctx, registry);
    if (why !== undefined) return why;
  }
  return undefined;
}

export function playContext(card: CardInstance, target: EntityId | undefined, state: CombatState, choice?: EntityId): OpContext {
  const ctx: OpContext = { source: card.owner, owner: card.owner, card: card.uid, def: card.card, dead: fallen(state) };
  if (card.held) ctx.held = card.held;
  if (target !== undefined) ctx.target = target;
  if (choice !== undefined) ctx.choice = choice;
  return ctx;
}

/** A member's ultimate resolves as her own action; `target` is the enemy an aimed ultimate hits. */
export const ultimateContext = (member: EntityId, state: CombatState, choice?: EntityId, target?: EntityId): OpContext => ({
  source: member,
  owner: member,
  dead: fallen(state),
  ...(target !== undefined ? { target } : {}),
  ...(choice !== undefined ? { choice } : {}),
});

function playCard(rc: Resolution, command: { card: EntityId; target?: EntityId; choice?: EntityId }): void {
  const s = rc.state;
  const index = s.piles.hand.findIndex((c) => c.uid === command.card);
  const [card] = s.piles.hand.splice(index, 1) as [CardInstance];
  const def = rc.registry.cards[card.card];
  if (!def) throw new Error(`Unknown card "${card.card}"`);

  const cost = cardCost(s, card, rc.registry);
  s.mana -= cost;
  s.manaSpent += cost;
  const repeats = 1 + s.next.repeat;
  s.next = { costDelta: 0, repeat: 0 };
  // Before it leaves the hand, which clears the turns it was held.
  const ctx = playContext(card, command.target, s, command.choice);
  leaveHand(card);

  const played: EngineEvent = { type: 'cardPlayed', source: card.owner, owner: card.owner, card: card.uid, def: card.card };
  if (def.slot) played.slot = def.slot;
  if (command.target !== undefined) played.target = command.target;
  emit(rc, played, ROOT);
  // The card's effects and charge go after its early triggers and ahead of the rest.
  const late = rc.queue.filter((item) => !item.early);
  rc.queue = rc.queue.filter((item) => item.early);
  for (let i = 0; i < repeats; i++) enqueue(rc, def.effects, ctx, ROOT);
  enqueue(rc, chargeOf(def), ctx, ROOT);
  rc.queue.push(...late);
  drain(rc);
  s.playedThisTurn = [...(s.playedThisTurn ?? []), card.card];
  const keywords = cardKeywords(card, rc.registry);
  if (hasKeyword(keywords, 'exhaust') || hasKeyword(keywords, 'fleeting')) {
    s.piles.graveyard.push(card);
    emit(rc, { type: 'cardExhausted', source: card.owner, owner: card.owner, card: card.uid }, ROOT);
    drain(rc);
  } else {
    s.piles.discard.push(card);
  }
}

/** Empties the gauge and resolves the ultimate. Costs no Mana. */
function fireUltimate(rc: Resolution, memberId: EntityId, choice?: EntityId, target?: EntityId): void {
  const member = rc.state.members.find((m) => m.id === memberId);
  const ultimate = member && characterOf(member, rc.registry)?.ultimate;
  if (!member || !ultimate) throw new Error(`No ultimate for "${memberId}"`);
  member.gauge = 0;
  enqueue(rc, ultimateEffects(member, rc.registry), ultimateContext(member.id, rc.state, choice, target), ROOT);
  emit(rc, { type: 'ultimateFired', source: member.id, owner: member.id }, ROOT);
  drain(rc);
}

/** A member's ultimate operations: the Transcended ones once she has Transcended this combat. */
export function ultimateEffects(member: Member, registry: Registry): OpCall[] {
  const ultimate = characterOf(member, registry)?.ultimate;
  if (!ultimate) return [];
  return member.transcended && ultimate.transcended ? ultimate.transcended.effects : ultimate.effects;
}

/** A card's ultimate charge, as an operation call so it shows in previews and text. */
export const chargeOf = (def: CardDef) => (def.charge ? [{ op: 'chargeUltimate', amount: def.charge }] : []);

function leaveHand(card: CardInstance): void {
  delete card.costDelta;
  delete card.held;
}

/** Cleanup, then end of turn: scheduled effects and Domain hooks (Tentacles), then damage over time, then the party's turn counts. */
function endTurn(rc: Resolution): void {
  const s = rc.state;
  const kept: CardInstance[] = [];
  const fleeting: CardInstance[] = [];
  const discarded: CardInstance[] = [];
  for (const card of s.piles.hand) {
    const keywords = cardKeywords(card, rc.registry);
    if (hasKeyword(keywords, 'fleeting')) {
      leaveHand(card);
      s.piles.graveyard.push(card);
      fleeting.push(card);
    } else if (hasKeyword(keywords, 'retain')) {
      card.held = (card.held ?? 0) + 1;
      kept.push(card);
    } else {
      leaveHand(card);
      s.piles.discard.push(card);
      discarded.push(card);
    }
  }
  s.piles.hand = kept;
  s.next = { costDelta: 0, repeat: 0 };
  for (const card of fleeting) emit(rc, { type: 'cardExhausted', source: card.owner, owner: card.owner, card: card.uid }, ROOT);
  // What the unplayed cards do on the way out (Hymn of Debt) resolves first, then the cleanup's triggers.
  for (const card of discarded) queueDiscarded(rc, card, ROOT);
  for (const lifecycle of ['cleanup', 'turnEnd'] as const) {
    emit(rc, { type: lifecycle }, ROOT);
    drain(rc);
    if (isOver(rc)) return;
  }
  // Damage over time on the enemies lands at the end of the party's turn, one enemy at a time.
  for (const enemy of [...s.enemies]) {
    if (!isAlive(enemy)) continue;
    tick(rc, enemy.id);
    if (isOver(rc)) return;
  }
  // The party's turn is over: Weak on the party and Vulnerable on the enemies count down.
  countDown(rc, 'party');
  if (isOver(rc)) return;

  s.phase = 'enemy';
  // An enemy's Shield lasts until its own next turn, as the party's lasts until theirs.
  for (const enemy of s.enemies) enemy.shield = 0;
  s.party.hpMark = s.party.hp;
  emit(rc, { type: 'enemyPhaseStart' }, ROOT);
  drain(rc);
  if (isOver(rc)) return;
  // Enemies summoned during this phase join the turn order next round.
  for (const enemy of [...s.enemies]) {
    if (!isAlive(enemy)) continue;
    actIntent(rc, enemy);
    if (isOver(rc)) return;
  }
  // The enemies' turn is over: Weak on them and Vulnerable on the party count down. Then damage over time on the party lands.
  countDown(rc, 'enemies');
  if (isOver(rc)) return;
  tick(rc, PARTY);
  if (isOver(rc)) return;
  beginTurn(rc);
}

/** One bearer's damage over time (status triggers on `statusTick` filter for themselves). */
function tick(rc: Resolution, bearer: EntityId): void {
  emit(rc, { type: 'statusTick', target: bearer }, ROOT);
  drain(rc);
}

/**
 * A side's turn has ended: every turn-count status that matters on that side's turns loses a
 * stack (Weak on that side, Vulnerable on the other), except stacks that landed this turn. Then
 * nothing is fresh or pending any more. At the end of the party's turn, "this turn" statuses go.
 */
export function countDown(rc: Resolution, ended: 'party' | 'enemies'): void {
  const s = rc.state;
  const bearers = [
    { id: PARTY as EntityId, side: 'party', statuses: s.party.statuses },
    ...s.enemies.filter(isAlive).map((e) => ({ id: e.id, side: 'enemies', statuses: e.statuses })),
  ];
  for (const bearer of bearers) {
    for (const stack of [...bearer.statuses]) {
      if (ended === 'party' && rc.registry.statuses[stack.status]?.endsWithTurn) {
        bearer.statuses.splice(bearer.statuses.indexOf(stack), 1);
        emit(rc, { type: 'statusRemoved', target: bearer.id, status: stack.status }, ROOT);
        continue;
      }
      const lasts = rc.registry.statuses[stack.status]?.lasts;
      if (!lasts || (lasts === 'ownTurns') !== (bearer.side === ended)) continue;
      if (stack.stacks - (stack.fresh ?? 0) <= 0) continue;
      if (takeStacks(bearer.statuses, stack.status, 1)) emit(rc, { type: 'statusRemoved', target: bearer.id, status: stack.status }, ROOT);
    }
  }
  for (const bearer of bearers) {
    for (const stack of bearer.statuses) {
      delete stack.fresh;
      delete stack.pending;
    }
  }
  drain(rc);
}

/**
 * The enemy does exactly what its intent showed, then reveals its next intent. A control status
 * makes it skip instead: Stun loses that intent, Delay keeps it shown for next turn. A status that
 * ends after an action (Falter) goes once it has acted. A rousing enemy's action is its Rouse;
 * once that has acted (or been lost to Stun), it can be hurt again and starts its phase's cycle.
 */
function actIntent(rc: Resolution, enemy: Enemy): void {
  const intent = intentOf(enemy, rc.registry);
  if (!intent) return;
  const rousing = enemy.rousing;
  const next = () => {
    if (rousing) {
      delete enemy.rousing;
      enemy.intent = 0;
      // Stacks its Rouse didn't clear can execute it now (Final Verdict).
      carryOutExecutions(rc, ROOT);
      drain(rc);
    } else if (!enemy.rousing) enemy.intent = ((enemy.intent ?? 0) + 1) % Math.max(1, intentsOf(enemy, rc.registry).length);
  };
  const control = enemy.statuses.find((s) => rc.registry.statuses[s.status]?.skipsAction);
  if (control) {
    const mode = rc.registry.statuses[control.status]?.skipsAction;
    enemy.statuses.splice(enemy.statuses.indexOf(control), 1);
    emit(rc, { type: 'statusRemoved', source: enemy.id, target: enemy.id, status: control.status, via: 'skip' }, ROOT);
    emit(rc, { type: 'controlled', source: enemy.id, target: enemy.id, status: control.status }, ROOT);
    drain(rc);
    if (mode === 'advance') next();
    return;
  }
  // What this action applies to itself (Cocoon) lasts until its next one.
  const ending = enemy.statuses.filter((x) => rc.registry.statuses[x.status]?.endsAfterAction).map((x) => x.status);
  enqueue(rc, intent.effects, { source: enemy.id, target: PARTY }, ROOT);
  emit(rc, { type: 'enemyActed', source: enemy.id, target: PARTY }, ROOT);
  drain(rc);
  if (isOver(rc)) return;
  for (const s of enemy.statuses.filter((x) => ending.includes(x.status))) {
    enemy.statuses.splice(enemy.statuses.indexOf(s), 1);
    emit(rc, { type: 'statusRemoved', source: enemy.id, target: enemy.id, status: s.status }, ROOT);
    // A ward ending is the enemy's own doing, not control (Falter).
    if (!rc.registry.statuses[s.status]?.wardsDamage) emit(rc, { type: 'controlled', source: enemy.id, target: enemy.id, status: s.status }, ROOT);
  }
  drain(rc);
  next();
}

function beginTurn(rc: Resolution): void {
  const s = rc.state;
  s.turn += 1;
  s.phase = 'player';
  s.party.shield = 0;
  const debt = Math.min(s.manaDebt, s.maxMana);
  s.mana = s.maxMana - debt;
  s.manaDebt = 0;
  s.manaSpent = 0;
  s.usedThisTurn = [];
  s.playedThisTurn = [];
  const fewer = s.drawFewer ?? 0;
  delete s.drawFewer;
  emit(rc, { type: 'turnStart' }, ROOT);
  drain(rc);
  if (isOver(rc)) return;
  for (const event of drawCards(s, HAND_DRAW - s.piles.hand.length - fewer)) emit(rc, event, ROOT);
  drain(rc);
  if (isOver(rc)) return;
  emit(rc, { type: 'handDrawn' }, ROOT);
  drain(rc);
  // After the draw, so "when a turn starts with Mana debt, draw" adds a card instead of being topped up to 5.
  if (debt > 0 && !isOver(rc)) {
    emit(rc, { type: 'manaDebtPaid', amount: debt }, ROOT);
    drain(rc);
  }
}

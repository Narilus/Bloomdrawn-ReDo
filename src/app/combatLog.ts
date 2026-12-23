import {
  characterOf,
  PARTY,
  resourceDef,
  type CardInstance,
  type CombatState,
  type EngineEvent,
  type EntityId,
  type Registry,
} from '../engine/index.ts';

// The combat log (docs/DESIGN.md, "Combat screen"): human-readable lines from the engine's own
// event lists. Pure: no React, no DOM, no rules of its own.

export const LOG_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'cards', label: 'Cards' },
  { id: 'damage', label: 'Damage' },
  { id: 'status', label: 'Statuses & resources' },
  { id: 'enemies', label: 'Enemies' },
] as const;

export type LogFilter = (typeof LOG_FILTERS)[number]['id'];
/** Lines which belong to no filter chip (turn boundaries and bookkeeping) are shown under All only. */
export type LogCategory = Exclude<LogFilter, 'all'> | 'turn';

export interface LogEntry {
  id: string;
  category: LogCategory;
  text: string;
  /** A quiet bookkeeping line (a capped chain, a shuffle). */
  quiet?: boolean;
}

/** One accepted command's events, with the states needed to name what the events refer to. */
export interface LogBatch {
  events: readonly EngineEvent[];
  /** The state the command started from; absent for a fresh fight's opening events. */
  before?: CombatState;
  /** The state the command resolved to. */
  after: CombatState;
}

/** The entries a filter chip shows. */
export function filterLog(entries: readonly LogEntry[], filter: LogFilter): LogEntry[] {
  return filter === 'all' ? [...entries] : entries.filter((entry) => entry.category === filter);
}

/** Formats every batch into lines, preserving event order and numbering them stably. */
export function formatLog(batches: readonly LogBatch[], registry: Registry): LogEntry[] {
  const entries: LogEntry[] = [];
  let serial = 0;
  const write = (category: LogCategory, text: string, quiet = false) => {
    entries.push({ id: `log-${serial++}`, category, text, ...(quiet ? { quiet: true } : {}) });
  };
  for (const batch of batches) formatBatch(batch, registry, write);
  return entries;
}

type Write = (category: LogCategory, text: string, quiet?: boolean) => void;

const MANA_NAMES: Record<string, string> = { mana: 'Mana', manaDebt: 'Mana debt' };

/** `status.final-verdict` -> "Final Verdict". */
const statusLabel = (id: string | undefined): string => {
  if (!id) return 'A status';
  return id
    .replace(/^status\./, '')
    .replace(/(^|-)(.)/g, (_, dash: string, char: string) => (dash ? ' ' : '') + char.toUpperCase());
};

const resourceLabel = (registry: Registry, id: string): string =>
  resourceDef(registry, id)?.name ??
  MANA_NAMES[id] ??
  id
    .replace(/^resource\./, '')
    .replace(/(^|-)(.)/g, (_, dash: string, char: string) => (dash ? ' ' : '') + char.toUpperCase());

/** How many decimals a computed amount may carry, for reading only (never rounds a rule's value back into state). */
const number = (value: number): string => (Number.isInteger(value) ? String(value) : String(Math.round(value * 100) / 100));

const possessive = (name: string): string => (name.endsWith('s') ? `${name}'` : `${name}'s`);

interface TrackedEnemy {
  def: string;
  phase: number;
  intent: number | undefined;
  rousing: boolean;
}

function formatBatch(batch: LogBatch, registry: Registry, write: Write): void {
  const { events, after: state } = batch;
  let turn = batch.before?.turn ?? 0;

  const cards = new Map<string, CardInstance>();
  for (const pile of [state.piles.draw, state.piles.hand, state.piles.discard, state.piles.graveyard]) {
    for (const card of pile) cards.set(card.uid, card);
  }
  const memberIds = new Set(state.members.map((member) => member.id));
  const isEnemy = (id: EntityId | undefined) => id !== undefined && state.enemies.some((enemy) => enemy.id === id);

  const enemyName = (enemyId: EntityId): string => {
    const enemy = state.enemies.find((e) => e.id === enemyId);
    if (!enemy) return 'an enemy';
    const base = registry.enemies[enemy.enemy]?.name ?? 'An enemy';
    const same = state.enemies.filter((e) => (registry.enemies[e.enemy]?.name ?? 'An enemy') === base);
    if (same.length <= 1) return base;
    return `${base} ${same.findIndex((e) => e.id === enemy.id) + 1}`;
  };

  /** A name as it reads mid-sentence ("the party", "Maelia", "Bloom-Rib Hound"). */
  const nameOf = (id: EntityId | undefined): string => {
    if (id === undefined) return 'something';
    if (id === PARTY) return 'the party';
    const member = state.members.find((m) => m.id === id);
    if (member) return registry.characters[member.character]?.name ?? 'a party member';
    const enemy = state.enemies.find((e) => e.id === id);
    if (enemy) return enemyName(enemy.id);
    const relic = state.relics.find((r) => r.id === id);
    if (relic) return registry.relics[relic.relic]?.name ?? 'a relic';
    return 'something';
  };

  /** A name at the start of a sentence. */
  const NameOf = (id: EntityId | undefined): string => {
    const name = nameOf(id);
    return name.charAt(0).toUpperCase() + name.slice(1);
  };

  const cardName = (event: EngineEvent): string => {
    const defId = event.def ?? (event.card ? cards.get(event.card)?.card : undefined);
    return (defId ? registry.cards[defId]?.name : undefined) ?? 'a card';
  };

  // An enemy's shown intent at the moment it acts: the batch's starting intents, updated as
  // bars break inside the same command (a Rouse takes the turn its bar broke).
  const tracked = new Map<EntityId, TrackedEnemy>();
  for (const enemy of batch.before?.enemies ?? state.enemies) {
    tracked.set(enemy.id, {
      def: enemy.enemy,
      phase: enemy.phase ?? 0,
      intent: enemy.intent,
      rousing: !!enemy.rousing,
    });
  }
  const intentList = (trackedEnemy: TrackedEnemy) => {
    const def = registry.enemies[trackedEnemy.def];
    if (!def) return undefined;
    if (trackedEnemy.rousing) return [def.phases?.[Math.max(0, trackedEnemy.phase - 1)]?.rouse].filter((intent) => intent !== undefined);
    return trackedEnemy.phase === 0 ? def.intents : def.phases?.[trackedEnemy.phase - 1]?.intents;
  };
  const advanceIntent = (enemyId: EntityId | undefined) => {
    const t = enemyId ? tracked.get(enemyId) : undefined;
    if (!t) return;
    if (t.rousing) {
      t.rousing = false;
      t.intent = 0;
      return;
    }
    if (t.intent === undefined) return;
    const list = intentList(t);
    t.intent = (t.intent + 1) % Math.max(1, list?.length ?? 1);
  };

  for (let i = 0; i < events.length; i++) {
    const event = events[i]!;
    const next = events[i + 1];
    switch (event.type) {
      case 'combatStart':
        write('turn', 'Combat begins.');
        break;
      case 'turnStart':
        turn += 1;
        write('turn', `Turn ${turn}`);
        break;
      case 'cleanup':
        write('turn', 'End of turn.');
        break;
      case 'enemyPhaseStart':
        write('enemies', 'Enemy phase.');
        break;
      case 'combatEnd':
        write('enemies', event.outcome === 'victory' ? 'Victory.' : event.outcome === 'defeat' ? 'Defeat.' : 'The fight ends.');
        break;
      case 'cardPlayed': {
        const source = NameOf(event.source ?? event.owner);
        const target = event.target ? nameOf(event.target) : undefined;
        write('cards', `${source} plays ${cardName(event)}${target ? ` on ${target}` : ''}.`);
        break;
      }
      case 'ultimateFired': {
        const member = state.members.find((m) => m.id === (event.source ?? event.owner));
        const ultimate = member ? characterOf(member, registry)?.ultimate : undefined;
        const who = NameOf(member?.id ?? event.source ?? event.owner);
        write('cards', ultimate?.name ? `${who} uses ${ultimate.name}.` : `${who} fires her ultimate.`);
        break;
      }
      case 'transcended':
        write('cards', `${NameOf(event.source ?? event.owner)} Transcends — ultimate upgraded for this combat.`);
        break;
      case 'volleyFired': {
        const source = event.source ? NameOf(event.source) : undefined;
        write('damage', source ? `${possessive(source)} volley begins.` : 'A volley begins.');
        break;
      }
      case 'controlled': {
        const who = NameOf(event.source);
        const def = event.status ? registry.statuses[event.status] : undefined;
        const label = statusLabel(event.status);
        write('enemies', def?.skipsAction ? `${who} skips its action (${label}).` : `${who} acts at reduced power (${label}).`);
        break;
      }
      case 'damageDealt': {
        const amount = number(event.amount ?? 0);
        const absorbed = event.absorbed ?? 0;
        const shield = absorbed > 0 ? ` (${number(absorbed)} absorbed by Shield)` : '';
        const crit = event.crit ? ' — critical' : '';
        const target = nameOf(event.target);
        if (event.status) {
          write('damage', `${NameOf(event.target)} takes ${amount} ${statusLabel(event.status)} damage${shield}${crit}.`);
          break;
        }
        // HP costs and self-inflicted loss are not hits: a party member paying HP, a relic's cost or
        // anything else on the party's side reads as lost HP. Only an enemy's damage is an attack.
        const selfInflicted = event.source !== undefined && event.source === event.target;
        const partyCost = event.target === PARTY && !isEnemy(event.source);
        if (selfInflicted || partyCost) {
          write('damage', `${NameOf(event.target)} loses ${amount} HP${shield}${crit}.`);
          break;
        }
        if (event.via === 'volley') {
          const source = event.source ? NameOf(event.source) : undefined;
          const opening = source ? `${possessive(source)} volley hits ${target}` : `A volley hits ${target}`;
          write('damage', `${opening} for ${amount} damage${shield}${crit}.`);
          break;
        }
        if (event.source) {
          write('damage', `${NameOf(event.source)} hits ${target} for ${amount} damage${shield}${crit}.`);
        } else {
          write('damage', `${NameOf(event.target)} takes ${amount} damage${shield}${crit}.`);
        }
        break;
      }
      case 'shieldGained': {
        const amount = event.amount ?? 0;
        if (amount <= 0) break;
        const text = number(amount);
        if (event.source !== undefined && event.source === event.target) {
          write('status', `${NameOf(event.source)} gains ${text} Shield.`);
        } else if (event.target === PARTY) {
          write('status', event.source ? `${NameOf(event.source)} grants the party ${text} Shield.` : `The party gains ${text} Shield.`);
        } else if (event.target) {
          write('status', event.source ? `${NameOf(event.source)} grants ${nameOf(event.target)} ${text} Shield.` : `${NameOf(event.target)} gains ${text} Shield.`);
        } else {
          write('status', `Gains ${text} Shield.`);
        }
        break;
      }
      case 'healed': {
        const amount = event.amount ?? 0;
        if (amount <= 0 || event.target === undefined) break;
        const text = number(amount);
        if (event.source !== undefined && event.source === event.target) {
          write('status', `${NameOf(event.source)} heals itself for ${text}.`);
        } else if (event.target === PARTY) {
          write('status', event.source ? `${NameOf(event.source)} heals the party for ${text}.` : `The party heals ${text}.`);
        } else {
          write('status', event.source ? `${NameOf(event.source)} heals ${nameOf(event.target)} for ${text}.` : `${NameOf(event.target)} heals ${text}.`);
        }
        break;
      }
      case 'statusApplied': {
        const amount = number(event.amount ?? 0);
        const label = statusLabel(event.status);
        const source = event.source;
        const target = event.target;
        const sameSide = source !== undefined && (source === target || (target === PARTY && memberIds.has(source)));
        if (sameSide) {
          write('status', `${NameOf(target)} gains ${amount} ${label}.`);
        } else {
          write(
            'status',
            source !== undefined
              ? `${NameOf(source)} applies ${amount} ${label} to ${nameOf(target)}.`
              : `${amount} ${label} applied to ${nameOf(target)}.`,
          );
        }
        break;
      }
      case 'statusRemoved': {
        // Stun, Delay and Falter also raise `controlled` for the same moment; one line reads better.
        if (event.via === 'skip') break;
        if (next?.type === 'controlled' && next.source === event.source && next.target === event.target && next.status === event.status) break;
        write('status', event.target ? `${statusLabel(event.status)} is removed from ${nameOf(event.target)}.` : `${statusLabel(event.status)} is removed.`);
        break;
      }
      case 'resourceGained': {
        const resource = event.resource ?? '';
        const amount = event.amount ?? 0;
        // Hidden kit counters (not declared by a Domain) and Mana debt's own bookkeeping stay out of the log.
        if (amount <= 0) break;
        if (!resourceDef(registry, resource) && !(resource in MANA_NAMES)) break;
        const text = number(amount);
        if (resource === 'manaDebt') {
          write('status', event.source ? `${NameOf(event.source)} takes ${text} Mana debt.` : `${text} Mana debt.`);
        } else if (resource === 'mana') {
          write('status', event.source ? `${NameOf(event.source)} gains ${text} Mana.` : `Gains ${text} Mana.`);
        } else {
          const label = resourceLabel(registry, resource);
          write('status', event.source ? `${NameOf(event.source)} gains ${label} (${text}).` : `Gains ${label} (${text}).`);
        }
        break;
      }
      case 'resourceConsumed': {
        const resource = event.resource ?? '';
        const amount = event.amount ?? 0;
        if (amount <= 0) break;
        if (!resourceDef(registry, resource) && !(resource in MANA_NAMES)) break;
        const label = resourceLabel(registry, resource);
        write('status', event.source ? `${NameOf(event.source)} consumes ${label} (${number(amount)}).` : `Consumes ${label} (${number(amount)}).`);
        break;
      }
      case 'ultimateCharged': {
        const amount = event.amount ?? 0;
        if (amount <= 0) break;
        const who = event.target ?? event.source;
        if (!who) break;
        write('status', `${possessive(NameOf(who))} ultimate +${number(amount)}.`);
        break;
      }
      case 'cardDrawn':
        write('cards', `Drew ${cardName(event)}.`);
        break;
      case 'cardCreated':
        if (event.via === 'curse') {
          write('cards', event.source ? `${NameOf(event.source)} inflicts ${cardName(event)}.` : `Inflicted ${cardName(event)}.`);
        } else {
          write('cards', event.source ? `${NameOf(event.source)} creates ${cardName(event)}.` : `Created ${cardName(event)}.`);
        }
        break;
      case 'cardExhausted':
        write('cards', `${cardName(event)} is exhausted.`);
        break;
      case 'cardDiscarded':
        write('cards', `${cardName(event)} is discarded.`);
        break;
      case 'deckShuffled':
        write('cards', 'The discard pile is shuffled into the draw pile.', true);
        break;
      case 'enemyActed': {
        const t = event.source ? tracked.get(event.source) : undefined;
        const list = t ? intentList(t) : undefined;
        const intent = t?.rousing ? list?.[0]?.name : t?.intent !== undefined ? list?.[t.intent]?.name : undefined;
        write('enemies', intent ? `${NameOf(event.source)} uses ${intent}.` : `${NameOf(event.source)} acts.`);
        advanceIntent(event.source);
        break;
      }
      case 'enemyDefeated': {
        const target = NameOf(event.target);
        write('enemies', event.status ? `${statusLabel(event.status)} executes ${target}.` : `${target} is defeated.`);
        break;
      }
      case 'barBroken': {
        const t = event.target ? tracked.get(event.target) : undefined;
        if (t) {
          t.phase += 1;
          t.rousing = true;
        }
        const target = NameOf(event.target);
        write(
          'enemies',
          event.status
            ? `${statusLabel(event.status)} breaks a bar of ${target}; it rouses with a new bar.`
            : `${possessive(target)} HP bar breaks; it rouses with a new bar.`,
        );
        break;
      }
      case 'enemySummoned':
        write(
          'enemies',
          event.source ? `${NameOf(event.source)} summons ${nameOf(event.target)}.` : `${NameOf(event.target)} is summoned.`,
        );
        break;
      case 'manaDebtPaid':
        write('status', `Mana debt takes ${number(event.amount ?? 0)} from this turn's refill.`);
        break;
      case 'chainCapped':
        write('turn', 'A trigger chain reached its limit; the remaining effects were dropped.', true);
        break;
      // Mirrored or bookkeeping events with no line of their own: damageTaken mirrors damageDealt,
      // turnEnd follows cleanup, handDrawn follows the individual cardDrawn events, and statusTick
      // is the trigger whose damage (or nothing) appears as its own event.
      case 'damageTaken':
      case 'turnEnd':
      case 'handDrawn':
      case 'statusTick':
        break;
    }
  }
}

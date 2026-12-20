import type { Registry, StatusDef } from './defs.ts';
import { isAlive, PARTY, type CombatState, type EntityId, type StatusStack } from './state.ts';

/** Who holds statuses for an entity: an enemy holds its own; the party and every member share the party's. */
export interface Bearer {
  id: EntityId;
  statuses: StatusStack[];
  resistsControl: boolean;
}

export function bearerOf(state: CombatState, id: EntityId | undefined, registry: Registry): Bearer | undefined {
  if (id === PARTY || state.members.some((m) => m.id === id)) return { id: PARTY, statuses: state.party.statuses, resistsControl: false };
  const enemy = state.enemies.find((e) => e.id === id);
  if (!enemy || !isAlive(enemy)) return undefined;
  const resistsControl = !!registry.enemies[enemy.enemy]?.traits?.includes('resistsControl');
  return { id: enemy.id, statuses: enemy.statuses, resistsControl };
}

/** The status that actually lands on a bearer: control statuses become their resisted form on those who resist. */
export function landingStatus(bearer: Bearer, status: string, registry: Registry): string {
  const def = registry.statuses[status];
  return bearer.resistsControl && def?.resistedAs ? def.resistedAs : status;
}

/** Whether a formula reads anything that passes `test`, anywhere inside it. */
export const formulaReads = (f: unknown, test: (term: object) => boolean): boolean =>
  typeof f === 'object' && f !== null && (test(f) || Object.values(f).some((v) => (Array.isArray(v) ? v.some((t) => formulaReads(t, test)) : formulaReads(v, test))));

/**
 * Whether a status's stacks are damage (Bleed, Poison: its own triggers lose HP or deal damage by its
 * stacks), rather than a count of turns (Weak, Vulnerable, Stun). Damage stacks scale with stats. Stacks
 * that are a percent of max HP (Self-Sacrifice: its HP loss reads a share of max HP) are not damage.
 */
export function stacksAreDamage(def: StatusDef | undefined): boolean {
  if (!def) return false;
  const own = (term: object) => 'stacks' in term && term.stacks === def.id;
  const share = (term: object) => 'percent' in term;
  return !!def.triggers?.some((t) => t.do.some((c) => (c.op === 'loseHp' || c.op === 'damage') && formulaReads(c.amount, own) && !formulaReads(c.amount, share)));
}

export function stacksOf(statuses: readonly StatusStack[], status: string): number {
  return statuses.find((s) => s.status === status)?.stacks ?? 0;
}

/**
 * Adds stacks by the status's stacking rule. Turn-count stacks gained this way are fresh for the
 * rest of the turn; `pending` stacks wait for the enemy turn to end before they take hold.
 */
export function addStacks(statuses: StatusStack[], def: StatusDef, stacks: number, pending = false): void {
  let existing = statuses.find((s) => s.status === def.id);
  const before = existing?.stacks ?? 0;
  if (!existing) statuses.push((existing = { status: def.id, stacks }));
  else if (def.stacking === 'add') existing.stacks += stacks;
  else if (def.stacking === 'refresh') existing.stacks = stacks;
  else existing.stacks = Math.max(existing.stacks, stacks);
  if (def.max !== undefined) existing.stacks = Math.min(existing.stacks, def.max);
  const gained = Math.max(0, existing.stacks - before);
  if (def.lasts) existing.fresh = Math.min(existing.stacks, (existing.fresh ?? 0) + gained);
  if (pending) existing.pending = Math.min(existing.stacks, (existing.pending ?? 0) + gained);
}

/** Removes stacks; at 0 the status is gone. Returns whether it was removed. */
export function takeStacks(statuses: StatusStack[], status: string, stacks: number): boolean {
  const index = statuses.findIndex((s) => s.status === status);
  const existing = statuses[index];
  if (!existing) return false;
  existing.stacks -= stacks;
  if (existing.stacks > 0) return false;
  statuses.splice(index, 1);
  return true;
}

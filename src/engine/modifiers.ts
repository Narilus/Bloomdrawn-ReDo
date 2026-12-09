import type { ModifierDef, Registry } from './defs.ts';
import { characterOf, weaponOf } from './dupes.ts';
import { evaluate, hasKeyword, type Formula } from './formula.ts';
import { enemyLevelScale } from './levels.ts';
import type { OpContext } from './operation.ts';
import { isImmune } from './phases.ts';
import { PARTY, type CombatState, type EntityId, type StatusStack } from './state.ts';
import { stacksAreDamage } from './statuses.ts';

/** The numbers modifiers change through the pipeline (`volleys` counts passes instead). */
export type PipelineValue = 'damage' | 'shield' | 'stacks' | 'stackLoss' | 'heal';

/**
 * Rounds an exact amount down once, at the end (docs/notes/m6-scaling.md, 4.7). The small allowance
 * keeps a product that is whole on paper (12 × 1.25 × 2) whole after floating-point error.
 */
export const floorAmount = (x: number): number => Math.max(0, Math.floor(x + 1e-9));

/**
 * The one modifier pipeline. Steps: base formula, flat outgoing, outgoing multipliers (an enemy's
 * damage includes the fight's enemy scale, and its damage and Shield its level), incoming
 * multipliers (damage with a target only). Every step is exact; the amount is rounded down once at
 * the end and never goes below 0, so a % effect is never lost to rounding (owner, 31 Oct). Shield
 * absorption is the damage operation's step 5. `status` picks out the modifiers for one status's stacks.
 */
export function pipeline(
  value: PipelineValue,
  base: Formula,
  state: CombatState,
  ctx: OpContext,
  registry: Registry,
  target?: EntityId,
  status?: string,
  /** A crit's multiplier for a party damage hit, after the incoming multipliers and before Shield. */
  crit = 1,
): number {
  const applies = (m: ModifierDef) => m.value === value && (m.status === undefined || m.status === status) && inScope(m, state, ctx, registry, target);
  const outgoing = modifiersOf(state, registry, ctx.source).filter(applies);
  const sum = (mods: ModifierDef[]) => mods.reduce((n, m) => n + evaluate(m.amount, state, ctx, registry), 0);
  const scale = (n: number, mods: ModifierDef[]) => mods.reduce((x, m) => x * evaluate(m.amount, state, ctx, registry), n);

  let amount = evaluate(base, state, ctx, registry);
  amount += sum(outgoing.filter((m) => m.step === 'flat'));
  amount = scale(amount, outgoing.filter((m) => m.step === 'outgoingMul'));
  const fromEnemy = state.enemies.some((e) => e.id === ctx.source);
  if (value === 'damage' && state.enemyScale && fromEnemy) amount *= (100 + state.enemyScale) / 100;
  if (fromEnemy && state.enemyLevel) {
    const level = enemyLevelScale(state.enemyLevel);
    // Damage stacks an enemy applies (Bleed, Poison) follow its damage curve; turn counts don't scale.
    if (value === 'damage' || (value === 'stacks' && stacksAreDamage(registry.statuses[status ?? '']))) amount *= level.damage / 1000;
    if (value === 'shield') amount *= level.hp / 1000;
  }
  if (value === 'damage' && takesNoDamage(state, registry, target)) return 0;
  if (value === 'damage' && target !== undefined) {
    const incoming = modifiersOf(state, registry, target).filter(applies);
    amount = scale(amount, incoming.filter((m) => m.step === 'incomingMul'));
  }
  return floorAmount(amount * crit);
}

/** Whether a modifier's scope covers what is resolving: the card, a volley's hit, the resource just spent, the target's statuses. */
function inScope(m: ModifierDef, state: CombatState, ctx: OpContext, registry: Registry, target?: EntityId): boolean {
  const card = ctx.def === undefined ? undefined : registry.cards[ctx.def];
  if ((m.fromCard || m.keyword || m.slot) && !card) return false;
  if (m.keyword && !hasKeyword(card?.keywords, m.keyword)) return false;
  if (m.slot && card?.slot !== m.slot) return false;
  if (m.volley && !ctx.volley) return false;
  if (m.consumes !== undefined && ctx.spent !== m.consumes) return false;
  if (m.targetHas) {
    const statuses = state.enemies.find((e) => e.id === target)?.statuses ?? [];
    if (!statuses.some((s) => holds(s) && m.targetHas!.includes(s.status))) return false;
  }
  return true;
}

/** Crit rate points added to a party hit by `critRate` modifiers on the source's side (a weapon's). */
export function critRateBonus(state: CombatState, ctx: OpContext, registry: Registry, target?: EntityId): number {
  return modifiersOf(state, registry, ctx.source)
    .filter((m) => m.value === 'critRate' && inScope(m, state, ctx, registry, target))
    .reduce((n, m) => n + evaluate(m.amount, state, ctx, registry), 0);
}

// Stacks an enemy applied during the enemy turn take hold once that turn is over.
const holds = (s: StatusStack) => s.stacks - (s.pending ?? 0) > 0;

/**
 * Whether damage passes this target by: a rousing enemy (DESIGN.md "Bosses"), or one holding a status
 * that wards damage (Cocoon). A ward stops damage only; statuses still land, and damage over time
 * still ticks.
 */
export const takesNoDamage = (state: CombatState, registry: Registry, target: EntityId | undefined): boolean =>
  isImmune(state, target) || !!state.enemies.find((e) => e.id === target)?.statuses.some((s) => holds(s) && registry.statuses[s.status]?.wardsDamage);

/** The share of a party heal past max HP that becomes Shield: the sum of `overheal` modifiers on the healer's side. */
export function overhealShare(state: CombatState, ctx: OpContext, registry: Registry): number {
  return modifiersOf(state, registry, ctx.source)
    .filter((m) => m.value === 'overheal')
    .reduce((n, m) => n + evaluate(m.amount, state, ctx, registry), 0);
}

/** How many times each volley fires: once, plus any `volleys` modifiers on the source's side (Dance of Bells). */
export function volleyPasses(state: CombatState, ctx: OpContext, registry: Registry): number {
  const extra = modifiersOf(state, registry, ctx.source).filter((m) => m.value === 'volleys');
  return 1 + Math.max(0, Math.floor(extra.reduce((n, m) => n + evaluate(m.amount, state, ctx, registry), 0)));
}

/**
 * Modifiers that belong to an entity's side. A party member: her passive and weapon, the party's
 * statuses, every relic, and every member's that act `on` the party. The whole party: every member's
 * passive and weapon, its statuses and every relic. An enemy: its own and its statuses', and the
 * party's that act `on` enemies.
 */
function modifiersOf(state: CombatState, registry: Registry, id: EntityId): ModifierDef[] {
  const statusMods = (statuses: StatusStack[]) =>
    statuses.filter(holds).flatMap((s) => registry.statuses[s.status]?.modifiers ?? []);
  const relicMods = state.relics.flatMap((r) => registry.relics[r.relic]?.modifiers ?? []);
  const held = (m: CombatState['members'][number]) => [...(characterOf(m, registry)?.passive?.modifiers ?? []), ...(weaponOf(m, registry)?.modifiers ?? [])];
  const partyStatuses = statusMods(state.party.statuses);
  const own = (mods: ModifierDef[]) => mods.filter((m) => m.on === undefined);
  const partyWide = () => state.members.flatMap(held).filter((m) => m.on === 'party');

  if (id === PARTY) return [...own([...state.members.flatMap(held), ...partyStatuses, ...relicMods]), ...partyWide()];
  const member = state.members.find((m) => m.id === id);
  if (member) return [...own([...held(member), ...partyStatuses, ...relicMods]), ...partyWide()];
  const enemy = state.enemies.find((e) => e.id === id);
  if (enemy) {
    const fromParty = [...state.members.flatMap(held), ...partyStatuses, ...relicMods].filter((m) => m.on === 'enemies');
    return [...(registry.enemies[enemy.enemy]?.modifiers ?? []), ...statusMods(enemy.statuses), ...fromParty];
  }
  return [];
}

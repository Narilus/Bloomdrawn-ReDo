import { apply, type Command } from './combat.ts';
import type { OpCall, Registry } from './defs.ts';
import { characterOf, weaponOf } from './dupes.ts';
import { evaluate } from './formula.ts';
import { getOp } from './ops/index.ts';
import { lowestHpEnemy, type CombatState, type EntityId, type StatusStack, type Vitals } from './state.ts';
import { formulaReads, stacksOf } from './statuses.ts';

// What follows from a play that `previewCard` leaves out: the triggers it wakes. The command is
// resolved for real on a copy that never rolls a crit, so the answer comes from the rules code and
// gives no roll away. A crit in the real play can still change who has the lowest HP.

/** Stacks that will land on an enemy because it has the lowest HP (a Pursuit), summed over a play. */
export interface Seek {
  target: EntityId;
  status: string;
  amount: number;
  times: number;
}

export interface Forecast {
  seeks: Seek[];
  /** Enemies an executing status will bring down; `bar`: a Boss losing only its current bar. */
  executions: { target: EntityId; bar: boolean }[];
  /** The party's statuses once the play has resolved. */
  party: StatusStack[];
}

/** What playing a card or firing an ultimate will set off, or undefined if it would be rejected. */
export function forecast(state: CombatState, command: Exclude<Command, { type: 'endTurn' }>, registry: Registry): Forecast | undefined {
  const result = apply({ ...state, noCrit: true }, command, registry);
  if (!result.ok) return undefined;
  const seeks: Seek[] = [];
  const executions: Forecast['executions'] = [];
  for (const e of result.events) {
    if (e.target === undefined || e.status === undefined) continue;
    if (e.type === 'statusApplied' && e.via === 'lowestHp') {
      const same = seeks.find((s) => s.target === e.target && s.status === e.status);
      if (same) {
        same.amount += e.amount ?? 0;
        same.times += 1;
      } else seeks.push({ target: e.target, status: e.status, amount: e.amount ?? 0, times: 1 });
    }
    if ((e.type === 'enemyDefeated' || e.type === 'barBroken') && registry.statuses[e.status]?.executes) {
      executions.push({ target: e.target, bar: e.type === 'barBroken' });
    }
  }
  return { seeks, executions, party: result.state.party.statuses };
}

/**
 * Where the party's seeking effects would land right now, and the status they bring: undefined unless
 * a member's passive or weapon has one. `vitals`: HP as the battlefield shows it while a sequence plays.
 */
export function seekTarget(state: CombatState, registry: Registry, vitals?: Vitals | null): { target: EntityId; status: string } | undefined {
  const find = (calls: readonly OpCall[]): string | undefined => {
    for (const call of calls) {
      if (call.op === 'applyStatus' && call.target === 'lowestHp') return String(call.status);
      const nested = find(getOp(registry, call.op)?.children?.(call) ?? []);
      if (nested !== undefined) return nested;
    }
    return undefined;
  };
  const held = state.members.flatMap((m) => [...(characterOf(m, registry)?.passive?.triggers ?? []), ...(weaponOf(m, registry)?.triggers ?? [])]);
  const status = find(held.flatMap((t) => t.do));
  if (status === undefined) return undefined;
  const enemies = vitals ? state.enemies.flatMap((e) => vitals.enemies.filter((v) => v.id === e.id).map((v) => ({ id: e.id, slot: e.slot, hp: v.hp }))) : state.enemies;
  const target = lowestHpEnemy(enemies);
  return target && { target: target.id, status };
}

/** A party status with a cap of its own (Threads), shown even when empty. */
export interface StatusGauge {
  status: string;
  stacks: number;
  cap: number;
  /** What the stacks held now add, in percent, to the stacks of another status (Final Verdict). */
  boosts?: { status: string; percent: number };
}

/** Every party status that has a cap this combat (`StatusDef.cap`), with what it adds right now. */
export function statusGauges(state: CombatState, registry: Registry): StatusGauge[] {
  return Object.values(registry.statuses).flatMap((def) => {
    const cap = def.cap === undefined ? 0 : (state.resources[def.cap] ?? 0);
    if (cap <= 0) return [];
    const gauge: StatusGauge = { status: def.id, stacks: stacksOf(state.party.statuses, def.id), cap };
    for (const m of state.members) {
      const mods = [...(characterOf(m, registry)?.passive?.modifiers ?? []), ...(weaponOf(m, registry)?.modifiers ?? [])];
      const mod = mods.find((x) => x.step === 'outgoingMul' && x.status !== undefined && formulaReads(x.amount, (t) => 'stacks' in t && t.stacks === def.id));
      if (mod?.status === undefined) continue;
      gauge.boosts = { status: mod.status, percent: Math.round((evaluate(mod.amount, state, { source: m.id, owner: m.id }, registry) - 1) * 100) };
      break;
    }
    return [gauge];
  });
}

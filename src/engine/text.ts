import { chargeOf } from './combat.ts';
import type { CardDef, CharacterDef, OpCall, Registry } from './defs.ts';
import { characterOf } from './dupes.ts';
import { evaluate, formulaSchema, formulaText, titleCase, type Formula } from './formula.ts';
import { pipeline } from './modifiers.ts';
import type { ShowAmount } from './operation.ts';
import { getOp } from './ops/index.ts';
import type { CardInstance, CombatState, EntityId } from './state.ts';

/** Which pipeline a formula's live number goes through, by the operation and argument holding it. */
const VALUE_OF: Record<string, Record<string, 'damage' | 'shield' | 'stacks' | 'heal'>> = {
  damage: { amount: 'damage' },
  heal: { amount: 'heal' },
  volley: { damage: 'damage' },
  gainShield: { amount: 'shield' },
  applyStatus: { stacks: 'stacks' },
};

interface Slot {
  formula: Formula;
  value?: 'damage' | 'shield' | 'stacks' | 'heal';
  /** For stacks: the status applied. */
  status?: string;
}

/** Finds the formula a template slot points at, e.g. `effects.0.amount`. */
export function slotAt(root: unknown, path: string): Slot | undefined {
  const keys = path.split('.');
  let parent: unknown;
  let node: unknown = root;
  for (const key of keys) {
    parent = node;
    node = typeof node === 'object' && node !== null ? (node as Record<string, unknown>)[key] : undefined;
  }
  if (!formulaSchema.safeParse(node).success) return undefined;
  const call = typeof parent === 'object' && parent !== null ? (parent as OpCall) : undefined;
  const value = call?.op === undefined ? undefined : VALUE_OF[call.op]?.[keys.at(-1) as string];
  if (!value) return { formula: node as Formula };
  return value === 'stacks' && typeof call?.status === 'string' ? { formula: node as Formula, value, status: call.status } : { formula: node as Formula, value };
}

/** Every operation call in a list, with the calls nested inside them (a branch, a repeat). */
function allCalls(calls: readonly unknown[]): OpCall[] {
  return calls.flatMap((call) =>
    typeof call === 'object' && call !== null && typeof (call as OpCall).op === 'string'
      ? [call as OpCall, ...Object.values(call).flatMap((arg) => (Array.isArray(arg) ? allCalls(arg) : []))]
      : [],
  );
}

/** A party card: no owner and no Domain (a Symptom or a Curse). */
export const isOwnerlessCard = (def: CardDef): boolean => def.owner === undefined && def.domain === undefined;

/** A Symptom: an ownerless party card that is not a Curse. */
export const isSymptomCard = (def: CardDef): boolean => isOwnerlessCard(def) && def.curse === undefined;

export type CardCategory = 'symptom' | 'curse' | 'transcend' | 'attack' | 'shield' | 'skill';

/**
 * The card's broad category, shown under its title (DESIGN.md "Cards"; owner, 28 Nov). The party's
 * own cards are Symptoms and Curses, and a Transcend card is a Transcend; otherwise a card that
 * deals damage is an Attack, one that gains Shield is a Shield, and any other is a Skill. No rule
 * reads it.
 */
export function cardCategory(def: CardDef): CardCategory {
  if (def.curse !== undefined) return 'curse';
  if (isOwnerlessCard(def)) return 'symptom';
  if (def.slot === 'transcend') return 'transcend';
  const values = allCalls(def.effects).flatMap((call) => Object.values(VALUE_OF[call.op] ?? {}));
  return values.includes('damage') ? 'attack' : values.includes('shield') ? 'shield' : 'skill';
}

/** The `{path}` slots in a template. */
export const templateSlots = (template: string): string[] => [...template.matchAll(/\{([\w.]+)\}/g)].map((m) => m[1] as string);

/**
 * Fills a template's slots from formulas inside `root`. A `[…]` part is kept only when the slot just
 * before it shows a number: "loses {amount}[ HP ({amount.percent}% of current)]" reads "loses 6 HP
 * (4% of current)" in a fight, and "loses 4% of the party's current HP" where the party's HP isn't known.
 */
export function renderTemplate(template: string, root: unknown, show: ShowAmount): string {
  let numeric = true;
  const fill = (text: string) =>
    text.replace(/\{([\w.]+)\}/g, (whole, path: string) => {
      const slot = slotAt(root, path);
      if (!slot) return whole;
      const shown = show(slot.formula, slot.value, slot.status);
      numeric = /^[\d.,]+$/.test(shown.replace(/⟦\w*:([^⟧]*)⟧/g, '$1'));
      return shown;
    });
  return template.replace(/([^[]*)(?:\[([^\]]*)\])?/g, (_, plain: string, part?: string) => {
    const before = fill(plain);
    if (part === undefined) return before;
    const kept = numeric;
    const inside = fill(part);
    return kept ? before + inside : before;
  });
}

/** Text generated from operations: `Deal 6 + Attack damage. Draw 1 card.` */
export function describeCalls(calls: readonly OpCall[], registry: Registry, show: ShowAmount = formulaText): string {
  return calls.map((call) => `${getOp(registry, call.op)?.describe(call, show, registry) ?? call.op}.`).join(' ');
}

/** What a caller shows separately, and how to mark live numbers (e.g. to colour them by kind). */
export interface TextOptions {
  charge?: boolean;
  keywords?: boolean;
  mark?: (text: string, value?: 'damage' | 'shield') => string;
}

/**
 * Card text with formulas shown as written: keywords, then the authored template or text
 * generated from the effects, then the ultimate charge (unless the caller shows them separately).
 */
export function describeCard(def: CardDef, registry: Registry, show: ShowAmount = formulaText, options: TextOptions = {}): string {
  const keywords = options.keywords === false ? [] : (def.keywords ?? []).map((k) => `${titleCase(k)}.`);
  const body = def.text ? renderTemplate(def.text, def, show) : describeCalls(def.effects, registry, show);
  const charge = options.charge === false ? '' : describeCalls(chargeOf(def), registry, show);
  return [...keywords, body, charge].filter(Boolean).join(' ');
}

/** Live numbers for one party member: her stats and outgoing modifiers, no target yet. */
export function showFor(state: CombatState, owner: EntityId, registry: Registry, mark?: TextOptions['mark']): ShowAmount {
  const ctx = { source: owner, owner };
  return (f, value, status) => {
    const text = String(value ? pipeline(value, f, state, ctx, registry, undefined, status) : Math.floor(evaluate(f, state, ctx, registry)));
    return mark ? mark(text, value === 'stacks' || value === 'heal' ? undefined : value) : text;
  };
}

/** A formula as a number plus multiples of what the fight decides: `10 + 6 × Essence` is { n: 10, terms: [['Essence', 6]] }. */
interface Linear {
  n: number;
  terms: [string, number][];
}

/**
 * Numbers for a character outside combat, as a card reward shows them: a formula that reads only
 * numbers and her stats shows its value, and one that also depends on the fight shows her numbers
 * with the rest as written, so 267% of Attack 3 plus 200% of it per Essence reads `8 + 6 × Essence`.
 * Outside a fight no card has been played this turn, so a count of cards played is 0.
 */
export function showStats(stats: CharacterDef['stats'], mark?: TextOptions['mark']): ShowAmount {
  const linear = (f: Formula): Linear | undefined => {
    if (typeof f === 'number') return { n: f, terms: [] };
    if ('stat' in f) return { n: stats[f.stat], terms: [] };
    if ('playedThisTurn' in f) return { n: 0, terms: [] };
    if ('add' in f) {
      const parts = f.add.map(linear);
      if (parts.some((p) => !p)) return undefined;
      return { n: parts.reduce((a, p) => a + p!.n, 0), terms: parts.flatMap((p) => p!.terms) };
    }
    if ('mul' in f) {
      const parts = f.mul.map(linear);
      // Only one factor may depend on the fight; a product of two is shown as written.
      if (parts.some((p) => !p) || parts.filter((p) => p!.terms.length > 0).length > 1) return undefined;
      const k = parts.filter((p) => p!.terms.length === 0).reduce((a, p) => a * p!.n, 1);
      const open = parts.find((p) => p!.terms.length > 0);
      return open ? { n: open.n * k, terms: open.terms.map(([t, c]) => [t, c * k]) } : { n: k, terms: [] };
    }
    return { n: 0, terms: [[formulaText(f), 1]] };
  };
  const num = (x: number) => String(Math.floor(x + 1e-9));
  return (f, kind) => {
    const v = linear(f);
    if (!v) return formulaText(f);
    const parts = [...(v.n !== 0 || v.terms.length === 0 ? [num(v.n)] : []), ...v.terms.map(([t, c]) => (Math.abs(c - 1) < 1e-9 ? t : `${num(c)} × ${t}`))];
    const text = parts.join(' + ');
    return mark ? mark(text, kind === 'stacks' || kind === 'heal' ? undefined : kind) : text;
  };
}

/** Card text with live numbers for this card in this state (`Deal 9 damage.`). */
export function describeCardLive(card: CardInstance, state: CombatState, registry: Registry, options: TextOptions = {}): string {
  const def = registry.cards[card.card];
  return def ? describeCard(def, registry, showFor(state, card.owner, registry, options.mark), options) : card.card;
}

/** A member's passive and ultimate text with live numbers. */
export function describeKit(state: CombatState, member: EntityId, registry: Registry) {
  const m = state.members.find((x) => x.id === member);
  const def = m ? characterOf(m, registry) : undefined;
  const show = showFor(state, member, registry);
  const passive = def?.passive?.text ? renderTemplate(def.passive.text, def.passive, show) : undefined;
  const upgraded = m?.transcended ? def?.ultimate?.transcended : undefined;
  const ultimate = upgraded ? renderTemplate(upgraded.text, upgraded, show) : def?.ultimate ? renderTemplate(def.ultimate.text, def.ultimate, show) : undefined;
  return { passive, ultimate };
}

/** A character's passive and ultimate text outside combat, with the numbers her stats fix. */
export function describeCharacter(def: CharacterDef) {
  const show = showStats(def.stats);
  const { passive, ultimate } = def;
  return {
    passive: passive?.text ? renderTemplate(passive.text, passive, show) : undefined,
    ultimate: ultimate ? renderTemplate(ultimate.text, ultimate, show) : undefined,
    transcended: ultimate?.transcended ? renderTemplate(ultimate.transcended.text, ultimate.transcended, show) : undefined,
  };
}

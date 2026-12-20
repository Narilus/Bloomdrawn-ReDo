import { z } from 'zod';
import type { CardSlot, Keyword, Registry } from './defs.ts';
import { characterOf } from './dupes.ts';
import type { OpContext } from './operation.ts';
import { isAlive, PARTY, type CardInstance, type CombatState, type StatusStack } from './state.ts';

/** A typed amount expression. JSON data, never strings or eval. */
export type Formula =
  | number
  | { stat: StatName }
  | { resource: string }
  | { add: Formula[] }
  | { mul: Formula[] }
  | { handSize: true }
  /** Cards in hand with this keyword. */
  | { handCount: Keyword }
  /** Turns held, summed over cards in hand with this keyword. */
  | { heldTurns: Keyword }
  /** Stacks of a status on the source (the bearer, for a status's own triggers) that have taken hold. */
  | { stacks: string }
  /** Stacks of a status on the chosen target. */
  | { targetStacks: string }
  | { manaSpent: true }
  | { playedThisTurn: CardSlot }
  | { turn: true }
  | { consumed: true }
  /** A share of the party's current or max HP, so costs scale with a levelled team (owner, 19 Oct). */
  | { percent: number; of: PartyHp }
  /** The party's average of a stat, from fielded stats (Rapture's starting potency). */
  | { partyStat: StatName }
  /** The smallest of its terms. */
  | { min: Formula[] }
  /** Its term rounded down (Sacrifice keeping half its stacks). */
  | { floor: Formula }
  /** The amount on the event that woke a trigger (the Embryo just consumed). */
  | { eventAmount: true }
  | { eventHpLost: true }
  /** The cleanups the card resolving was held through before it was played. */
  | { cardHeld: true }
  /** Mana owed to next turn's refill. */
  | { manaDebt: true }
  /** Living enemies holding any of these statuses (Bleed or Poison). */
  | { enemiesWith: string[] }
  /** Enemies the card or ultimate resolving has defeated so far. */
  | { defeated: true }
  /** HP the party lost since the last enemy phase began, net of heals, never below 0. */
  | { hpLost: true };

export type PartyHp = 'hp' | 'maxHp';

export type StatName = 'hp' | 'attack' | 'defense';

export const add = (...terms: Formula[]): Formula => ({ add: terms });
export const mul = (...terms: Formula[]): Formula => ({ mul: terms });
export const stat = (name: StatName): Formula => ({ stat: name });
export const resource = (id: string): Formula => ({ resource: id });
export const handSize = (): Formula => ({ handSize: true });
export const handCount = (keyword: Keyword): Formula => ({ handCount: keyword });
export const heldTurns = (keyword: Keyword): Formula => ({ heldTurns: keyword });
export const stacks = (status: { id: string } | string): Formula => ({ stacks: typeof status === 'string' ? status : status.id });
export const targetStacks = (status: { id: string }): Formula => ({ targetStacks: status.id });
export const manaSpent = (): Formula => ({ manaSpent: true });
/** Cards of a kit slot played this turn before the one resolving: `playedThisTurn('strike')`. */
export const playedThisTurn = (slot: CardSlot): Formula => ({ playedThisTurn: slot });
export const turn = (): Formula => ({ turn: true });
/** The amount the enclosing ifConsume just spent. */
export const consumed = (): Formula => ({ consumed: true });
/** `percent`% of the party's current (`hp`) or max HP, before rounding down. */
export const percentOf = (percent: number, of: PartyHp): Formula => ({ percent, of });
export const partyStat = (name: StatName): Formula => ({ partyStat: name });
export const min = (...terms: Formula[]): Formula => ({ min: terms });
export const floor = (term: Formula): Formula => ({ floor: term });
export const eventAmount = (): Formula => ({ eventAmount: true });
/** The HP the event's damage took: its amount less what Shield absorbed. */
export const eventHpLost = (): Formula => ({ eventHpLost: true });
export const cardHeld = (): Formula => ({ cardHeld: true });
export const manaDebtOwed = (): Formula => ({ manaDebt: true });
export const enemiesWith = (...statuses: string[]): Formula => ({ enemiesWith: statuses });
export const defeated = (): Formula => ({ defeated: true });
export const hpLost = (): Formula => ({ hpLost: true });
export const shareOf = (f: { percent: number; of: PartyHp }, party: Record<PartyHp, number>): number => (party[f.of] * f.percent) / 100;

export const formulaSchema: z.ZodType<Formula> = z.lazy(() =>
  z.union([
    z.number(),
    z.strictObject({ stat: z.enum(['hp', 'attack', 'defense']) }),
    z.strictObject({ resource: z.string().min(1) }),
    z.strictObject({ add: z.array(formulaSchema).min(1) }),
    z.strictObject({ mul: z.array(formulaSchema).min(1) }),
    z.strictObject({ handSize: z.literal(true) }),
    z.strictObject({ handCount: z.enum(['retain', 'ritual', 'exhaust', 'fleeting']) }),
    z.strictObject({ heldTurns: z.enum(['retain', 'ritual', 'exhaust', 'fleeting']) }),
    z.strictObject({ stacks: z.string().min(1) }),
    z.strictObject({ targetStacks: z.string().min(1) }),
    z.strictObject({ manaSpent: z.literal(true) }),
    z.strictObject({ playedThisTurn: z.enum(['strike', 'defense', 'transcend', 'flavourA', 'flavourB']) }),
    z.strictObject({ turn: z.literal(true) }),
    z.strictObject({ consumed: z.literal(true) }),
    z.strictObject({ percent: z.number().positive(), of: z.enum(['hp', 'maxHp']) }),
    z.strictObject({ partyStat: z.enum(['hp', 'attack', 'defense']) }),
    z.strictObject({ min: z.array(formulaSchema).min(1) }),
    z.strictObject({ floor: formulaSchema }),
    z.strictObject({ eventAmount: z.literal(true) }),
    z.strictObject({ eventHpLost: z.literal(true) }),
    z.strictObject({ cardHeld: z.literal(true) }),
    z.strictObject({ manaDebt: z.literal(true) }),
    z.strictObject({ enemiesWith: z.array(z.string().min(1)).min(1) }),
    z.strictObject({ defeated: z.literal(true) }),
    z.strictObject({ hpLost: z.literal(true) }),
  ]),
);

/** Reads owner stats, pooled resources, the hand, status stacks (the source's or the target's), Mana spent, the turn, party HP and the amount just consumed. */
export function evaluate(f: Formula, state: CombatState, ctx: OpContext, registry: Registry): number {
  if (typeof f === 'number') return f;
  if ('stat' in f) {
    const member = state.members.find((m) => m.id === ctx.owner);
    return member ? (characterOf(member, registry)?.stats[f.stat] ?? 0) : 0;
  }
  if ('resource' in f) return state.resources[f.resource] ?? 0;
  if ('add' in f) return f.add.reduce<number>((sum, t) => sum + evaluate(t, state, ctx, registry), 0);
  if ('mul' in f) return f.mul.reduce<number>((product, t) => product * evaluate(t, state, ctx, registry), 1);
  if ('min' in f) return Math.min(...f.min.map((t) => evaluate(t, state, ctx, registry)));
  // The allowance keeps a product that is whole on paper whole after floating-point error, as `floorAmount` does.
  if ('floor' in f) return Math.floor(evaluate(f.floor, state, ctx, registry) + 1e-9);
  if ('eventAmount' in f) return ctx.event?.amount ?? 0;
  if ('eventHpLost' in f) return Math.max(0, (ctx.event?.amount ?? 0) - (ctx.event?.absorbed ?? 0));
  if ('cardHeld' in f) return ctx.held ?? 0;
  if ('manaDebt' in f) return state.manaDebt;
  if ('enemiesWith' in f) return state.enemies.filter((e) => isAlive(e) && e.statuses.some((s) => f.enemiesWith.includes(s.status) && held(s) > 0)).length;
  if ('defeated' in f) return ctx.dead === undefined ? 0 : fallen(state) - ctx.dead;
  if ('hpLost' in f) return Math.max(0, (state.party.hpMark ?? state.party.hp) - state.party.hp);
  if ('handSize' in f) return state.piles.hand.length;
  if ('handCount' in f) return withKeyword(state, registry, f.handCount).length;
  if ('heldTurns' in f) return withKeyword(state, registry, f.heldTurns).reduce((sum, c) => sum + (c.held ?? 0), 0);
  if ('stacks' in f) {
    // The party and its members share one set of statuses.
    const party = ctx.source === PARTY || state.members.some((m) => m.id === ctx.source);
    const statuses = party ? state.party.statuses : state.enemies.find((e) => e.id === ctx.source)?.statuses;
    return held(statuses?.find((s) => s.status === f.stacks));
  }
  if ('targetStacks' in f) return held(state.enemies.find((e) => e.id === ctx.target)?.statuses.find((s) => s.status === f.targetStacks));
  if ('manaSpent' in f) return state.manaSpent;
  if ('playedThisTurn' in f) return (state.playedThisTurn ?? []).filter((id) => registry.cards[id]?.slot === f.playedThisTurn).length;
  if ('turn' in f) return state.turn;
  if ('percent' in f) return shareOf(f, state.party);
  if ('partyStat' in f) {
    const stats = state.members.map((m) => characterOf(m, registry)?.stats[f.partyStat] ?? 0);
    return stats.reduce((a, b) => a + b, 0) / Math.max(1, stats.length);
  }
  return ctx.consumed ?? 0;
}

/**
 * Stacks that have taken hold: those an enemy applied in the enemy turn wait for it to end (owner,
 * 20 Oct), so a Sermon before a Lash in the same turn leaves the Lash as shown.
 */
const held = (s: StatusStack | undefined): number => (s ? s.stacks - (s.pending ?? 0) : 0);

/** Enemies that have fallen this fight (the fallen stay in `enemies`). */
export const fallen = (state: CombatState): number => state.enemies.filter((e) => !isAlive(e)).length;

/** Cards in hand with a keyword. Ritual implies Retain. */
export function withKeyword(state: CombatState, registry: Registry, keyword: Keyword) {
  return state.piles.hand.filter((c) => hasKeyword(cardKeywords(c, registry), keyword));
}

export const hasKeyword = (keywords: readonly Keyword[] | undefined, keyword: Keyword): boolean =>
  !!keywords?.includes(keyword) || (keyword === 'retain' && !!keywords?.includes('ritual'));

/** A card's keywords: its card's, plus any a created copy was given. */
export const cardKeywords = (card: CardInstance, registry: Registry): Keyword[] => [...(registry.cards[card.card]?.keywords ?? []), ...(card.keywords ?? [])];

export const titleCase = (id: string): string => id.charAt(0).toUpperCase() + id.slice(1);

/** Generated text for a formula: `6 + Attack`, `2 × (1 + Essence)`. */
export function formulaText(f: Formula): string {
  if (typeof f === 'number') return String(f);
  if ('stat' in f) return titleCase(f.stat === 'hp' ? 'HP' : f.stat);
  if ('resource' in f) return titleCase(f.resource);
  if ('add' in f) return f.add.map(formulaText).join(' + ');
  if ('mul' in f) return f.mul.map((t) => (typeof t === 'object' && 'add' in t ? `(${formulaText(t)})` : formulaText(t))).join(' × ');
  if ('handSize' in f) return 'cards in hand';
  if ('handCount' in f) return `${titleCase(f.handCount)}s in hand`;
  if ('heldTurns' in f) return `turns your ${titleCase(f.heldTurns)}s have been held`;
  if ('stacks' in f) return titleCase(f.stacks.replace(/^status\./, ''));
  if ('targetStacks' in f) return `its ${titleCase(f.targetStacks.replace(/^status\./, ''))}`;
  if ('manaSpent' in f) return 'the Mana spent this turn';
  if ('playedThisTurn' in f) return `${f.playedThisTurn === 'strike' ? 'Strikes' : f.playedThisTurn === 'defense' ? 'Defenses' : `${titleCase(f.playedThisTurn)} cards`} played this turn`;
  if ('turn' in f) return 'the turn number';
  if ('percent' in f) return `${f.percent}% of the party's ${f.of === 'hp' ? 'current' : 'max'} HP`;
  if ('partyStat' in f) return `the party's average ${titleCase(f.partyStat === 'hp' ? 'HP' : f.partyStat)}`;
  if ('min' in f) return `the least of ${f.min.map(formulaText).join(', ')}`;
  if ('floor' in f) return `${formulaText(f.floor)}, rounded down`;
  if ('eventAmount' in f) return 'the amount';
  if ('eventHpLost' in f) return 'the HP lost';
  if ('cardHeld' in f) return 'turns it was held';
  if ('manaDebt' in f) return 'Mana owed';
  if ('enemiesWith' in f) return `enemies with ${f.enemiesWith.map((s) => titleCase(s.replace(/^status\./, ''))).join(' or ')}`;
  if ('defeated' in f) return 'enemies it defeated';
  if ('hpLost' in f) return 'the HP the party lost since your last turn';
  return 'the amount consumed';
}

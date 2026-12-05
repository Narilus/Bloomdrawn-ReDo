import type { Registry, Wielded } from '../../src/engine/index.ts';
import { ASCENSIONS, MAX_LEVEL } from '../../src/game/levels.ts';
import type { Setup } from './play.ts';

// The builds and targets M6.12 measures against (owner, 5 Dec; PLAN.md, DECISIONS.md), shared by
// the depth model, Trials, whole runs and weapons. A measuring tool, not a test.

export type Party = Omit<Setup, 'ultimates'>;

const PAIRS = {
  flesh: ['maelia', 'virelle'],
  rapture: ['agathe', 'isadora'],
  spirit: ['anthe', 'kibane'],
  unbound: ['leonora', 'hester'],
} as const;
const pairing = (a: keyof typeof PAIRS, b: keyof typeof PAIRS): Party => ({
  name: `${a[0]!.toUpperCase()}${a.slice(1)} + ${b[0]!.toUpperCase()}${b.slice(1)}`,
  party: [...PAIRS[a], ...PAIRS[b]],
});

/**
 * The starters, then every pairing of two Domains, both of each Domain's characters in it (owner,
 * 5 Dec: a team built from the starters isn't synergistic, so the limited characters' pairings
 * measure balance better).
 */
export const PARTIES: Party[] = [
  { name: 'Starters', party: ['agathe', 'maelia', 'anthe', 'leonora'] },
  pairing('flesh', 'unbound'),
  pairing('rapture', 'unbound'),
  pairing('spirit', 'unbound'),
  pairing('rapture', 'flesh'),
  pairing('spirit', 'rapture'),
  pairing('flesh', 'spirit'),
];

export interface Build {
  name: string;
  /** Averaged over these parties. */
  parties: Party[];
  ultimates: boolean;
  dupes: number;
  /** Each member wields her own signature weapon at +0. */
  signatures: boolean;
}

/**
 * Party level equal to depth (40 at most), every ascension due made, P0, no weapons, over the
 * starters and the six pairings. It fires ultimates, as even a low-skill player does with gauges carried through a run (owner, 5 Dec).
 */
export const AVERAGE: Build = { name: 'Average', parties: PARTIES, ultimates: true, dupes: 0, signatures: false };
/** The same at P2 with ultimates fired and signature weapons at +0, over the six pairings (owner, 5 Dec). */
export const STRONG: Build = { name: 'Strong', parties: PARTIES.slice(1), ultimates: true, dupes: 2, signatures: true };

export const partyLevel = (depth: number) => Math.min(depth, MAX_LEVEL);

/** Ascensions made at a level: every gate at or below it, or with `behind`, not yet the one at exactly this level. */
export function ascensionsAt(level: number, behind = false): number {
  const due = ASCENSIONS.filter((a) => a.at <= level).length;
  return behind && ASCENSIONS.some((a) => a.at === level) ? due - 1 : due;
}

/** Whether a level is an ascension gate, where a party may not have ascended yet. */
export const isGate = (level: number) => ASCENSIONS.some((a) => a.at === level);

export function signatureOf(registry: Registry, character: string): string {
  const weapon = Object.values(registry.weapons).find((w) => w.signature === character);
  if (!weapon) throw new Error(`${character} has no signature weapon.`);
  return weapon.id;
}

/** The weapons a build's party wields, in party order, or undefined for none. */
export const weaponsOf = (registry: Registry, build: Build, party: readonly string[]): Wielded[] | undefined =>
  build.signatures ? party.map((c) => ({ weapon: signatureOf(registry, c) })) : undefined;

export type Tier = 'normal' | 'elite' | 'boss';
type Range = readonly [number, number];

/** The agreed ranges (owner, 5 Dec). Worst turn and HP lost are shares of party HP, judged on the Average build. */
export const TARGETS: Record<Tier, { turns: { average: Range; strong: Range }; worst: Range; lost: Range }> = {
  normal: { turns: { average: [2, 3], strong: [1, 1.5] }, worst: [0.1, 0.25], lost: [0.05, 0.1] },
  elite: { turns: { average: [5, 6], strong: [2, 3] }, worst: [0.3, 0.45], lost: [0.15, 0.25] },
  boss: { turns: { average: [10, 12], strong: [4, 5] }, worst: [0.4, 0.6], lost: [0.3, 0.5] },
};

/** A value with ▲ above its range or ▼ below it. */
export const marked = (text: string, value: number, range: Range | undefined) =>
  range === undefined ? text : value > range[1] + 1e-9 ? `${text}▲` : value < range[0] - 1e-9 ? `${text}▼` : text;

export const pct = (share: number) => `${Math.round(share * 100)}%`;

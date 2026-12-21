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

/** A character's signature weapon. */
export const signatureOf = (registry: Registry, character: string): string | undefined =>
  Object.values(registry.weapons).find((w) => w.signature === character)?.id;

/** The weapons a build's party wields, in party order (null for a member with no signature yet), or undefined for none. */
export function weaponsOf(registry: Registry, build: Build, party: readonly string[]): (Wielded | null)[] | undefined {
  if (!build.signatures) return undefined;
  return party.map((c) => {
    const weapon = signatureOf(registry, c);
    return weapon ? { weapon } : null;
  });
}

/** A build with only the teams whose name contains one of these, comma-separated (all if empty). */
export function onlyTeams(build: Build, teams: string): Build {
  const wanted = teams.split(',').filter(Boolean);
  return wanted.length ? { ...build, parties: build.parties.filter((p) => wanted.some((w) => p.name.includes(w))) } : build;
}

/** The survival kits' healers (owner, 9 Dec), one per Domain. */
const HEALERS: Record<keyof typeof PAIRS, string> = { flesh: 'ottilie', rapture: 'perpetua', spirit: 'yue', unbound: 'marguerite' };
const titled = (id: string) => id[0]!.toUpperCase() + id.slice(1);

/**
 * Three of a Domain and a flex (owner, 12 Dec: a healer is measured beside her Domain, not in place of
 * one of it): the Domain's pair and its healer, with each of the other Domains' six characters as the
 * fourth. `domains` is comma-separated, or `all`.
 */
export function trios(domains: string): Party[] {
  const wanted = (domains === 'all' ? Object.keys(PAIRS) : domains.split(',').filter(Boolean)) as (keyof typeof PAIRS)[];
  return wanted.flatMap((domain) => {
    const flex = Object.entries(PAIRS).flatMap(([d, pair]) => (d === domain ? [] : pair));
    return flex.map((fourth) => ({ name: `${titled(domain)} ×3 + ${titled(fourth)}`, party: [...PAIRS[domain], HEALERS[domain], fourth] }));
  });
}

/**
 * The Flesh battery measured (owner, 17 Dec; docs/notes/battery-kit.md): Flesh's three with each of
 * the other Domains' six as the fourth, first with Ottilie as the third and then with the battery,
 * and the pure Flesh four.
 */
export function battery(): Party[] {
  const flex = Object.entries(PAIRS).flatMap(([d, pair]) => (d === 'flesh' ? [] : pair));
  return [
    ...flex.map((fourth) => ({ name: `Flesh ×3 + ${titled(fourth)} (Ottilie)`, party: [...PAIRS.flesh, 'ottilie', fourth] })),
    ...flex.map((fourth) => ({ name: `Flesh ×3 + ${titled(fourth)} (Naftita)`, party: [...PAIRS.flesh, 'naftita', fourth] })),
    { name: 'Pure Flesh', party: [...PAIRS.flesh, 'ottilie', 'naftita'] },
  ];
}

/** The quartet kits (owner, 20 Dec; docs/notes/quartet-kits.md): each Domain's fourth. */
const FOURTHS: Partial<Record<keyof typeof PAIRS, string>> = { rapture: 'faustina', spirit: 'lian', unbound: 'beatrix' };

/**
 * The quartet kits measured (owner, 20 Dec; docs/notes/quartet-kits.md): every Domain's pure four,
 * Pure Rapture again with a player that never spends Tentacles, then for each new character her
 * Domain's pair with each of the other Domains' six as the fourth, first with the Domain's healer as
 * the third and then with her.
 */
export function quartets(): Party[] {
  const domains = Object.keys(PAIRS) as (keyof typeof PAIRS)[];
  const pure = (d: keyof typeof PAIRS) => [...PAIRS[d], HEALERS[d], d === 'flesh' ? 'naftita' : FOURTHS[d]!];
  return [
    ...domains.map((d) => ({ name: `Pure ${titled(d)}`, party: pure(d) })),
    { name: 'Rapture ×4, Tentacles kept', party: pure('rapture'), spare: 'tentacles' },
    ...domains.flatMap((d) => {
      const fourth = FOURTHS[d];
      if (!fourth) return [];
      const flex = Object.entries(PAIRS).flatMap(([other, pair]) => (other === d ? [] : pair));
      return [
        ...flex.map((f) => ({ name: `${titled(d)} ×3 + ${titled(f)} (${titled(HEALERS[d])})`, party: [...PAIRS[d], HEALERS[d], f] })),
        ...flex.map((f) => ({ name: `${titled(d)} ×3 + ${titled(f)} (${titled(fourth)})`, party: [...PAIRS[d], fourth, f] })),
      ];
    }),
  ];
}

/**
 * Sabina measured (owner, 20 Dec; docs/notes/sabina-kit.md):
 * Pure Rapture with Faustina and with Sabina as the fourth, then Rapture's pair with each of the other
 * Domains' six as the fourth, first with the Domain's healer as the third and then with Sabina.
 */
export function sabina(): Party[] {
  const flex = Object.entries(PAIRS).flatMap(([other, pair]) => (other === 'rapture' ? [] : pair));
  return [
    { name: 'Pure Rapture (Faustina)', party: [...PAIRS.rapture, HEALERS.rapture, 'faustina'] },
    { name: 'Pure Rapture (Sabina)', party: [...PAIRS.rapture, HEALERS.rapture, 'sabina'] },
    ...flex.map((f) => ({ name: `Rapture ×3 + ${titled(f)} (${titled(HEALERS.rapture)})`, party: [...PAIRS.rapture, HEALERS.rapture, f] })),
    ...flex.map((f) => ({ name: `Rapture ×3 + ${titled(f)} (Sabina)`, party: [...PAIRS.rapture, 'sabina', f] })),
  ];
}

/**
 * Aranea measured (docs/notes/aranea-kit.md, staged in src/content/upcoming/): Pure Spirit with Lian
 * and with Aranea as the fourth, then Spirit's pair with each of the other Domains' six as the fourth,
 * first with the Domain's healer as the third and then with Aranea. Her teams are played twice, by the
 * simple player and by the sequence-aware one (tools/lab/play.ts, lookahead), as her note asks.
 */
export function aranea(): Party[] {
  const flex = Object.entries(PAIRS).flatMap(([other, pair]) => (other === 'spirit' ? [] : pair));
  const hers = [
    { name: 'Pure Spirit (Aranea)', party: [...PAIRS.spirit, HEALERS.spirit, 'aranea'] },
    ...flex.map((f) => ({ name: `Spirit ×3 + ${titled(f)} (Aranea)`, party: [...PAIRS.spirit, 'aranea', f] })),
  ];
  return [
    { name: 'Pure Spirit (Lian)', party: [...PAIRS.spirit, HEALERS.spirit, 'lian'] },
    ...flex.map((f) => ({ name: `Spirit ×3 + ${titled(f)} (${titled(HEALERS.spirit)})`, party: [...PAIRS.spirit, HEALERS.spirit, f] })),
    ...hers,
    ...hers.map((t) => ({ ...t, name: t.name.replace('(Aranea)', '(Aranea, sequence-aware)'), lookahead: true })),
  ];
}

/**
 * A build with characters swapped into its teams, `new=old` pairs separated by commas
 * (`ottilie=maelia`): the survival kits measured in place of a teammate (9 Dec). A team without
 * the one swapped out is left as it was; a team that changed is named with who joined.
 */
export function withSwaps(build: Build, swaps: string): Build {
  const pairs = swaps.split(',').filter(Boolean).map((s) => s.split('=') as [string, string]);
  if (pairs.length === 0) return build;
  const parties = build.parties.map((p) => {
    const joined = pairs.filter(([, out]) => p.party.includes(out));
    if (joined.length === 0) return p;
    const party = p.party.map((id) => pairs.find(([, out]) => out === id)?.[0] ?? id);
    return { ...p, party, name: `${p.name} (${joined.map(([inn]) => inn[0]!.toUpperCase() + inn.slice(1)).join(', ')})` };
  });
  return { ...build, parties };
}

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

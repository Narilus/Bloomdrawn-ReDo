// Trials (M6.12; owner, 5 Dec): each Domain's Trial boss at each tier's level, fought as a Trial is
// (full HP, empty gauges, no relics), by the Average and Strong builds (tools/lab/builds.ts) with a
// party that can die. At Tiers 1–3 the Average build is also played before the ascension the tier pays
// for. Each cell: wins · turns to win · worst turn before Shield · HP lost after Shield.
// Targets: Tier 1 8–10 turns, a real challenge but winnable; Tiers 2–4 like a run Boss (10–12 turns,
// big hits 40–60%); Tier 5 for Strong builds (10–12 turns). A measuring tool, not a test.
// Run `npm run lab:trials -- [--seeds 5] [--scale <enemy>=<factor>,…]` (tools/lab/variants.ts).
import { parseArgs } from 'node:util';
import { TRIALS } from '../../src/content/trials.ts';
import { TRIAL_TIERS } from '../../src/game/trials.ts';
import { AVERAGE, ascensionsAt, isGate, marked, partyLevel, pct, STRONG, weaponsOf, type Build } from './builds.ts';
import { encounterFight, mean } from './play.ts';
import { loadRegistry } from './registry.ts';
import { withScale } from './variants.ts';

const { values } = parseArgs({ options: { seeds: { type: 'string', default: '5' }, scale: { type: 'string', default: '' } } });
const SEEDS = Number(values.seeds);
const MAX_TURNS = 30;
const registry = withScale(await loadRegistry(), values.scale);

/** Turns to win by tier: Tier 1 8–10, then like a run Boss. */
const turnsTarget = (tier: number) => (tier === 1 ? ([8, 10] as const) : ([10, 12] as const));

function measure(build: Build, encounter: string, tier: number, behind: boolean): string {
  const level = TRIAL_TIERS[tier - 1]!.level;
  const own = partyLevel(level);
  const enemies = registry.encounters[encounter]!.enemies;
  const runs = build.parties.flatMap((p) => {
    const weapons = weaponsOf(registry, build, p.party);
    return Array.from({ length: SEEDS }, (_, i) =>
      encounterFight(i + 1, { ...p, ultimates: build.ultimates }, registry, enemies, {
        level: own,
        ascensions: ascensionsAt(own, behind),
        dupes: build.dupes,
        enemyLevel: level,
        maxTurns: MAX_TURNS,
        ...(weapons && { weapons }),
      }),
    );
  });
  const won = runs.filter((r) => r.won);
  // Tier 5 is judged on the Strong build, Tiers 1–4 on the Average build.
  const judged = tier === 5 ? build === STRONG : build === AVERAGE;
  const turns = won.length === 0 ? '—' : marked(mean(won.map((r) => r.turns)).toFixed(1), mean(won.map((r) => r.turns)), judged ? turnsTarget(tier) : undefined);
  const worst = mean(runs.map((r) => r.worst));
  return `${won.length}/${runs.length} · ${turns} · ${marked(pct(worst), worst, judged ? [0.4, 0.6] : undefined)} · ${pct(mean(runs.map((r) => r.lost)))}`;
}

console.log(`\n## Trials (${SEEDS} seeds a party; Average over ${AVERAGE.parties.length} parties, Strong over ${STRONG.parties.length})\n`);
console.log('Each cell: wins · turns to win · worst turn before Shield · HP lost after Shield. ▲ and ▼ mark Tier 1 8–10 turns, Tiers 2–5 10–12, big hits 40–60% (Average at Tiers 1–4, Strong at Tier 5).\n');
console.log('| Boss | Tier (level) | Average | Average, not yet ascended | Strong |');
console.log('|---|---|---:|---:|---:|');
for (const { encounter } of TRIALS) {
  TRIAL_TIERS.forEach(({ level }, i) => {
    const tier = i + 1;
    const behind = isGate(level) ? measure(AVERAGE, encounter, tier, true) : '';
    console.log(`| ${registry.encounters[encounter]!.id.replace('encounter.', '')} | ${tier} (${level}) | ${measure(AVERAGE, encounter, tier, false)} | ${behind} | ${measure(STRONG, encounter, tier, false)} |`);
  });
}

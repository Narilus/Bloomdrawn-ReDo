// Whole runs (M6.12; owner, 5 Dec): a Labyrinth run from the entrance to the Boss at a depth, with
// HP, gauges, relics and the run deck carried, the Bloom clock scaling fights, Camps, Shops, Events,
// Symptoms and Bloom nodes, for the Average and Strong builds (tools/lab/builds.ts) at party level
// equal to the depth (40 at most). The explorer is the golden replay's (src/app/expedition.test.ts):
// it stops on every fight and choice it finds, buys the cheapest relics first, mends and removes the
// first Curse in the deck when it can afford them, at a Camp purges a Curse, else rests when hurt,
// else keeps Vigil, else keeps it for later, takes the first open Event choice and the first card
// offered, and cycles a Bloom node's choices; it explores until the Bloom reaches `--linger`
// (Flowering by default), then heads for the Boss. Fights are played by the lab's simple player,
// which blocks shown damage first (`--plain` to not).
// Targets at a depth equal to party level: Average wins 60–80%, Strong 90% or more; at Depths 45–50,
// Average about 35% and Strong about 60%. A measuring tool, not a test.
// Also reports ultimates fired per fight, by normal, elite and Boss fights (the Flesh battery, 17 Dec).
// Run `npm run lab:run -- [--seeds 5] [--depths 1,10,20,30,40,45,50] [--linger flowering] [--behind] [--plain] [--teams Spirit,Starters] [--scale <enemy>=<factor>,…] [--swap ottilie=maelia] [--trios all] [--battery] [--quartet] [--sabina] [--aranea]`.
import { parseArgs } from 'node:util';
import { apply, startCombat, type CombatState, type Registry, type Wielded } from '../../src/engine/index.ts';
import { reached, stageOf, type BloomStage } from '../../src/game/bloom.ts';
import { routeTo, stopsOn, visibleKind } from '../../src/game/board.ts';
import {
  buyRelic,
  canMove,
  cannotBuy,
  cannotChoose,
  cannotMend,
  cannotPurge,
  cannotRemove,
  cannotRest,
  cannotVigil,
  chooseBloom,
  chooseEvent,
  chooseExpeditionCard,
  chooseExpeditionRelic,
  closeOutcome,
  cursesInDeck,
  eventHere,
  expeditionFight,
  expeditionMaxHp,
  finishExpeditionFight,
  leaveTile,
  M3_EXPEDITION,
  mend,
  move,
  onBloomNode,
  purge,
  removeCard,
  rest,
  shopHere,
  startExpedition,
  takeSymptom,
  vigil,
  type Expedition,
  type Growth,
} from '../../src/game/expedition.ts';
import { AVERAGE, aranea, ascensionsAt, battery, isGate, partyLevel, pct, quartets, sabina, STRONG, trios, weaponsOf, withSwaps, type Build, type Party } from './builds.ts';
import { choose, mean } from './play.ts';
import { loadRegistry } from './registry.ts';
import { withScale } from './variants.ts';

const { values } = parseArgs({
  options: {
    seeds: { type: 'string', default: '5' },
    depths: { type: 'string', default: '1,10,20,30,40,45,50' },
    linger: { type: 'string', default: 'flowering' },
    behind: { type: 'boolean', default: false },
    // The player before 5 Dec, which never blocked first.
    plain: { type: 'boolean', default: false },
    // Only teams whose name contains one of these, comma-separated (tools/lab/builds.ts).
    teams: { type: 'string', default: '' },
    scale: { type: 'string', default: '' },
    // Characters swapped into the teams, `new=old` (tools/lab/builds.ts, withSwaps).
    swap: { type: 'string', default: '' },
    // In place of the usual teams, 3:1 teams with a survival kit's healer (tools/lab/builds.ts, trios): `all` or Domains, comma-separated.
    trios: { type: 'string', default: '' },
    // In place of the usual teams, the Flesh battery's (tools/lab/builds.ts, battery).
    battery: { type: 'boolean', default: false },
    // In place of the usual teams, the quartet kits' (tools/lab/builds.ts, quartets).
    quartet: { type: 'boolean', default: false },
    // In place of the usual teams, Sabina's (tools/lab/builds.ts, sabina).
    sabina: { type: 'boolean', default: false },
    aranea: { type: 'boolean', default: false },
  },
});
const SEEDS = Number(values.seeds);
const DEPTHS = values.depths.split(',').map(Number);
const LINGER = values.linger as BloomStage;
const BLOCKS = !values.plain;
/** A fight still going after this many turns counts as lost. */
const MAX_TURNS = 40;
const registry: Registry = withScale(await loadRegistry(), values.scale);
const BUILDS = [AVERAGE, STRONG].map((b) =>
  values.aranea
    ? { ...b, parties: aranea() }
    : values.sabina
    ? { ...b, parties: sabina() }
    : values.quartet
    ? { ...b, parties: quartets() }
    : values.battery ? { ...b, parties: battery() } : values.trios ? { ...b, parties: trios(values.trios) } : withSwaps(b, values.swap),
);

type FightKind = 'normal' | 'elite' | 'boss';

interface RunResult {
  won: boolean;
  /** Party HP at the Boss fight's start, as a share of max HP; undefined if it never got there. */
  bossHp?: number;
  /** The Bloom stage the Boss was fought at. */
  bossStage?: string;
  /** Where a lost run fell: the tile kind. */
  fell?: string;
  fights: number;
  /** HP the party healed in its fights, as a share of max HP, summed over the run. */
  healed: number;
  /** Ultimates fired in each fight, by kind (a Bloom node's fight counts as normal). */
  ultimates: Record<FightKind, number[]>;
}

function fightOut(exp: Expedition, setup: Party, ultimates: boolean, tally: { healed: number; ultimates: number }): CombatState {
  let state = startCombat(expeditionFight(exp, registry), registry).state;
  tally.ultimates = 0;
  while (state.phase !== 'ended' && state.turn <= MAX_TURNS) {
    const result = apply(state, choose(state, registry, { ...setup, ultimates, blocks: BLOCKS }) ?? { type: 'endTurn' }, registry);
    if (!result.ok) throw new Error(result.reason);
    tally.ultimates += result.events.filter((e) => e.type === 'ultimateFired').length;
    tally.healed += result.events.filter((e) => e.type === 'healed' && e.target === 'party').reduce((n, e) => n + (e.amount ?? 0), 0) / state.party.maxHp;
    state = result.state;
  }
  // A fight that never ends is lost: the party can't outlast it.
  return state.phase === 'ended' ? state : { ...state, phase: 'ended', outcome: 'defeat', party: { ...state.party, hp: 0 } };
}

/** The golden replay's choice of where to walk, but once the Bloom reaches `LINGER` the Boss comes first. */
function destination(exp: Expedition, left: Set<string>): string | undefined {
  const board = exp.board;
  const done = reached(exp.clock, LINGER);
  const wanted = (key: string): number | undefined => {
    const kind = visibleKind(board, key);
    const tile = board.tiles[key]!;
    if (kind === 'boss') return done ? 0 : 2;
    if (kind === 'unknown') return 1;
    if (kind === 'collapsing') return 3;
    if (done) return undefined;
    if (kind === 'shop' || kind === 'camp') return left.has(key) ? undefined : 0;
    return kind !== undefined && stopsOn(tile) ? 0 : undefined;
  };
  let best: { key: string; rank: number; steps: number } | undefined;
  for (const key of board.seen) {
    const rank = wanted(key);
    const steps = rank === undefined ? undefined : routeTo(board, key)?.length;
    if (rank === undefined || steps === undefined) continue;
    if (!best || rank < best.rank || (rank === best.rank && steps < best.steps)) best = { key, rank, steps };
  }
  return best?.key;
}

function playRun(seed: number, setup: Party, growth: Growth, depth: number, ultimates: boolean): RunResult {
  let exp = startExpedition(seed, setup.party, M3_EXPEDITION, registry.motifs, growth, depth);
  const left = new Set<string>();
  let blooms = 0;
  let fights = 0;
  const result: RunResult = { won: false, fights: 0, healed: 0, ultimates: { normal: [], elite: [], boss: [] } };
  const tally = { healed: 0, ultimates: 0 };
  for (let decision = 0; decision < 600 && exp.phase !== 'won' && exp.phase !== 'lost'; decision++) {
    const here = exp.board.at;
    const tile = exp.board.tiles[here]!;
    if (exp.phase === 'map' || (exp.phase === 'tile' && canMove(exp) && left.has(here))) {
      const to = destination(exp, left);
      if (to === undefined) throw new Error(`Seed ${seed}: nowhere left to walk.`);
      const steps = move(exp, to, M3_EXPEDITION, registry);
      if (!steps) throw new Error(`Seed ${seed}: no way to ${to}.`);
      exp = steps.at(-1)!;
    } else if (exp.phase === 'fight') {
      if (tile.kind === 'boss') {
        result.bossHp = exp.hp === null ? 1 : exp.hp / expeditionMaxHp(exp, registry);
        result.bossStage = stageOf(exp.clock).name;
      }
      const combat = fightOut(exp, setup, ultimates, tally);
      result.ultimates[tile.kind === 'elite' || tile.kind === 'boss' ? tile.kind : 'normal'].push(tally.ultimates);
      fights += 1;
      if (combat.outcome === 'defeat') result.fell = tile.kind;
      exp = finishExpeditionFight(exp, combat, M3_EXPEDITION, registry);
    } else if (exp.phase === 'reward') {
      exp = exp.offeredCards[0] ? chooseExpeditionCard(exp, 0) : chooseExpeditionRelic(exp, exp.offered[0] ?? null);
    } else if (exp.phase === 'outcome') {
      exp = closeOutcome(exp);
    } else if (tile.kind === 'shop') {
      for (const offer of [...shopHere(exp)!.relics].sort((a, b) => a.price - b.price)) {
        if (cannotBuy(exp, offer.relic) === undefined) exp = buyRelic(exp, offer.relic);
      }
      if (cannotMend(exp, registry) === undefined) exp = mend(exp, registry);
      // After the relics and Mend, remove the first Curse in the deck if the Obols remain (the golden
      // replay's first relic is the cheapest; this mirrors its simple, deterministic choices).
      if (cannotRemove(exp, M3_EXPEDITION, registry) === undefined) {
        const curse = cursesInDeck(exp, registry)[0];
        if (curse) exp = removeCard(exp, curse.index, M3_EXPEDITION, registry);
      }
      left.add(here);
      exp = leaveTile(exp);
    } else if (tile.kind === 'camp') {
      if (cannotPurge(exp, registry) === undefined) exp = purge(exp, 0, M3_EXPEDITION, registry);
      else if (cannotRest(exp, M3_EXPEDITION, registry) === undefined) exp = rest(exp, M3_EXPEDITION, registry);
      else if (cannotVigil(exp) === undefined) exp = vigil(exp, M3_EXPEDITION);
      else {
        left.add(here);
        exp = leaveTile(exp);
      }
    } else if (tile.kind === 'event') {
      const event = eventHere(exp, registry)!;
      exp = chooseEvent(exp, event.choices.findIndex((_, i) => cannotChoose(exp, i, M3_EXPEDITION, registry) === undefined), M3_EXPEDITION, registry);
    } else if (tile.kind === 'symptom') {
      exp = takeSymptom(exp);
    } else if (onBloomNode(exp)) {
      exp = chooseBloom(exp, (['fight', 'gamble', 'symptom'] as const)[blooms++ % 3]!, registry);
    } else throw new Error(`Seed ${seed}: stuck in ${exp.phase} on ${tile.kind}.`);
  }
  return { ...result, won: exp.phase === 'won', fights, healed: tally.healed };
}

function growthOf(build: Build, party: readonly string[], level: number, behind: boolean): Growth {
  const all = (n: number) => Object.fromEntries(party.map((id) => [id, n]));
  const weapons = weaponsOf(registry, build, party);
  return {
    levels: all(level),
    ascensions: all(ascensionsAt(level, behind)),
    dupes: Object.fromEntries(party.map((id) => [id, registry.characters[id]?.dupes?.length ? build.dupes : 0])),
    ...(weapons && { weapons: Object.fromEntries(party.flatMap((id, i) => (weapons[i] ? [[id, weapons[i]]] : []))) as Record<string, Wielded> }),
  };
}

interface TeamDepth {
  won: number;
  healed: number;
  /** Mean ultimates fired per fight of each kind, over every run's fights of that kind. */
  ultimates: Record<FightKind, number | undefined>;
  /** Share of elite fights with at least one ultimate fired. */
  eliteFired: number | undefined;
}

/** Wins by team, for the tables after the main one: build name → team name → depth. */
const byTeam = new Map<string, Map<string, Map<number, TeamDepth>>>();
const meanOrNone = (xs: number[]) => (xs.length ? mean(xs) : undefined);

function measure(build: Build, depth: number, behind: boolean) {
  const level = partyLevel(depth);
  const wanted = values.teams ? values.teams.split(',') : undefined;
  const perTeam = build.parties.filter((p) => !wanted || wanted.some((w) => p.name.includes(w))).map((p) => ({
    name: p.name,
    runs: Array.from({ length: SEEDS }, (_, i) => playRun(1000 * depth + i + 1, p, growthOf(build, p.party, level, behind), depth, build.ultimates)),
  }));
  const label = behind ? `${build.name}, not yet ascended` : build.name;
  for (const { name, runs } of perTeam) {
    const teams = byTeam.get(label) ?? new Map<string, Map<number, TeamDepth>>();
    byTeam.set(label, teams);
    const depths = teams.get(name) ?? new Map<number, TeamDepth>();
    teams.set(name, depths);
    const of = (kind: FightKind) => runs.flatMap((r) => r.ultimates[kind]);
    depths.set(depth, {
      won: runs.filter((r) => r.won).length / runs.length,
      healed: mean(runs.map((r) => r.healed)),
      ultimates: { normal: meanOrNone(of('normal')), elite: meanOrNone(of('elite')), boss: meanOrNone(of('boss')) },
      eliteFired: meanOrNone(of('elite').map((n) => (n > 0 ? 1 : 0))),
    });
  }
  const runs = perTeam.flatMap((t) => t.runs);
  const won = runs.filter((r) => r.won).length;
  const atBoss = runs.filter((r) => r.bossHp !== undefined);
  const fell = (kind: string) => runs.filter((r) => r.fell === kind).length;
  const stages = [...new Set(atBoss.map((r) => r.bossStage))].map((s) => `${s} ${atBoss.filter((r) => r.bossStage === s).length}`).join(', ');
  return `${pct(won / runs.length)} (${won}/${runs.length}) | ${atBoss.length ? pct(mean(atBoss.map((r) => r.bossHp!))) : '—'} | ${fell('fight')} / ${fell('elite')} / ${fell('bloom')} / ${fell('boss')} | ${stages} | ${mean(runs.map((r) => r.fights)).toFixed(1)} | ${pct(mean(runs.map((r) => r.healed)))}`;
}

console.log(`\n## Whole runs (${SEEDS} boards a party; explores until ${LINGER}, then heads for the Boss${BLOCKS ? '' : '; the plain player, which never blocks first'})\n`);
console.log('Targets at a depth equal to party level: Average wins 60–80%, Strong 90%+; Depths 45–50: Strong about 60%, Average about 5–15% accepted (owner, 5 Dec).\n');
console.log('| Depth | Build | Won | HP at the Boss | Fell to fight / elite / Bloom node / Boss | Stage at the Boss | Fights | Healed in fights |');
console.log('|---|---|---:|---:|---:|---|---:|---:|');
for (const depth of DEPTHS) {
  for (const build of BUILDS) console.log(`| ${depth} | ${build.name} | ${measure(build, depth, false)} |`);
  if (values.behind && isGate(depth)) console.log(`| ${depth} | Average, not yet ascended | ${measure(BUILDS[0]!, depth, true)} |`);
}

for (const [build, teams] of byTeam) {
  console.log(`\n### ${build}: won by team · HP healed in a run's fights\n`);
  console.log(`| Team | ${DEPTHS.filter((d) => [...teams.values()][0]!.has(d)).map((d) => `Depth ${d}`).join(' | ')} |`);
  console.log(`|---|${DEPTHS.filter((d) => [...teams.values()][0]!.has(d)).map(() => '---:').join('|')}|`);
  for (const [team, depths] of teams) console.log(`| ${team} | ${[...depths.values()].map((d) => `${pct(d.won)} · ${pct(d.healed)}`).join(' | ')} |`);
}

const shown = (n: number | undefined) => (n === undefined ? '—' : n.toFixed(1));
for (const [build, teams] of byTeam) {
  console.log(`\n### ${build}: ultimates fired per fight, normal / elite / Boss · elite fights with one or more\n`);
  console.log(`| Team | ${DEPTHS.filter((d) => [...teams.values()][0]!.has(d)).map((d) => `Depth ${d}`).join(' | ')} |`);
  console.log(`|---|${DEPTHS.filter((d) => [...teams.values()][0]!.has(d)).map(() => '---:').join('|')}|`);
  for (const [team, depths] of teams) {
    const cells = [...depths.values()].map((d) => `${shown(d.ultimates.normal)} / ${shown(d.ultimates.elite)} / ${shown(d.ultimates.boss)} · ${d.eliteFired === undefined ? '—' : pct(d.eliteFired)}`);
    console.log(`| ${team} | ${cells.join(' | ')} |`);
  }
}

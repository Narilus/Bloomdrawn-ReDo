import type { EnemyDef, IntentDef, Registry } from '../../src/engine/index.ts';

// Tuning levers on a copy of the content, for trying numbers before they go into the game:
// `--scale hound-mother=0.8,pollen-queen@hp=0.9` multiplies an enemy's damage (or with `@hp` its HP,
// every bar) by the factor. Enemy IDs drop the `enemy.` prefix. A measuring tool, not a test.

type Call = { op: string; amount?: unknown; branch?: unknown; [key: string]: unknown };

const scaleCalls = (calls: readonly Call[], by: number): Call[] =>
  calls.map((c) => {
    const amount = c.op === 'damage' && typeof c.amount === 'number' ? { amount: Math.round(c.amount * by) } : {};
    const branch = Array.isArray(c.branch) ? { branch: scaleCalls(c.branch as Call[], by) } : {};
    return { ...c, ...amount, ...branch };
  });
const scaleIntent = (i: IntentDef, by: number): IntentDef => ({ ...i, effects: scaleCalls(i.effects as Call[], by) as IntentDef['effects'] });

function scaleEnemy(e: EnemyDef, what: 'damage' | 'hp', by: number): EnemyDef {
  if (what === 'hp') return { ...e, hp: Math.round(e.hp * by), ...(e.phases && { phases: e.phases.map((p) => ({ ...p, hp: Math.round(p.hp * by) })) }) };
  return {
    ...e,
    ...(e.intents && { intents: e.intents.map((i) => scaleIntent(i, by)) }),
    ...(e.phases && { phases: e.phases.map((p) => ({ ...p, rouse: scaleIntent(p.rouse, by), intents: p.intents.map((i) => scaleIntent(i, by)) })) }),
  };
}

/** The registry with `--scale` applied; unchanged for an empty spec. */
export function withScale(registry: Registry, spec: string): Registry {
  if (!spec) return registry;
  const enemies = { ...registry.enemies };
  for (const part of spec.split(',')) {
    const [, name, hp, by] = /^([\w-]+)(@hp)?=([\d.]+)$/.exec(part.trim()) ?? [];
    const id = `enemy.${name}`;
    if (!name || !enemies[id]) throw new Error(`--scale: no enemy "${part}".`);
    enemies[id] = scaleEnemy(enemies[id]!, hp ? 'hp' : 'damage', Number(by));
  }
  return { ...registry, enemies };
}

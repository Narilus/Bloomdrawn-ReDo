import {
  previewIntentDef,
  type CombatState,
  type EntityId,
  type IntentDef,
  type Preview,
  type Registry,
} from '../engine/index.ts';

// The wording for an enemy intent's previews, shared by the on-plate Intent (Hud.tsx) and the
// inspection window's moveset, and the inspection model built from the engine's own previews.

/** Previews with the branches that would resolve (a repeat's passes, a consume that can pay) laid out in order. */
export const flattenPreviews = (previews: Preview[]): Preview[] =>
  previews.flatMap((p) => [p, ...(p.resolves === false ? [] : flattenPreviews(p.branch ?? []))]);

/** A status's name from its ID, each word capitalised: `status.final-verdict` is "Final Verdict". */
export const statusName = (id: string) =>
  id.replace(/^status\./, '').replace(/(^|-)(.)/g, (_, dash: string, c: string) => (dash ? ' ' : '') + c.toUpperCase());

/** One thing an intent preview shows. The plate draws its icon and amount; the inspection window reads its words. */
export interface IntentPart {
  icon?: string | undefined;
  amount?: number | undefined;
  times?: number;
  words: string;
  /** What the field shows in place of the words, kept for the label (a long part would run under a neighbour's plate). */
  short?: string;
  all?: boolean;
  to?: string | undefined;
}

export interface IntentWords {
  parts: IntentPart[];
  /** Whether any hit in the preview, branches included, is damage. */
  attacks: boolean;
}

/**
 * What a list of intent previews would do, in the words and parts the combat HUD uses. Every
 * number comes from the previews the engine computed; nothing here calculates a rule.
 */
export function describeIntent(previews: Preview[], source: EntityId, state: CombatState, registry: Registry): IntentWords {
  // Shield for every enemy shows once, marked "all".
  const shields = previews.filter((p) => p.op === 'gainShield');
  // What lands on another enemy names it; what lands on the enemy itself says so.
  const onto = (target: string | undefined) => {
    if (target === source) return 'itself';
    const other = state.enemies.find((e) => e.id === target);
    return other && registry.enemies[other.enemy]?.name;
  };
  const parts = previews.flatMap((p): IntentPart[] => {
    if (p.op === 'damage') return [{ icon: 'attack', amount: p.amount, words: `${p.amount} damage` }];
    // A repeat of one hit (The Vines) shows the hit and how many times.
    if (p.op === 'repeat') {
      const hits = (p.branch ?? []).filter((b) => b.op === 'damage');
      if (hits.length === 0) return [{ words: 'no hits' }];
      return [{ icon: 'attack', amount: hits[0]!.amount, times: hits.length, words: `${hits[0]!.amount} damage ${hits.length} times` }];
    }
    if (p.op === 'gainShield') {
      if (p !== shields[0]) return [];
      return shields.length > 1
        ? [{ icon: 'shield', amount: p.amount, words: `${p.amount} Shield to every enemy`, all: true }]
        : p.target === source
          ? [{ icon: 'shield', amount: p.amount, words: `${p.amount} Shield` }]
          : [{ icon: 'shield', amount: p.amount, words: `${p.amount} Shield to ${onto(p.target)}`, to: onto(p.target) }];
    }
    if (p.op === 'heal') return [{ icon: 'heal', amount: p.amount, words: `heals an ally ${p.amount}` }];
    if (p.op === 'summon') return [{ icon: 'summon', amount: p.amount, words: `summons ${p.amount}` }];
    if (p.op === 'clearStatuses') return [{ words: 'clears its statuses' }];
    if (p.op === 'applyStatus') {
      const icon = registry.statuses[p.status ?? '']?.icon;
      const self = p.target === source ? 'itself' : undefined;
      // Without an icon the words show, and "to itself" follows them: say it once.
      return [{ icon, amount: p.amount, words: `${p.amount} ${statusName(p.status ?? '')}${self ? ' on itself' : ''}`, short: `${p.amount} ${statusName(p.status ?? '')}`, to: self }];
    }
    if (p.op === 'drawFewer') return [{ words: `you draw ${p.amount} fewer next turn`, short: `−${p.amount} draw` }];
    if (p.op === 'inflictCurse') return [{ words: `adds ${p.name ?? 'a Curse'}`, short: 'Curse' }];
    if (p.op === 'foretell') return [{ words: `${p.name} next turn` }];
    if (p.op === 'wither') return [{ words: 'then withers' }];
    if (p.op === 'manaDebt') return [{ words: `you take ${p.amount} Mana debt`, short: `${p.amount} Mana debt` }];
    return [];
  });
  const attacks = flattenPreviews(previews).some((p) => p.op === 'damage');
  return { parts, attacks };
}

/** One move in the inspection window's moveset. */
export interface EnemyMoveInfo {
  id: string;
  name: string;
  /** Its effect, worded as the on-plate intent words it, with the numbers it would use now. */
  parts: IntentPart[];
  /** The same words joined, for a plain-text reading or a test. */
  text: string;
  /** This move is the Rouse that begins a later HP bar. */
  rouse?: true;
}

/** One HP bar's moves: its intents in order, the Rouse first on a later bar. */
export interface EnemyMoveGroup {
  /** A later bar's name. Absent for an ordinary enemy and for the first bar. */
  label?: string;
  moves: EnemyMoveInfo[];
}

export interface EnemyInfo {
  id: EntityId;
  name: string;
  description: string;
  groups: EnemyMoveGroup[];
}

/**
 * What the inspection window shows for one enemy in the fight as it stands: its name and
 * description, then every move it can use with the engine's live preview numbers. Ordinary
 * enemies list their intents in order; a Boss (one with phases) lists each HP bar, the first
 * bar's intents then each later bar under its phase name with its Rouse and its intents.
 * Undefined when the enemy is not in the fight.
 */
export function enemyInfo(state: CombatState, enemyId: EntityId, registry: Registry): EnemyInfo | undefined {
  const enemy = state.enemies.find((e) => e.id === enemyId);
  const def = enemy ? registry.enemies[enemy.enemy] : undefined;
  if (!enemy || !def) return undefined;
  const move = (intent: IntentDef, rouse = false): EnemyMoveInfo => {
    const { parts } = describeIntent(previewIntentDef(state, enemyId, intent, registry), enemyId, state, registry);
    return { id: intent.id, name: intent.name, parts, text: parts.map((p) => p.words).join(', '), ...(rouse ? { rouse: true as const } : {}) };
  };
  const groups: EnemyMoveGroup[] = [];
  if (def.intents?.length) groups.push({ moves: def.intents.map((intent) => move(intent)) });
  for (const phase of def.phases ?? []) {
    groups.push({ label: phase.name, moves: [move(phase.rouse, true), ...phase.intents.map((intent) => move(intent))] });
  }
  return { id: enemy.id, name: def.name, description: def.description ?? '', groups };
}

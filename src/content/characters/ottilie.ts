import { applyStatus, damage, draw, enemiesWith, gainResource, gainShield, gte, heal, ifConsume, mul, percentOf, stat, targetStacks, transcend, when } from '../../engine/index.ts';
import { card, character, p2, variant } from '../define.ts';
import { bleed } from '../statuses/bleed.ts';
import { poison } from '../statuses/poison.ts';

// Survival kit, round 1 (approved by the owner, 9 Dec; docs/notes/survival-kits.md). Numbers are
// placeholders for the lab. She heals from enemies carrying Flesh's damage over time, and spends
// Embryo on mending, so a Flesh party chooses between damage and staying alive.

const BURDENS = [bleed.id, poison.id];

export const strike = card({
  id: 'ottilie.strike', name: 'Strike', owner: 'ottilie', slot: 'strike', cost: 1, target: 'chosenEnemy', charge: 10,
  effects: [damage(mul(2.5, stat('attack')))],
});

export const defense = card({
  id: 'ottilie.defense', name: 'Defense', owner: 'ottilie', slot: 'defense', cost: 1, target: 'self', charge: 10,
  effects: [gainShield(mul(2.25, stat('defense')))],
});

export const sutureSilk = card({
  id: 'ottilie.suture-silk', name: 'Suture Silk', owner: 'ottilie', slot: 'flavourA', cost: 2, target: 'self',
  effects: [gainResource('embryo', 2), gainShield(mul(1.5, stat('defense')))],
  text: 'Gain {effects.0.amount} Embryo. Gain {effects.1.amount} Shield.',
});

// A spender: the bonus heal is spent only when it would heal something (DESIGN.md's spender rule).
const GRAFT = 'Heal {effects.0.amount}[ HP]. Consume {effects.1.amount} Embryo: heal {effects.1.branch.0.amount}[ HP] more.';
const graftEffects = (more: number) => [heal(percentOf(1.5, 'maxHp')), ifConsume('embryo', 2, [heal(percentOf(more, 'maxHp'))])];

export const graft = card({
  id: 'ottilie.graft', name: 'Graft', owner: 'ottilie', slot: 'flavourB', cost: 2, target: 'none',
  effects: graftEffects(2.5),
  text: GRAFT,
});

export const livingStitch = card({
  id: 'ottilie.living-stitch', name: 'Living Stitch', owner: 'ottilie', slot: 'transcend', cost: 3, target: 'allEnemies',
  keywords: ['exhaust'], charge: 35,
  effects: [applyStatus(bleed, mul(1.5, stat('attack')), 'allEnemies'), gainResource('embryo', 2), transcend()],
  text: 'Apply {effects.0.stacks} Bleed to all enemies. Gain {effects.1.amount} Embryo. Transcend.',
});

// Card rewards. Numbers are placeholders.

export const stitch = card({
  id: 'ottilie.stitch', name: 'Stitch', owner: 'ottilie', reward: true, cost: 1, target: 'none',
  effects: [heal(percentOf(1.5, 'maxHp')), draw(1)],
  text: 'Heal {effects.0.amount}[ HP]. Draw {effects.1.count} card.',
});

export const leechCut = card({
  id: 'ottilie.leech-cut', name: 'Leech Cut', owner: 'ottilie', reward: true, cost: 1, target: 'chosenEnemy',
  effects: [damage(mul(2, stat('attack'))), when(gte(targetStacks(bleed), 1), [heal(percentOf(1, 'maxHp'))])],
  text: 'Deal {effects.0.amount} damage. If the enemy has Bleed, heal {effects.1.branch.0.amount}[ HP].',
});

// Transfusion heals 0.5% of max HP a turn for each enemy with Bleed or Poison (P1 0.75%); at P5,
// healing past max HP becomes Shield, whoever heals.
const transfusion = (each: number, overflow = false) => ({
  name: 'Transfusion', scope: 'combat' as const,
  text: `At end of turn, heal ${each}% of max HP for each enemy with Bleed or Poison.` + (overflow ? ' Healing past max HP becomes Shield.' : ''),
  triggers: [
    { on: 'turnEnd' as const, do: [when(gte(enemiesWith(...BURDENS), 1), [heal(mul(percentOf(each, 'maxHp'), enemiesWith(...BURDENS)))])] },
  ],
  ...(overflow && { modifiers: [{ value: 'overheal' as const, step: 'flat' as const, amount: 1, on: 'party' as const }] }),
});

const SEWN = 'Heal {effects.0.amount}[ HP]. Apply {effects.1.stacks} Poison to all enemies.';
// Sewn Whole heals 8% (12% Transcended); P4 adds 4%.
const sewnWhole = (bonus: number) => {
  const effects = (percent: number) => [heal(percentOf(percent + bonus, 'maxHp')), applyStatus(poison, stat('attack'), 'allEnemies')];
  return { name: 'Sewn Whole', text: SEWN, effects: effects(8), transcended: { text: SEWN, effects: effects(12) } };
};

// P3: Graft's consume heals 4% more (5.5% in all).
export const graftP3 = variant(graft, 3, { effects: graftEffects(4) });

const STATS = { hp: 55, attack: 9, defense: 15 };

export const ottilie = character({
  id: 'ottilie', name: 'Ottilie', title: 'the Graft-Nurse', domain: 'flesh',
  role: 'support',
  stats: STATS,
  cards: [strike, defense, livingStitch, sutureSilk, graft],
  passive: transfusion(0.5),
  ultimate: sewnWhole(0),
  dupes: [
    { text: 'Transfusion heals 0.75% of max HP at end of turn for each enemy with Bleed or Poison, up from 0.5%.', passive: transfusion(0.75) },
    p2(STATS),
    { text: "Graft's consume heals 4% of max HP instead of 2.5%.", cards: { [graft.id]: graftP3.id } },
    { text: 'Sewn Whole heals 12% of max HP instead of 8% (Transcended, 16% instead of 12%).', ultimate: sewnWhole(4) },
    { text: 'Healing past max HP becomes Shield, from any source.', passive: transfusion(0.75, true) },
  ],
});

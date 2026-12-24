import {
  add,
  applyStatus,
  createCard,
  damage,
  gainResource,
  gainShield,
  ifConsume,
  loseHp,
  mul,
  playedThisTurn,
  repeat,
  stat,
  targetStacks,
  transcend,
} from '../../engine/index.ts';
import { p2, card, character, variant } from '../define.ts';
import { bleed } from '../statuses/bleed.ts';

// Banner kit reviewed by the owner (docs/notes/banner-kits.md). Numbers are placeholders for tuning.
// Flesh tuning (owner, 27 Oct): Bleed stacks on her cards and Grafting Knife are three times their first numbers.

// Combo Bleed (owner, 27 Oct): each Strike played before it this turn, anyone's, adds 10%, and each Embryo
// spent leaves a free Fleeting copy to play next. Copies charge her ultimate like any Strike.
export const strike = card({
  id: 'virelle.strike', name: 'Strike', owner: 'virelle', slot: 'strike', cost: 1, target: 'chosenEnemy', charge: 10,
  effects: [
    damage(mul(mul(2, stat('attack')), add(1, mul(0.1, playedThisTurn('strike'))))),
    ifConsume('embryo', 1, [applyStatus(bleed, mul(1, stat('attack'))), createCard({ id: 'virelle.strike' }, { cost: 0, keywords: ['fleeting'] })]),
  ],
  text: 'Deal {effects.0.amount} damage. Consume {effects.1.amount} Embryo: apply {effects.1.branch.0.stacks} Bleed and add a free Fleeting copy to your hand.',
});

export const defense = card({
  id: 'virelle.defense', name: 'Defense', owner: 'virelle', slot: 'defense', cost: 1, target: 'self', charge: 10,
  effects: [gainShield(mul(3.5, stat('defense')))],
});

export const sutureCut = card({
  id: 'virelle.suture-cut', name: 'Suture Cut', owner: 'virelle', slot: 'flavourA', cost: 2, target: 'chosenEnemy',
  effects: [damage(mul(1.5, stat('attack'))), applyStatus(bleed, mul(1.5, stat('attack')))],
  text: 'Deal {effects.0.amount} damage. Apply {effects.1.stacks} Bleed.',
});

// The detonation leaves the Bleed in place (owner, 25 Oct).
export const openTheWound = card({
  id: 'virelle.open-the-wound', name: 'Open the Wound', owner: 'virelle', slot: 'flavourB', cost: 2, target: 'chosenEnemy',
  effects: [damage(mul(1.67, stat('attack'))), ifConsume('embryo', 2, [loseHp(mul(2, targetStacks(bleed)), { target: 'chosen' })])],
  text: 'Deal {effects.0.amount} damage. Consume {effects.1.amount} Embryo: the enemy loses HP equal to twice its Bleed.',
});

export const thornSpurBloom = card({
  id: 'virelle.thorn-spur-bloom', name: 'Thorn-Spur Bloom', owner: 'virelle', slot: 'transcend', cost: 3, target: 'allEnemies',
  keywords: ['exhaust'], charge: 35,
  effects: [applyStatus(bleed, mul(1.5, stat('attack')), 'allEnemies'), gainResource('embryo', 2), transcend()],
  text: 'Apply {effects.0.stacks} Bleed to all enemies. Gain {effects.1.amount} Embryo. Transcend.',
});

// Card rewards (docs/notes/banner-kits.md). Numbers are placeholders.

export const bloodletting = card({
  id: 'virelle.bloodletting', name: 'Bloodletting', owner: 'virelle', reward: true, cost: 1, target: 'chosenEnemy',
  effects: [applyStatus(bleed, mul(2, stat('attack')))],
});

export const thornSpur = card({
  id: 'virelle.thorn-spur', name: 'Thorn Spur', owner: 'virelle', reward: true, cost: 1, target: 'chosenEnemy',
  effects: [repeat(2, [damage(mul(1.5, stat('attack')))])],
  text: 'Deal {effects.0.branch.0.amount} damage twice.',
});

const cuts = (times: number) => [repeat(times, [damage(mul(1.5, stat('attack')), { target: 'allEnemies' }), applyStatus(bleed, mul(0.17, stat('attack')), 'allEnemies')])];
const cutsText = 'Deal {effects.0.branch.0.amount} damage to all enemies {effects.0.times} times. Each hit applies {effects.0.branch.1.stacks} Bleed.';
const thousandCuts = (times: number) => ({
  name: 'Thousand Cuts',
  text: cutsText,
  effects: cuts(times),
  transcended: { text: cutsText, effects: cuts(times + 2) },
});

// Opened Vein at P0 gives 1 Embryo, at P1 2; at P5 Bleed on enemies also stops losing stacks as it ticks.
const openedVein = (embryo: number, capstone = false) => ({
  name: 'Opened Vein', scope: 'combat' as const,
  // The 10% lives in her Strike's damage; the passive is where the owner placed it, so it's explained here.
  text:
    'The first time each turn you apply Bleed, gain {triggers.0.do.0.amount} Embryo. Her Strike deals 10% more for each Strike played before it this turn.' +
    (capstone ? ' Bleed on enemies no longer loses a stack when it ticks.' : ''),
  triggers: [{ on: 'statusApplied' as const, filter: { status: bleed.id, source: 'party' as const }, once: 'turn' as const, do: [gainResource('embryo', embryo)] }],
  // Whoever applied the Bleed (owner, 25 Oct).
  ...(capstone && { modifiers: [{ value: 'stackLoss' as const, step: 'outgoingMul' as const, amount: 0, status: bleed.id, on: 'enemies' as const }] }),
});

// P3: the detonation is three times the Bleed (docs/notes/banner-kits.md).
export const openTheWoundC3 = variant(openTheWound, 3, {
  effects: [damage(mul(1.67, stat('attack'))), ifConsume('embryo', 2, [loseHp(mul(3, targetStacks(bleed)), { target: 'chosen' })])],
  text: 'Deal {effects.0.amount} damage. Consume {effects.1.amount} Embryo: the enemy loses HP equal to three times its Bleed.',
});

const STATS = { hp: 45, attack: 18, defense: 6 };

export const virelle = character({
  id: 'virelle', name: 'Virelle', title: 'the Open Wound', domain: 'flesh',
  role: 'attacker',
  stats: STATS,
  cards: [strike, defense, thornSpurBloom, sutureCut, openTheWound],
  passive: openedVein(1),
  // Hits every enemy, for the wow of a rare ultimate (owner, 25 Oct).
  ultimate: thousandCuts(5),
  dupes: [
    { text: 'The first time each turn you apply Bleed, Opened Vein gives 2 Embryo instead of 1.', passive: openedVein(2) },
    p2(STATS),
    { text: "Open the Wound's detonation makes the enemy lose HP equal to 3 × its Bleed, instead of 2 ×.", cards: { [openTheWound.id]: openTheWoundC3.id } },
    { text: 'Thousand Cuts hits 7 times instead of 5 (Transcended, 9 instead of 7).', ultimate: thousandCuts(7) },
    { text: 'Bleed on enemies no longer loses a stack when it ticks, whoever applied it.', passive: openedVein(2, true) },
  ],
});

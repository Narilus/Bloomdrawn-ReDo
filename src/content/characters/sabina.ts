import { add, applyStatus, damage, draw, eventAmount, gainMana, gainResource, gainShield, gte, mul, reduceStacks, repeat, resource, stacks, stat, transcend, when, type UltimateDef } from '../../engine/index.ts';
import { card, character, p2, variant } from '../define.ts';
import { tentacleVolley } from '../domains/rapture.ts';
import { offeringRite, sacrifice, SACRIFICE_KEEP, selfSacrifice } from '../statuses/sacrifice.ts';

// Rapture's Sacrifice Hybrid (owner-approved 20 Dec; docs/notes/sabina-kit.md): Offering Rite turns
// the party's hits into Sacrifice, Votive Debt taxes her own, and her hymns are paid for next turn
// in Self-Sacrifice. Names are working names; numbers are placeholders for the lab.

/** The Heart's Vow's lasting bonus to Votive Debt, in percentage points: a hidden counter. */
const VOW = 'sabina-vow';

export const strike = card({
  id: 'sabina.strike', name: 'Strike', owner: 'sabina', slot: 'strike', cost: 1, target: 'chosenEnemy', charge: 10,
  effects: [damage(mul(2.5, stat('attack')))],
});

export const defense = card({
  id: 'sabina.defense', name: 'Defense', owner: 'sabina', slot: 'defense', cost: 1, target: 'self', charge: 10,
  effects: [gainShield(mul(2.25, stat('defense')))],
});

export const riteOfOffering = card({
  id: 'sabina.rite-of-offering', name: 'Rite of Offering', owner: 'sabina', slot: 'flavourA', cost: 2, target: 'allEnemies',
  effects: [applyStatus(offeringRite, 6, 'allEnemies'), gainShield(mul(1, stat('defense'))), draw(1)],
  text: 'Inflict {effects.0.stacks} Offering Rite on all enemies. Gain {effects.1.amount} Shield. Draw {effects.2.count} card.',
});

const SINS = 4;
/** Pays back up to this many points of Self-Sacrifice owed, never below 0. */
const forgive = (points: number) => when(gte(stacks(selfSacrifice), 1), [reduceStacks(selfSacrifice, points)]);

export const hymnOfDebt = card({
  id: 'sabina.hymn-of-debt', name: 'Hymn of Debt', owner: 'sabina', slot: 'flavourB', cost: 0, target: 'self',
  effects: [gainMana(1), draw(2), applyStatus(selfSacrifice, SINS, 'self')],
  discarded: [forgive(SINS)],
  text: 'Gain {effects.0.amount} Mana. Draw {effects.1.count} cards. Owe {effects.2.stacks}% Self-Sacrifice at the start of your next turn. If discarded from your hand unplayed, remove {discarded.0.branch.0.amount}% Self-Sacrifice owed instead.',
});

export const theHeartsVow = card({
  id: 'sabina.the-hearts-vow', name: "The Heart's Vow", owner: 'sabina', slot: 'transcend', cost: 4, target: 'allEnemies',
  keywords: ['exhaust'], charge: 35,
  effects: [applyStatus(offeringRite, 8, 'allEnemies'), gainResource(VOW, 15), transcend()],
  text: 'Inflict {effects.0.stacks} Offering Rite on all enemies. For the rest of combat, Votive Debt inflicts {effects.1.amount}% more of the damage dealt as Sacrifice. Transcend.',
});

// Card rewards.

export const penitentScourge = card({
  id: 'sabina.penitent-scourge', name: 'Penitent Scourge', owner: 'sabina', reward: true, cost: 1, target: 'chosenEnemy',
  effects: [repeat(3, [damage(mul(0.8, stat('attack')))])],
  text: 'Deal {effects.0.branch.0.amount} damage {effects.0.times} times to an enemy.',
});

export const sinEater = card({
  id: 'sabina.sin-eater', name: 'Sin Eater', owner: 'sabina', reward: true, cost: 1, target: 'self',
  effects: [forgive(SINS), gainShield(mul(1, stat('defense'))), draw(1)],
  text: 'Remove {effects.0.branch.0.amount}% Self-Sacrifice owed. Gain {effects.1.amount} Shield. Draw {effects.2.count} card.',
});

// Potential: P3 Rite of Offering costs 1.
export const riteOfOfferingP3 = variant(riteOfOffering, 3, { cost: 1 });

// Votive Debt: a share of the damage her own cards and ultimate deal becomes Sacrifice on the target,
// rounded down a hit. Not her volleys' hits: Tentacles feed Offering Rite instead. The Heart's Vow adds
// its points for the rest of combat; P5 also makes Sacrifice keep three quarters when it ticks.
const votiveDebt = (share: number, capstone = false) => ({
  name: 'Votive Debt', scope: 'combat' as const,
  text:
    `Whenever her cards or ultimate deal damage, inflict Sacrifice equal to ${share}% of the damage dealt on the target.` +
    (capstone ? ' Sacrifice keeps three quarters of its stacks when it ticks, rounded down, instead of half.' : ''),
  triggers: [
    {
      on: 'damageDealt' as const,
      filter: { source: 'self' as const, direct: true as const, notVia: 'volley' },
      do: [applyStatus(sacrifice, mul(eventAmount(), add(share / 100, mul(0.01, resource(VOW)))), 'eventTarget')],
    },
    ...(capstone ? [{ on: 'combatStart' as const, do: [gainResource(SACRIFICE_KEEP, 25)] }] : []),
  ],
});

// The Offered Heart: Shield, Offering Rite on all enemies, five hits on the enemy with the highest
// HP, a volley, and Self-Sacrifice owed. P4 adds 5 Offering Rite and 0.2 × Attack a hit.
const HEART_TEXT =
  'Gain {effects.0.amount} Shield. Inflict {effects.1.stacks} Offering Rite on all enemies. Deal {effects.2.amount} damage 5 times to the enemy with the highest HP. Then trigger a volley. Owe {effects.4.stacks}% Self-Sacrifice at the start of your next turn.';
const heartEffects = (rite: number, hit: number) => [
  gainShield(mul(2, stat('defense'))),
  applyStatus(offeringRite, rite, 'allEnemies'),
  damage(mul(hit, stat('attack')), { target: 'highestHp', hits: 5 }),
  tentacleVolley(),
  applyStatus(selfSacrifice, 5, 'self'),
];
const offeredHeart = (bonus: boolean): UltimateDef => ({
  name: 'The Offered Heart',
  text: HEART_TEXT,
  effects: heartEffects(bonus ? 15 : 10, bonus ? 1.2 : 1),
  transcended: { text: HEART_TEXT, effects: heartEffects(bonus ? 20 : 15, bonus ? 1.4 : 1.2) },
});

const STATS = { hp: 50, attack: 12, defense: 12 };

export const sabina = character({
  id: 'sabina', name: 'Sabina', title: 'the Offering Saint', domain: 'rapture',
  role: 'hybrid',
  stats: STATS,
  cards: [strike, defense, theHeartsVow, riteOfOffering, hymnOfDebt],
  passive: votiveDebt(25),
  ultimate: offeredHeart(false),
  dupes: [
    { text: 'Votive Debt inflicts Sacrifice equal to 35% of the damage dealt, up from 25%.', passive: votiveDebt(35) },
    p2(STATS),
    { text: 'Rite of Offering costs 1 Mana.', cards: { [riteOfOffering.id]: riteOfOfferingP3.id } },
    { text: 'The Offered Heart inflicts 15 Offering Rite instead of 10 and its 5 hits deal 1.2 × her Attack instead of 1 × each (Transcended, 20 instead of 15 and 1.4 × instead of 1.2 ×).', ultimate: offeredHeart(true) },
    { text: 'Sacrifice keeps 75% of its stacks when it ticks, rounded down, instead of 50%.', passive: votiveDebt(35, true) },
  ],
});

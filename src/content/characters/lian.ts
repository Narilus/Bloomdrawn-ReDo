import { add, damage, gainResource, gainShield, mul, resource, stat, transcend, type CardDef } from '../../engine/index.ts';
import { card, character, p2, variant } from '../define.ts';

// Spirit's fourth and the first Sentinel (the quartet kits, owner-approved 20 Dec;
// docs/notes/quartet-kits.md): a Ritual wall who adds Essence and Shield. Her damage scales with her
// Defense, not her Attack: Spirit's approved exception to Attack-based Ritual damage. She starts with
// no Essence of her own. Names are working names; numbers are placeholders for the lab.

export const strike = card({
  id: 'lian.strike', name: 'Strike', owner: 'lian', slot: 'strike', cost: 1, target: 'chosenEnemy', charge: 10,
  effects: [damage(mul(2.5, stat('attack')))],
});

export const defense = card({
  id: 'lian.defense', name: 'Defense', owner: 'lian', slot: 'defense', cost: 1, target: 'self', charge: 10,
  effects: [gainShield(mul(2.25, stat('defense')))],
});

const steleFallOf = (cost: number): Pick<CardDef, 'cost' | 'effects' | 'text'> => ({
  cost,
  effects: [damage(mul(stat('defense'), add(0.5, resource('essence'))), { target: 'allEnemies' })],
  text: 'Deal {effects.0.amount} damage to all enemies.',
});

export const steleFall = card({
  id: 'lian.stele-fall', name: 'Stele Fall', owner: 'lian', slot: 'flavourA', target: 'allEnemies',
  keywords: ['ritual'],
  ...steleFallOf(4),
});

export const stoneChant = card({
  id: 'lian.stone-chant', name: 'Stone Chant', owner: 'lian', slot: 'flavourB', cost: 2, target: 'self',
  effects: [gainResource('essence', 2), gainShield(mul(0.5, stat('defense')))],
  text: 'Gain {effects.0.amount} Essence. Gain {effects.1.amount} Shield.',
});

export const theGateStands = card({
  id: 'lian.the-gate-stands', name: 'The Gate Stands', owner: 'lian', slot: 'transcend', cost: 4, target: 'self',
  keywords: ['exhaust'], charge: 35,
  effects: [gainResource('essence', 3), gainShield(mul(2, stat('defense'))), transcend()],
  text: 'Gain {effects.0.amount} Essence. Gain {effects.1.amount} Shield. Transcend.',
});

// Card rewards.

export const chiselMark = card({
  id: 'lian.chisel-mark', name: 'Chisel Mark', owner: 'lian', reward: true, cost: 1, target: 'self',
  effects: [gainResource('essence', 1), gainShield(mul(0.75, stat('defense')))],
  text: 'Gain {effects.0.amount} Essence. Gain {effects.1.amount} Shield.',
});

export const fallingSlab = card({
  id: 'lian.falling-slab', name: 'Falling Slab', owner: 'lian', reward: true, cost: 2, target: 'chosenEnemy',
  keywords: ['ritual'],
  effects: [damage(mul(stat('defense'), add(1, resource('essence'))))],
  text: 'Deal {effects.0.amount} damage to an enemy.',
});

// Potential: P3 Stele Fall costs 3.
export const steleFallP3 = variant(steleFall, 3, steleFallOf(3));

// Foundation: each Ritual she plays gives Shield, 75% of her Defense (P1 100%); P5 also 1 Essence.
const foundation = (share: number, essence = false) => ({
  name: 'Foundation', scope: 'combat' as const,
  text: `When she plays a Ritual, gain Shield equal to ${share * 100}% of her Defense${essence ? ' and gain 1 Essence' : ''}.`,
  triggers: [
    {
      on: 'cardPlayed' as const,
      filter: { source: 'self' as const, keyword: 'ritual' as const },
      do: [gainShield(mul(share, stat('defense'))), ...(essence ? [gainResource('essence', 1)] : [])],
    },
  ],
});

// The Mountain Answers: Defense × (1 + 0.5 × Essence) to all enemies and Shield, spending no Essence;
// Transcended 0.75 per Essence and twice the Shield. P4 adds 0.25 per Essence to both.
const mountainOf = (each: number, shield: number) => ({
  text: 'Deal {effects.0.amount} damage to all enemies. Gain {effects.1.amount} Shield. Consumes nothing.',
  effects: [damage(mul(stat('defense'), add(1, mul(each, resource('essence')))), { target: 'allEnemies' }), gainShield(mul(shield, stat('defense')))],
});
const mountain = (bonus: number) => ({
  name: 'The Mountain Answers',
  ...mountainOf(0.5 + bonus, 1),
  transcended: mountainOf(0.75 + bonus, 2),
});

// The proposed first Sentinel line.
const STATS = { hp: 65, attack: 6, defense: 18 };

export const lian = character({
  id: 'lian', name: 'Lian', title: 'the Stele-Bearer', domain: 'spirit',
  role: 'sentinel',
  stats: STATS,
  cards: [strike, defense, theGateStands, steleFall, stoneChant],
  passive: foundation(0.75),
  ultimate: mountain(0),
  dupes: [
    { text: 'Foundation gives Shield equal to 100% of her Defense instead of 75% when she plays a Ritual.', passive: foundation(1) },
    p2(STATS),
    { text: 'Stele Fall costs 3 Mana.', cards: { [steleFall.id]: steleFallP3.id } },
    { text: 'The Mountain Answers deals 0.75 × her Defense damage per Essence instead of 0.5 × (Transcended, 1 × instead of 0.75 ×).', ultimate: mountain(0.25) },
    { text: 'Foundation also gives her 1 Essence when she plays a Ritual.', passive: foundation(1, true) },
  ],
});

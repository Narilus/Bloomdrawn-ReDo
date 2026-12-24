import { damage, defeated, gainResource, gainShield, gte, heal, min, mul, percentOf, resource, stat, transcend, when } from '../../engine/index.ts';
import { card, character, p2, variant } from '../define.ts';
import { tentacleVolley } from '../domains/rapture.ts';

// Survival kit, round 1 (approved by the owner, 9 Dec; docs/notes/survival-kits.md). Numbers are
// placeholders for the lab. Rapture's damage grows without limit, so her healing is a flat amount a
// turn or a kill; only her ultimate counts Tentacles, and it has a maximum.

export const strike = card({
  id: 'perpetua.strike', name: 'Strike', owner: 'perpetua', slot: 'strike', cost: 1, target: 'chosenEnemy', charge: 10,
  effects: [damage(mul(2.5, stat('attack')))],
});

export const defense = card({
  id: 'perpetua.defense', name: 'Defense', owner: 'perpetua', slot: 'defense', cost: 1, target: 'self', charge: 10,
  effects: [gainShield(mul(2.25, stat('defense')))],
});

export const benediction = card({
  id: 'perpetua.benediction', name: 'Benediction', owner: 'perpetua', slot: 'flavourA', cost: 2, target: 'none',
  effects: [gainResource('tentacles', 2), heal(percentOf(1.5, 'maxHp'))],
  text: 'Gain {effects.0.amount} Tentacles. Heal {effects.1.amount}[ HP].',
});

const RITES = (each: number) => `Trigger a volley. Heal ${each}% of max HP for each enemy it defeats.`;
const ritesEffects = (each: number) => [tentacleVolley(), when(gte(defeated(), 1), [heal(mul(percentOf(each, 'maxHp'), defeated()))])];

export const lastRites = card({
  id: 'perpetua.last-rites', name: 'Last Rites', owner: 'perpetua', slot: 'flavourB', cost: 3, target: 'allEnemies',
  effects: ritesEffects(1.5),
  text: RITES(1.5),
});

export const chrism = card({
  id: 'perpetua.chrism', name: 'Chrism', owner: 'perpetua', slot: 'transcend', cost: 4, target: 'allEnemies',
  keywords: ['exhaust'], charge: 35,
  effects: [gainResource('tentacles', 2), tentacleVolley(), transcend()],
  text: 'Gain {effects.0.amount} Tentacles. Trigger a volley. Transcend.',
});

// Card rewards. Numbers are placeholders.

export const anointingOil = card({
  id: 'perpetua.anointing-oil', name: 'Anointing Oil', owner: 'perpetua', reward: true, cost: 1, target: 'none',
  effects: [gainResource('tentacles', 1), heal(percentOf(1, 'maxHp'))],
  text: 'Gain {effects.0.amount} Tentacle. Heal {effects.1.amount}[ HP].',
});

export const riteOfPassage = card({
  id: 'perpetua.rite-of-passage', name: 'Rite of Passage', owner: 'perpetua', reward: true, cost: 2, target: 'chosenEnemy',
  effects: [damage(mul(2, stat('attack'))), when(gte(defeated(), 1), [heal(percentOf(2, 'maxHp'))])],
  text: 'Deal {effects.0.amount} damage. If it defeats the enemy, heal {effects.1.branch.0.amount}[ HP].',
});

// Censer Smoke heals 0.75% at end of turn while there are Tentacles to attack (P1 1%). At P5 it also
// heals the first time each turn a card triggers a volley.
const censerSmoke = (amount: number, cardVolleys = false) => ({
  name: 'Censer Smoke', scope: 'combat' as const,
  text:
    'At end of turn, if you have any Tentacles, heal {triggers.0.do.0.branch.0.amount}[ HP].' +
    (cardVolleys ? ' The first time each turn a card triggers a volley, heal {triggers.1.do.0.amount}[ HP].' : ''),
  triggers: [
    { on: 'turnEnd' as const, do: [when(gte(resource('tentacles'), 1), [heal(percentOf(amount, 'maxHp'))])] },
    ...(cardVolleys
      ? [{ on: 'volleyFired' as const, filter: { fromCard: true as const, source: 'party' as const }, once: 'turn' as const, do: [heal(percentOf(amount, 'maxHp'))] }]
      : []),
  ],
});

const COMMUNION = (cap: number) => `Gain {effects.0.amount} Tentacles. Heal 1% of max HP for each Tentacle, at most ${cap}%.`;
// Communion heals 1% a Tentacle, at most 10% (15% Transcended, with a volley); P4 raises both by 5%.
const communion = (bonus: number) => {
  const effects = (cap: number) => [gainResource('tentacles', 2), heal(min(mul(percentOf(1, 'maxHp'), resource('tentacles')), percentOf(cap, 'maxHp')))];
  return {
    name: 'Communion of the Flock',
    text: COMMUNION(10 + bonus),
    effects: effects(10 + bonus),
    transcended: { text: `${COMMUNION(15 + bonus)} Trigger a volley.`, effects: [...effects(15 + bonus), tentacleVolley()] },
  };
};

// P3: Last Rites heals 2.5% for each enemy defeated.
export const lastRitesP3 = variant(lastRites, 3, { effects: ritesEffects(2.5), text: RITES(2.5) });

const STATS = { hp: 50, attack: 12, defense: 12 };

export const perpetua = character({
  id: 'perpetua', name: 'Perpetua', title: 'the Anointer', domain: 'rapture',
  role: 'hybrid',
  stats: STATS,
  cards: [strike, defense, chrism, benediction, lastRites],
  passive: censerSmoke(0.75),
  ultimate: communion(0),
  dupes: [
    { text: 'Censer Smoke heals 1% of max HP instead of 0.75%.', passive: censerSmoke(1) },
    p2(STATS),
    { text: 'Last Rites heals 2.5% of max HP per enemy it defeats instead of 1.5%.', cards: { [lastRites.id]: lastRitesP3.id } },
    { text: "Communion's maximum HP restored is 15%, 20% when Transcended.", ultimate: communion(5) },
    { text: 'Censer Smoke also heals 1% of max HP the first time each turn a card triggers a volley.', passive: censerSmoke(1, true) },
  ],
});

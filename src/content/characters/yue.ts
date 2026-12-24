import { add, createCard, damage, draw, gainResource, gainShield, gte, handCount, heal, min, mul, percentOf, resource, stat, transcend, when } from '../../engine/index.ts';
import { card, character, p2, variant } from '../define.ts';

// Survival kit, round 1 (approved by the owner, 9 Dec; docs/notes/survival-kits.md). Numbers are
// placeholders for the lab. Holding is what Spirit asks for, and her passive heals for each Ritual
// held; her own Ritual heals more with Essence, up to a maximum. She starts each combat with 2
// Essence (owner, 9 Dec), from her own passive like Anthe and Kibane.

export const strike = card({
  id: 'yue.strike', name: 'Strike', owner: 'yue', slot: 'strike', cost: 1, target: 'chosenEnemy', charge: 10,
  effects: [damage(mul(2.5, stat('attack')))],
});

export const defense = card({
  id: 'yue.defense', name: 'Defense', owner: 'yue', slot: 'defense', cost: 1, target: 'self', charge: 10,
  effects: [gainShield(mul(2.25, stat('defense')))],
});

// Rite of Mending heals 2% of max HP plus 0.2% per Essence, at most 10% (P3 0.3% per Essence). At P5
// it also gives Defense Shield, more with Essence.
const MENDING = (each: number) => `Heal 2% of max HP, plus ${each}% for each Essence, at most 10%.`;
const mendingHeal = (each: number) => heal(min(add(percentOf(2, 'maxHp'), mul(percentOf(each, 'maxHp'), resource('essence'))), percentOf(10, 'maxHp')));
const mendingShield = gainShield(mul(stat('defense'), add(1, mul(0.1, resource('essence')))));

export const riteOfMending = card({
  id: 'yue.rite-of-mending', name: 'Rite of Mending', owner: 'yue', slot: 'flavourA', cost: 5, target: 'none',
  keywords: ['ritual'],
  effects: [mendingHeal(0.2)],
  text: MENDING(0.2),
});

export const paperWard = card({
  id: 'yue.paper-ward', name: 'Paper Ward', owner: 'yue', slot: 'flavourB', cost: 2, target: 'self',
  effects: [gainShield(mul(2, stat('defense'))), gainResource('essence', 1)],
  text: 'Gain {effects.0.amount} Shield. Gain {effects.1.amount} Essence.',
});

export const wardingTalisman = card({
  id: 'yue.warding-talisman', name: 'Warding Talisman', owner: 'yue', generated: true, cost: 3, target: 'self',
  keywords: ['ritual', 'exhaust'],
  effects: [gainShield(mul(stat('defense'), add(1, mul(0.15, resource('essence')))))],
  text: 'Gain {effects.0.amount} Shield.',
});

export const thePestleTurns = card({
  id: 'yue.the-pestle-turns', name: 'The Pestle Turns', owner: 'yue', slot: 'transcend', cost: 4, target: 'none',
  keywords: ['exhaust'], charge: 35,
  effects: [gainResource('essence', 2), createCard(wardingTalisman), transcend()],
  text: 'Gain {effects.0.amount} Essence. Create a Warding Talisman in your hand. Transcend.',
});

// Card rewards. Numbers are placeholders.

export const incenseStick = card({
  id: 'yue.incense-stick', name: 'Incense Stick', owner: 'yue', reward: true, cost: 1, target: 'none',
  effects: [gainResource('essence', 1), heal(percentOf(1, 'maxHp'))],
  text: 'Gain {effects.0.amount} Essence. Heal {effects.1.amount}[ HP].',
});

export const moonGroundSalve = card({
  id: 'yue.moon-ground-salve', name: 'Moon-Ground Salve', owner: 'yue', reward: true, cost: 3, target: 'none',
  keywords: ['ritual'],
  effects: [heal(add(percentOf(1, 'maxHp'), mul(percentOf(0.1, 'maxHp'), resource('essence')))), draw(1)],
  text: 'Heal 1% of max HP, plus 0.1% for each Essence. Draw {effects.1.count} card.',
});

// Elixir Patience: 2 Essence at combat start; at end of turn, 1 Essence and 0.5% of max HP for each
// Ritual in hand (P1 0.75%).
const elixirPatience = (each: number) => ({
  name: 'Elixir Patience', scope: 'combat' as const,
  text: `At combat start, gain {triggers.0.do.0.amount} Essence. At end of turn, for each Ritual in hand, gain 1 Essence and heal ${each}% of max HP.`,
  triggers: [
    { on: 'combatStart' as const, do: [gainResource('essence', 2)] },
    {
      on: 'turnEnd' as const,
      do: [gainResource('essence', handCount('ritual')), when(gte(handCount('ritual'), 1), [heal(mul(percentOf(each, 'maxHp'), handCount('ritual')))])],
    },
  ],
});

const ELIXIR = (cap: number) => `Heal 1% of max HP for every 3 Essence, at most ${cap}%. Consumes nothing.`;
// The Elixir Shared heals 1% per 3 Essence, at most 12% (16% Transcended); P4 raises both by 4%.
const elixirShared = (bonus: number) => {
  const effects = (cap: number) => [heal(min(mul(percentOf(1 / 3, 'maxHp'), resource('essence')), percentOf(cap, 'maxHp')))];
  return { name: 'The Elixir Shared', text: ELIXIR(12 + bonus), effects: effects(12 + bonus), transcended: { text: ELIXIR(16 + bonus), effects: effects(16 + bonus) } };
};

// P3: Rite of Mending heals 0.3% per Essence. P5: it also gives Shield.
export const riteOfMendingP3 = variant(riteOfMending, 3, { effects: [mendingHeal(0.3)], text: MENDING(0.3) });
export const riteOfMendingP5 = variant(riteOfMending, 5, {
  effects: [mendingHeal(0.3), mendingShield],
  text: `${MENDING(0.3)} Gain {effects.1.amount} Shield.`,
});

const STATS = { hp: 55, attack: 9, defense: 15 };

export const yue = character({
  id: 'yue', name: 'Yue', title: 'the Jade Hare', domain: 'spirit',
  role: 'support',
  stats: STATS,
  cards: [strike, defense, thePestleTurns, riteOfMending, paperWard],
  passive: elixirPatience(0.5),
  ultimate: elixirShared(0),
  dupes: [
    { text: 'Elixir Patience heals 0.75% of max HP at end of turn for each Ritual in hand, up from 0.5%.', passive: elixirPatience(0.75) },
    p2(STATS),
    { text: 'Rite of Mending heals 0.3% of max HP per Essence instead of 0.2%.', cards: { [riteOfMending.id]: riteOfMendingP3.id } },
    { text: "The Elixir Shared's maximum HP restored is 16%, 20% when Transcended.", ultimate: elixirShared(4) },
    { text: 'Rite of Mending also gives Shield equal to her Defense, plus 10% of her Defense for each Essence.', cards: { [riteOfMending.id]: riteOfMendingP5.id } },
  ],
});

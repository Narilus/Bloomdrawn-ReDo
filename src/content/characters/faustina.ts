import { chargeUltimate, damage, draw, eventAmount, gainResource, gainShield, gte, ifConsume, mul, resource, stat, transcend, when, type CardDef } from '../../engine/index.ts';
import { card, character, p2, variant } from '../define.ts';

// Rapture's fourth (the quartet kits, owner-approved 20 Dec; docs/notes/quartet-kits.md): a Support
// who spends Tentacles for Shield and ultimate charge, and never adds Tentacles, potency or volleys.
// Names are working names; numbers are placeholders for the lab.

/** Candlemas Vigil's lasting Shield, in hundredths of her Defense a turn: a hidden counter, so the HUD doesn't show it. */
const VIGIL = 'faustina-vigil';

export const strike = card({
  id: 'faustina.strike', name: 'Strike', owner: 'faustina', slot: 'strike', cost: 1, target: 'chosenEnemy', charge: 10,
  effects: [damage(mul(2.5, stat('attack')))],
});

export const defense = card({
  id: 'faustina.defense', name: 'Defense', owner: 'faustina', slot: 'defense', cost: 1, target: 'self', charge: 10,
  effects: [gainShield(mul(2.25, stat('defense')))],
});

const candlemasOf = (cost: number): Pick<CardDef, 'cost' | 'effects' | 'text'> => ({
  cost,
  effects: [gainShield(mul(1.5, stat('defense'))), ifConsume('tentacles', 1, [gainShield(mul(1.5, stat('defense')))])],
  text: 'Gain {effects.0.amount} Shield. Consume {effects.1.amount} Tentacle: gain {effects.1.branch.0.amount} Shield more.',
});

export const candlemas = card({
  id: 'faustina.candlemas', name: 'Candlemas', owner: 'faustina', slot: 'flavourA', target: 'self',
  ...candlemasOf(2),
});

export const sealedProcession = card({
  id: 'faustina.sealed-procession', name: 'Sealed Procession', owner: 'faustina', slot: 'flavourB', cost: 2, target: 'self',
  effects: [gainShield(mul(1, stat('defense'))), draw(1), ifConsume('tentacles', 1, [gainShield(mul(1, stat('defense'))), draw(1)])],
  text: 'Gain {effects.0.amount} Shield. Draw {effects.1.count} card. Consume {effects.2.amount} Tentacle: gain {effects.2.branch.0.amount} Shield more and draw {effects.2.branch.1.count} more card.',
});

export const theDoorIsBarred = card({
  id: 'faustina.the-door-is-barred', name: 'The Door Is Barred', owner: 'faustina', slot: 'transcend', cost: 4, target: 'self',
  keywords: ['exhaust'], charge: 35,
  effects: [gainShield(mul(3, stat('defense'))), ifConsume('tentacles', 2, [gainShield(mul(2, stat('defense'))), draw(2)]), transcend()],
  text: 'Gain {effects.0.amount} Shield. Consume {effects.1.amount} Tentacles: gain {effects.1.branch.0.amount} Shield more and draw {effects.1.branch.1.count} cards. Transcend.',
});

// Card rewards.

export const tallowLight = card({
  id: 'faustina.tallow-light', name: 'Tallow Light', owner: 'faustina', reward: true, cost: 1, target: 'self',
  effects: [gainShield(mul(1, stat('defense'))), ifConsume('tentacles', 1, [gainShield(mul(1, stat('defense'))), draw(1)])],
  text: 'Gain {effects.0.amount} Shield. Consume {effects.1.amount} Tentacle: gain {effects.1.branch.0.amount} Shield more and draw {effects.1.branch.1.count} card.',
});

export const sevenWicks = card({
  id: 'faustina.seven-wicks', name: 'Seven Wicks', owner: 'faustina', reward: true, cost: 2, target: 'self',
  effects: [gainShield(mul(2, stat('defense'))), draw(1)],
  text: 'Gain {effects.0.amount} Shield. Draw {effects.1.count} card.',
});

// Potential: P3 Candlemas costs 1.
export const candlemasP3 = variant(candlemas, 3, candlemasOf(1));

const CONSUMED = { source: 'self' as const, resource: 'tentacles' };

// Wax Seal: each Tentacle she consumes gives Shield (50% of her Defense; P1 75%) and 10 charge. P5,
// consuming 2 or more at once also draws a card. It also pays out Candlemas Vigil each turn.
const waxSeal = (share: number, capstone = false) => ({
  name: 'Wax Seal', scope: 'combat' as const,
  text:
    `Whenever she consumes Tentacles, gain Shield equal to ${share * 100}% of her Defense and charge her ultimate by 10 for each Tentacle consumed.` +
    (capstone ? ' When she consumes 2 or more at once, draw 1 card.' : ''),
  triggers: [
    { on: 'resourceConsumed' as const, filter: CONSUMED, do: [gainShield(mul(share, stat('defense'), eventAmount())), chargeUltimate(mul(10, eventAmount()))] },
    ...(capstone ? [{ on: 'resourceConsumed' as const, filter: CONSUMED, do: [when(gte(eventAmount(), 2), [draw(1)])] }] : []),
    { on: 'turnStart' as const, do: [when(gte(resource(VIGIL), 1), [gainShield(mul(0.01, stat('defense'), resource(VIGIL)))])] },
  ],
});

// Candlemas Vigil: Shield now, and lasting Shield at each turn start that stacks with every firing:
// 75% of her Defense (Transcended 100%); P4 adds 25% to both.
const vigilText = (lasting: number) =>
  `Gain {effects.0.amount} Shield. For the rest of combat, gain Shield equal to ${lasting}% of her Defense at the start of each turn. This stacks each time it is fired.`;
const vigil = (bonus: number) => ({
  name: 'Candlemas Vigil',
  text: vigilText(75 + bonus),
  effects: [gainShield(mul(2, stat('defense'))), gainResource(VIGIL, 75 + bonus)],
  transcended: { text: vigilText(100 + bonus), effects: [gainShield(mul(2, stat('defense'))), gainResource(VIGIL, 100 + bonus)] },
});

// The Support line.
const STATS = { hp: 55, attack: 9, defense: 15 };

export const faustina = character({
  id: 'faustina', name: 'Faustina', title: 'the Candle-Keeper', domain: 'rapture',
  role: 'support',
  stats: STATS,
  cards: [strike, defense, theDoorIsBarred, candlemas, sealedProcession],
  passive: waxSeal(0.5),
  ultimate: vigil(0),
  dupes: [
    { text: 'Wax Seal gives Shield equal to 75% of her Defense for each Tentacle consumed, up from 50%.', passive: waxSeal(0.75) },
    p2(STATS),
    { text: 'Candlemas costs 1 Mana.', cards: { [candlemas.id]: candlemasP3.id } },
    { text: "Candlemas Vigil's lasting Shield is 100% of her Defense at the start of each turn instead of 75% (Transcended, 125% instead of 100%).", ultimate: vigil(25) },
    { text: 'Whenever she consumes 2 or more Tentacles at once, draw 1 card.', passive: waxSeal(0.75, true) },
  ],
});

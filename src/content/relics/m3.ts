import { changeCost, chargeUltimate, draw, eventAmount, gainMana, loseHp, manaDebt, mul, percentOf, repeatNext } from '../../engine/index.ts';
import { relic } from '../define.ts';

// The M3 relic wave (docs/notes/run-variety.md, owner, 24 Dec): eight more relics across every tier.
// Trigger operations hold a relic as their source, so they use no heal, Shield or self-targeted
// status. Numbers are placeholders for tuning.

export const tallowCandle = relic({
  id: 'relic.tallow-candle', name: 'Tallow Candle', tier: 'common',
  text: 'At combat start, every party member gains 10 ultimate charge.',
  triggers: [{ on: 'combatStart', do: [chargeUltimate(10, 'party')] }],
});

export const wanderingThread = relic({
  id: 'relic.wandering-thread', name: 'Wandering Thread', tier: 'common',
  text: 'At turn start, charge the lowest ultimate in the party by 5.',
  triggers: [{ on: 'turnStart', do: [chargeUltimate(5, 'lowest')] }],
});

export const knottedCord = relic({
  id: 'relic.knotted-cord', name: 'Knotted Cord', tier: 'uncommon',
  text: 'Each turn, the first card you play costs 1 less.',
  triggers: [{ on: 'turnStart', do: [changeCost(-1, 'next')] }],
});

export const ashenPin = relic({
  id: 'relic.ashen-pin', name: 'Ashen Pin', tier: 'uncommon',
  text: 'The first Exhaust card you play each turn gives 1 Mana.',
  triggers: [{ on: 'cardPlayed', filter: { keyword: 'exhaust' }, once: 'turn', do: [gainMana(1)] }],
});

export const thornedCrown = relic({
  id: 'relic.thorned-crown', name: 'Thorned Crown', tier: 'rare',
  text: 'The first card you play each combat resolves twice.',
  triggers: [{ on: 'combatStart', do: [repeatNext()] }],
});

export const beadedAbacus = relic({
  id: 'relic.beaded-abacus', name: 'Beaded Abacus', tier: 'rare',
  text: "Whenever a resource is consumed, charge every party member's ultimate by 3 per point consumed.",
  triggers: [{ on: 'resourceConsumed', do: [chargeUltimate(mul(3, eventAmount()), 'party')] }],
});

export const redThread = relic({
  id: 'relic.red-thread', name: 'Red Thread', tier: 'cursed',
  text: 'The first two cards you play each turn cost 1 less. At turn start, the party loses 1% of its max HP.',
  triggers: [
    { on: 'turnStart', do: [changeCost(-1, 'next'), loseHp(percentOf(1, 'maxHp'), { target: 'party' })] },
    { on: 'cardPlayed', once: 'turn', do: [changeCost(-1, 'next')] },
  ],
});

export const overfilledVial = relic({
  id: 'relic.overfilled-vial', name: 'Overfilled Vial', tier: 'cursed',
  text: 'At turn start, draw 1 more card. At the end of each turn, take 1 Mana debt.',
  triggers: [
    { on: 'handDrawn', do: [draw(1)] },
    { on: 'turnEnd', do: [manaDebt(1)] },
  ],
});

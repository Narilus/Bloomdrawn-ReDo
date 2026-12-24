import {
  chargeUltimate,
  copyCard,
  createCard,
  damage,
  discardHand,
  draw,
  gainMana,
  gainResource,
  gainShield,
  gte,
  ifConsume,
  mul,
  refillMana,
  resource,
  stat,
  transcend,
  when,
  type CardDef,
  type Keyword,
} from '../../engine/index.ts';
import { card, character, p2, variant } from '../define.ts';

// The Flesh battery (the owner's draft, 13 Dec; answered 17 Dec; docs/notes/battery-kit.md). Not of
// the Bloom: pure, a deity or gifted believer that Flesh drew out. She feeds ultimates and copies
// cards. Names are working names. Numbers are the owner's; Strike and Defense are the survival kits'.

/** Transcended Abundance's lasting Mana: a hidden counter, so the HUD doesn't show it. */
const PLENTY = 'naftita-plenty';

export const libation = card({
  id: 'naftita.libation', name: 'Libation', owner: 'naftita', generated: true, cost: 0, target: 'none',
  effects: [gainMana(1), ifConsume('embryo', 1, [draw(1)])],
  text: 'Gain {effects.0.amount} Mana. Consume {effects.1.amount} Embryo: draw {effects.1.branch.0.count} card.',
});

// A Libation is Fleeting; from P5 it is Retained instead (owner, 17 Dec).
const pour = (retained: boolean) => createCard(libation, { keywords: [retained ? 'retain' : 'fleeting'] });
const LIBATION = (retained: boolean) => `create a Libation (${retained ? 'Retain' : 'Fleeting'}) in your hand`;

// Strike and Defense: the survival kits' amounts (owner, 17 Dec), and a consume that charges everyone.
export const strike = card({
  id: 'naftita.strike', name: 'Strike', owner: 'naftita', slot: 'strike', cost: 1, target: 'chosenEnemy', charge: 10,
  effects: [damage(mul(2.5, stat('attack'))), ifConsume('embryo', 1, [chargeUltimate(5, 'party')])],
  text: "Deal {effects.0.amount} damage. Consume {effects.1.amount} Embryo: charge every party member's ultimate by {effects.1.branch.0.amount}.",
});

export const defense = card({
  id: 'naftita.defense', name: 'Defense', owner: 'naftita', slot: 'defense', cost: 1, target: 'self', charge: 10,
  effects: [gainShield(mul(2.25, stat('defense'))), ifConsume('embryo', 1, [chargeUltimate(5, 'party')])],
  text: "Gain {effects.0.amount} Shield. Consume {effects.1.amount} Embryo: charge every party member's ultimate by {effects.1.branch.0.amount}.",
});

const blessingOf = (retained: boolean): Partial<CardDef> => ({
  effects: [chargeUltimate(35, 'target'), refillMana(), pour(retained), transcend()],
  text: `Charge target party member's ultimate by {effects.0.amount}. Refill your Mana. ${capital(LIBATION(retained))}. Transcend.`,
});

export const blessingOfPlenty = card({
  id: 'naftita.blessing-of-plenty', name: 'Blessing of Plenty', owner: 'naftita', slot: 'transcend', cost: 4, target: 'chosenAlly',
  keywords: ['exhaust'], charge: 35,
  ...(blessingOf(false) as Pick<CardDef, 'effects' | 'text'>),
});

const renewalOf = (retained: boolean): Pick<CardDef, 'effects' | 'text'> => ({
  effects: [discardHand(1), ifConsume('embryo', 1, [pour(retained)])],
  text: `Discard your hand, then draw that many cards plus 1. Consume {effects.1.amount} Embryo: ${LIBATION(retained)}.`,
});

export const renewal = card({
  id: 'naftita.renewal', name: 'Renewal', owner: 'naftita', slot: 'flavourA', cost: 2, target: 'none',
  ...renewalOf(false),
});

// Copies only another character's card (owner, 17 Dec): two Twinnings can't copy each other forever.
const twinningOf = (copy: Keyword, retained: boolean): Pick<CardDef, 'effects' | 'text'> => ({
  effects: [copyCard('hand', { otherOwner: true, costChange: -1, keywords: [copy] }), ifConsume('embryo', 1, [pour(retained)])],
  text:
    `Copy another character's card in your hand. The copy costs 1 less and is ${copy === 'retain' ? 'Retained' : 'Fleeting'}. ` +
    `Consume {effects.1.amount} Embryo: ${LIBATION(retained)}.`,
});

export const twinning = card({
  id: 'naftita.twinning', name: 'Twinning', owner: 'naftita', slot: 'flavourB', cost: 2, target: 'none',
  ...twinningOf('fleeting', false),
});

// Card rewards (the builder's drafts, 17 Dec, for the owner to approve).

export const anoint = card({
  id: 'naftita.anoint', name: 'Anoint', owner: 'naftita', reward: true, cost: 1, target: 'chosenAlly',
  effects: [chargeUltimate(10, 'target'), gainResource('embryo', 1)],
  text: "Charge target party member's ultimate by {effects.0.amount}. Gain {effects.1.amount} Embryo.",
});

export const ladenTable = card({
  id: 'naftita.laden-table', name: 'Laden Table', owner: 'naftita', reward: true, cost: 2, target: 'none',
  effects: [draw(2), ifConsume('embryo', 1, [gainMana(1)])],
  text: 'Draw {effects.0.count} cards. Consume {effects.1.amount} Embryo: gain {effects.1.branch.0.amount} Mana.',
});

// Potential: P3 Twinning's copies are Retained, not Fleeting; P5 Libations are Retained, not Fleeting.
export const twinningP3 = variant(twinning, 3, twinningOf('retain', false));
export const twinningP5 = variant(twinning, 5, twinningOf('retain', true));
export const renewalP5 = variant(renewal, 5, renewalOf(true));
export const blessingOfPlentyP5 = variant(blessingOfPlenty, 5, blessingOf(true));

// Bounty: whenever the party consumes Embryo (once per consume, however many), the lowest gauge that
// isn't full charges 10, a tie broken at random; P1, every member charges 10. It also pays out
// Transcended Abundance's lasting Mana at the start of each turn.
const bounty = (everyone: boolean) => ({
  name: 'Bounty', scope: 'combat' as const,
  text: everyone
    ? "Whenever the party consumes Embryo, charge every party member's ultimate by 10."
    : 'Whenever the party consumes Embryo, charge the lowest ultimate in the party by 10.',
  triggers: [
    { on: 'resourceConsumed' as const, filter: { resource: 'embryo', source: 'party' as const }, do: [chargeUltimate(10, everyone ? 'party' : 'lowest')] },
    { on: 'turnStart' as const, do: [when(gte(resource(PLENTY), 1), [gainMana(resource(PLENTY))])] },
  ],
});

// Abundance: a copy of a card from the draw pile, never a Transcend, free and Fleeting; P4, two copies.
// Transcended, it also gives 1 Mana at the start of each turn for the rest of combat, stacking.
const abundance = (copies: number) => {
  const copy = copyCard('draw', { notSlots: ['transcend'], cost: 0, keywords: ['fleeting'], ...(copies > 1 ? { copies } : {}) });
  const what = copies > 1 ? `Add ${copies} copies of it` : 'Add a copy of it';
  const text = `Choose a card in your draw pile other than a Transcend. ${what} to your hand that cost${copies > 1 ? '' : 's'} 0 and ${copies > 1 ? 'are' : 'is'} Fleeting.`;
  return {
    name: 'Abundance',
    text,
    effects: [copy],
    transcended: {
      text: `${text} For the rest of this combat, gain 1 more Mana at the start of each turn.`,
      effects: [copy, gainResource(PLENTY, 1)],
    },
  };
};

function capital(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// The Support line (owner, 17 Dec).
const STATS = { hp: 55, attack: 9, defense: 15 };

export const naftita = character({
  id: 'naftita', name: 'Naftita', title: 'the Twice-Given', domain: 'flesh',
  role: 'support',
  stats: STATS,
  cards: [strike, defense, blessingOfPlenty, renewal, twinning],
  passive: bounty(false),
  ultimate: abundance(1),
  dupes: [
    { text: "Bounty charges every party member's ultimate by 10 when the party consumes Embryo, instead of only the lowest.", passive: bounty(true) },
    p2(STATS),
    { text: "Twinning's copies are Retained, not Fleeting.", cards: { [twinning.id]: twinningP3.id } },
    { text: 'Abundance adds 2 copies to your hand instead of 1.', ultimate: abundance(2) },
    {
      text: 'Libations are Retained, not Fleeting.',
      cards: { [twinning.id]: twinningP5.id, [renewal.id]: renewalP5.id, [blessingOfPlenty.id]: blessingOfPlentyP5.id },
    },
  ],
});

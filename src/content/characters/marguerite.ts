import { clearStatuses, damage, draw, gainShield, gte, heal, hpLost, min, mul, percentOf, stat, transcend, when } from '../../engine/index.ts';
import { card, character, p2, variant } from '../define.ts';
import { bleed } from '../statuses/bleed.ts';
import { poison } from '../statuses/poison.ts';

// Survival kit, round 1 (approved by the owner, 9 Dec, with Field Dressing revised so she helps in
// Trials and Boss fights too; docs/notes/survival-kits.md). Numbers are placeholders for the lab. She
// supports time: she keeps slow engines alive long enough to pay off.

export const strike = card({
  id: 'marguerite.strike', name: 'Strike', owner: 'marguerite', slot: 'strike', cost: 1, target: 'chosenEnemy', charge: 10,
  effects: [damage(mul(2.5, stat('attack')))],
});

export const defense = card({
  id: 'marguerite.defense', name: 'Defense', owner: 'marguerite', slot: 'defense', cost: 1, target: 'self', charge: 10,
  effects: [gainShield(mul(2.25, stat('defense')))],
});

const cleanse = clearStatuses(bleed.id, poison.id);

export const triage = card({
  id: 'marguerite.triage', name: 'Triage', owner: 'marguerite', slot: 'flavourA', cost: 2, target: 'none',
  effects: [heal(percentOf(1.5, 'maxHp')), cleanse],
  text: 'Heal {effects.0.amount}[ HP]. Remove all Bleed and Poison from the party.',
});

export const tourniquet = card({
  id: 'marguerite.tourniquet', name: 'Tourniquet', owner: 'marguerite', slot: 'flavourB', cost: 2, target: 'self',
  effects: [gainShield(mul(2, stat('defense'))), when(gte(percentOf(50, 'maxHp'), percentOf(100, 'hp')), [heal(percentOf(3, 'maxHp'))])],
  text: 'Gain {effects.0.amount} Shield. If the party is at half HP or less, heal {effects.1.branch.0.amount}[ HP].',
});

export const fieldHospital = card({
  id: 'marguerite.field-hospital', name: 'Field Hospital', owner: 'marguerite', slot: 'transcend', cost: 3, target: 'none',
  keywords: ['exhaust'], charge: 35,
  effects: [heal(percentOf(3, 'maxHp')), draw(2), transcend()],
  text: 'Heal {effects.0.amount}[ HP]. Draw {effects.1.count} cards. Transcend.',
});

// Card rewards. Numbers are placeholders.

export const cleanBandage = card({
  id: 'marguerite.clean-bandage', name: 'Clean Bandage', owner: 'marguerite', reward: true, cost: 1, target: 'none',
  keywords: ['retain'],
  effects: [heal(percentOf(1.5, 'maxHp'))],
  text: 'Heal {effects.0.amount}[ HP].',
});

export const iodine = card({
  id: 'marguerite.iodine', name: 'Iodine', owner: 'marguerite', reward: true, cost: 1, target: 'none',
  effects: [cleanse, draw(1)],
  text: 'Remove all Bleed and Poison from the party. Draw {effects.1.count} card.',
});

// Field Dressing (owner, 9 Dec): at turn start, heal 20% of the HP lost since the last turn, at most
// 2% of max HP (P1 30%, at most 3%); and 2% when the party wins a fight. At P5 every heal the party
// receives in combat is 20% larger.
const fieldDressing = (share: number, cap: number, bonus = false) => ({
  name: 'Field Dressing', scope: 'combat' as const,
  text:
    `At the start of your turn, heal ${share * 100}% of the HP the party lost since your last turn, at most ${cap}% of max HP. When the party wins a fight, heal {triggers.1.do.0.amount}[ HP].` +
    (bonus ? ' Every heal the party receives in combat is 20% larger.' : ''),
  triggers: [
    { on: 'turnStart' as const, do: [when(gte(hpLost(), 1), [heal(min(mul(share, hpLost()), percentOf(cap, 'maxHp')))])] },
    { on: 'combatEnd' as const, filter: { outcome: 'victory' as const }, do: [heal(percentOf(2, 'maxHp'))] },
  ],
  ...(bonus && { modifiers: [{ value: 'heal' as const, step: 'outgoingMul' as const, amount: 1.2, on: 'party' as const }] }),
});

const STRETCHER = 'Heal {effects.0.amount}[ HP]. Remove all Bleed and Poison from the party.';
// Stretcher-Bearers heals 10% and cleanses (Transcended, Shield too); P4 heals 14%.
const stretcherBearers = (percent: number) => {
  const effects = [heal(percentOf(percent, 'maxHp')), cleanse];
  return {
    name: 'Stretcher-Bearers',
    text: STRETCHER,
    effects,
    transcended: { text: `${STRETCHER} Gain {effects.2.amount} Shield.`, effects: [...effects, gainShield(mul(3, stat('defense')))] },
  };
};

// P3: Triage costs 1.
export const triageP3 = variant(triage, 3, { cost: 1 });

const STATS = { hp: 50, attack: 12, defense: 12 };

export const marguerite = character({
  id: 'marguerite', name: 'Marguerite', title: 'the Expedition Medic', domain: 'unbound',
  role: 'support',
  stats: STATS,
  cards: [strike, defense, fieldHospital, triage, tourniquet],
  passive: fieldDressing(0.2, 2),
  ultimate: stretcherBearers(10),
  dupes: [
    { text: 'Field Dressing heals 30% of the HP lost since your last turn, up to 3% of max HP (up from 20% and 2%).', passive: fieldDressing(0.3, 3) },
    p2(STATS),
    { text: 'Triage costs 1 Mana.', cards: { [triage.id]: triageP3.id } },
    { text: 'Stretcher-Bearers heals 14% of max HP instead of 10%.', ultimate: stretcherBearers(14) },
    { text: 'Every heal the party receives in combat is 20% larger, from any source.', passive: fieldDressing(0.3, 3, true) },
  ],
});

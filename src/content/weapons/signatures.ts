import { add, applyStatus, cardHeld, chargeUltimate, damage, draw, eventAmount, eventHpLost, gainMana, gainResource, gainShield, gte, heal, ifConsume, manaDebtOwed, min, mul, percentOf, repeat, resource, stacks, stat, when } from '../../engine/index.ts';
import { pct, REINFORCE_PER_STEP, weapon } from '../define.ts';
import { bleed } from '../statuses/bleed.ts';
import { danceOfBells } from '../statuses/dance.ts';
import { RITE_BONUS, sacrifice } from '../statuses/sacrifice.ts';
import { freePursuit } from '../statuses/verdict.ts';
import { vulnerable } from '../statuses/vulnerable.ts';
import { weak } from '../statuses/weak.ts';

// The signature weapons (docs/notes/weapons.md; owner, 14 Nov; the survival kits' four, 12 Dec, in
// docs/notes/survival-kits.md; the Flesh battery's, 17 Dec, in docs/notes/battery-kit.md; the quartet kits' three, 20 Dec, in
// docs/notes/quartet-kits.md). Each is best on its character
// but names a mechanic, not a card, so a later character who shares it can use it. Effects say "the
// wielder". `p` is the reinforcement power, 1 at +0 to 1.5 at +5. Main stats are placeholders for the lab.

export const seedOrbStaff = weapon({
  id: 'weapon.seed-orb-staff', name: "Maelia's Seed-Orb Staff", rarity: 'ssr', signature: 'maelia',
  main: { stat: 'defense', amount: 30 },
  effect: (p) => ({
    text: `When the wielder consumes Embryo, the party gains Shield equal to ${pct(10 * p)}% of the wielder's Defense for each Embryo consumed.`,
    triggers: [{ on: 'resourceConsumed', filter: { source: 'self', resource: 'embryo' }, do: [gainShield(mul(0.1 * p, stat('defense'), eventAmount()))] }],
  }),
});

export const chalkCircleCenser = weapon({
  id: 'weapon.chalk-circle-censer', name: "Agathe's Chalk-Circle Censer", rarity: 'ssr', signature: 'agathe',
  main: { stat: 'attack', amount: 30 },
  effect: (p) => ({
    text: `The first time each turn the wielder gains Tentacles, Tentacles deal +${pct(10 * p)}% of the wielder's Attack for the rest of combat.`,
    triggers: [{ on: 'resourceGained', filter: { source: 'self', resource: 'tentacles' }, once: 'turn', do: [gainResource('potency', mul(0.1 * p, stat('attack')))] }],
  }),
});

export const vigilLamp = weapon({
  id: 'weapon.vigil-lamp', name: "Anthe's Vigil Lamp", rarity: 'ssr', signature: 'anthe',
  main: { stat: 'hp', amount: 30 },
  effect: (p) => ({
    text: `The wielder's Ritual cards deal ${pct(10 * p)}% more damage for each turn they've been held, up to 3 turns.`,
    modifiers: [{ value: 'damage', step: 'outgoingMul', keyword: 'ritual', amount: add(1, mul(0.1 * p, min(3, cardHeld()))) }],
  }),
});

export const sealedLedger = weapon({
  id: 'weapon.sealed-ledger', name: "Leonora's Sealed Ledger", rarity: 'ssr', signature: 'leonora',
  main: { stat: 'defense', amount: 30 },
  effect: (p) => ({
    text: `The wielder's cards that give Shield give extra Shield equal to ${pct(20 * p)}% of the wielder's Defense for each Mana owed.`,
    modifiers: [{ value: 'shield', step: 'flat', fromCard: true, amount: mul(0.2 * p, stat('defense'), manaDebtOwed()) }],
  }),
});

export const thornRapier = weapon({
  id: 'weapon.thorn-rapier', name: "Virelle's Thorn Rapier", rarity: 'ssr', signature: 'virelle',
  main: { stat: 'critDamage', amount: 24 },
  effect: (p) => ({
    text: `Bleed the wielder applies, from any source, is ${pct(20 * p)}% more.`,
    modifiers: [{ value: 'stacks', step: 'outgoingMul', status: bleed.id, amount: 1 + 0.2 * p }],
  }),
});

export const tornVeil = weapon({
  id: 'weapon.torn-veil', name: "Isadora's Torn Veil", rarity: 'ssr', signature: 'isadora',
  main: { stat: 'critRate', amount: 12 },
  effect: (p) => ({
    text: `While Dance of Bells is active, whoever used it, Tentacle hits have +${pct(15 * p)}% Crit Rate.`,
    modifiers: [{ value: 'critRate', step: 'flat', on: 'party', volley: true, amount: mul(15 * p, min(1, stacks(danceOfBells))) }],
  }),
});

export const foxfireGauntlet = weapon({
  id: 'weapon.foxfire-gauntlet', name: "Kibane's Foxfire Gauntlet", rarity: 'ssr', signature: 'kibane',
  main: { stat: 'attack', amount: 30 },
  effect: (p) => ({
    text: `The wielder's damage that consumes Essence is ${pct(20 * p)}% more.`,
    modifiers: [{ value: 'damage', step: 'outgoingMul', consumes: 'essence', amount: 1 + 0.2 * p }],
  }),
});

export const snareLine = weapon({
  id: 'weapon.snare-line', name: "Hester's Snare-Line", rarity: 'ssr', signature: 'hester',
  main: { stat: 'hp', amount: 30 },
  effect: (p) => ({
    text: `When an enemy skips an action or Falters, the party gains Shield equal to ${pct(10 * p)}% of the wielder's HP.`,
    triggers: [{ on: 'controlled', do: [gainShield(mul(0.1 * p, stat('hp')))] }],
  }),
});

/** Marguerite's Field Satchel's marker: the party fell below half, so the next turn pays out. Not a Domain counter, so the HUD doesn't show it. */
const SATCHEL = 'field-satchel';

export const sinewNeedle = weapon({
  id: 'weapon.sinew-needle', name: "Ottilie's Sinew Needle", rarity: 'ssr', signature: 'ottilie',
  main: { stat: 'hp', amount: 30 },
  effect: (p) => ({
    text: `Each time the wielder heals the party, all enemies gain Bleed equal to ${pct(50 * p)}% of the HP healed.`,
    triggers: [{ on: 'healed', filter: { source: 'self' }, do: [applyStatus(bleed, mul(0.5 * p, eventAmount()), 'allEnemies')] }],
  }),
});

export const chaliceStaff = weapon({
  id: 'weapon.chalice-staff', name: "Perpetua's Chalice-Staff", rarity: 'ssr', signature: 'perpetua',
  main: { stat: 'hp', amount: 30 },
  effect: (p) => ({
    text: `For each Tentacle the party gains, heal ${pct(1 * p)}% of max HP.`,
    triggers: [{ on: 'resourceGained', filter: { source: 'party', resource: 'tentacles' }, do: [heal(mul(eventAmount(), percentOf(1 * p, 'maxHp')))] }],
  }),
});

export const jadePestle = weapon({
  id: 'weapon.jade-pestle', name: "Yue's Jade Pestle", rarity: 'ssr', signature: 'yue',
  main: { stat: 'attack', amount: 30 },
  effect: (p) => ({
    text: `The first time each turn the wielder heals the party, all enemies take damage equal to ${pct(5 * p)}% of the wielder's Attack for each Essence, up to 20 Essence.`,
    triggers: [
      { on: 'healed', filter: { source: 'self' }, once: 'turn', do: [damage(mul(0.05 * p, stat('attack'), min(20, resource('essence'))), { target: 'allEnemies' })] },
    ],
  }),
});

export const fieldSatchel = weapon({
  id: 'weapon.field-satchel', name: "Marguerite's Field Satchel", rarity: 'ssr', signature: 'marguerite',
  main: { stat: 'defense', amount: 30 },
  effect: (p) => ({
    text: `When the party's HP falls below half, at the start of the next turn gain 1 Mana, and the party gains Shield equal to ${pct(50 * p)}% of the wielder's Defense.`,
    triggers: [
      // The moment it falls (an enemy's hit, Bleed, or a card's HP cost, which the owner allows as a
      // tactical choice, 12 Dec): below half now, at half or more before this damage. Falling twice
      // before the next turn still pays out once.
      {
        on: 'damageTaken',
        filter: { target: 'party' },
        do: [
          when(gte(percentOf(50, 'maxHp'), add(percentOf(100, 'hp'), 1)), [
            when(gte(add(percentOf(100, 'hp'), eventHpLost()), percentOf(50, 'maxHp')), [when(gte(0, resource(SATCHEL)), [gainResource(SATCHEL, 1)])]),
          ]),
        ],
      },
      { on: 'turnStart', do: [ifConsume(SATCHEL, 1, [gainMana(1), gainShield(mul(0.5 * p, stat('defense')))])] },
    ],
  }),
});

// The Flesh battery's: its Embryo and hand size don't scale, since multiplying them would break them;
// its charge per Embryo rises by 1 a step, 1 at +0 to 6 at +5 (owner, 17 Dec).
export const hornOfPlenty = weapon({
  id: 'weapon.horn-of-plenty', name: "Naftita's Horn of Plenty", rarity: 'ssr', signature: 'naftita',
  main: { stat: 'hp', amount: 30 },
  effect: (p) => {
    const charge = 1 + Math.round((p - 1) / REINFORCE_PER_STEP);
    return {
      text:
        "Each card the wielder plays, other than a Strike, gains 1 Embryo before it resolves. +1 hand size. " +
        `Each Embryo the wielder consumes charges the wielder's ultimate by ${charge}.`,
      triggers: [
        { on: 'cardPlayed', early: true, filter: { source: 'self', notSlots: ['strike'] }, do: [gainResource('embryo', 1)] },
        { on: 'handDrawn', do: [draw(1)] },
        { on: 'resourceConsumed', filter: { source: 'self', resource: 'embryo' }, do: [chargeUltimate(mul(charge, eventAmount()))] },
      ],
    };
  },
});

// The quartet kits' signatures (owner-approved 20 Dec; docs/notes/quartet-kits.md).

export const sealedDoor = weapon({
  id: 'weapon.sealed-door', name: "Faustina's Sealed Door", rarity: 'ssr', signature: 'faustina',
  main: { stat: 'defense', amount: 30 },
  effect: (p) => ({
    text: `When the wielder consumes Tentacles, the party gains Shield equal to ${pct(50 * p)}% of the wielder's Defense for each Tentacle consumed.`,
    triggers: [{ on: 'resourceConsumed', filter: { source: 'self', resource: 'tentacles' }, do: [gainShield(mul(0.5 * p, stat('defense'), eventAmount()))] }],
  }),
});

export const foundationStele = weapon({
  id: 'weapon.foundation-stele', name: "Lian's Foundation Stele", rarity: 'ssr', signature: 'lian',
  main: { stat: 'defense', amount: 30 },
  effect: (p) => ({
    text: `The first time each turn the wielder gains Shield, all enemies take damage equal to ${pct(50 * p)}% of the wielder's Defense.`,
    triggers: [{ on: 'shieldGained', filter: { source: 'self' }, once: 'turn', do: [damage(mul(0.5 * p, stat('defense')), { target: 'allEnemies' })] }],
  }),
});

// The kill's Mana stays 1 at every step; only the damage share scales (owner, 20 Dec).
export const lastWord = weapon({
  id: 'weapon.last-word', name: "Beatrix's Last Word", rarity: 'ssr', signature: 'beatrix',
  main: { stat: 'attack', amount: 30 },
  effect: (p) => ({
    text: `The wielder's cards deal ${pct(15 * p)}% more damage to enemies with Weak or Vulnerable. The first time each turn the wielder defeats an enemy, gain 1 Mana.`,
    modifiers: [{ value: 'damage', step: 'outgoingMul', fromCard: true, targetHas: [weak.id, vulnerable.id], amount: 1 + 0.15 * p }],
    triggers: [{ on: 'enemyDefeated', filter: { source: 'self' }, once: 'turn', do: [gainMana(1)] }],
  }),
});

// Sabina's (owner-approved 20 Dec; docs/notes/sabina-kit.md).
// Offering Rite converts 25% more a stack (+0; 37.5% at +5) while the wielder is in the party. The
// seeding stays 0.25 × Attack at every step; only the Rite bonus scales (the note's numbers).
export const votiveHeart = weapon({
  id: 'weapon.votive-heart', name: "Sabina's Votive Heart", rarity: 'ssr', signature: 'sabina',
  main: { stat: 'attack', amount: 30 },
  effect: (p) => ({
    text:
      `Offering Rite turns ${pct(25 * p)}% more damage into Sacrifice. At the end of your turn, inflict Sacrifice equal to 25% of the wielder's Attack ` +
      'on the enemy with the least Sacrifice, 3 times, choosing again each time.',
    triggers: [
      { on: 'combatStart', do: [gainResource(RITE_BONUS, Math.round(250 * p))] },
      { on: 'turnEnd', do: [repeat(3, [applyStatus(sacrifice, mul(0.25, stat('attack')), 'fewestStacks')])] },
    ],
  }),
});

// Aranea's (owner-approved 20 Dec; docs/notes/aranea-kit.md).
// The wielder's first Strike and first Defense each turn perform a Pursuit without spending a Thread,
// with 20% more Final Verdict (+0; 30% at +5). With Aranea wielding it her Thread bonus applies too;
// another wielder's Pursuits use her own Attack and only this bonus.
const spindlePursuit = (slot: 'strike' | 'defense', p: number) => ({
  on: 'cardPlayed' as const, filter: { source: 'self' as const, slots: [slot] }, once: 'turn' as const, do: freePursuit(1 + 0.2 * p),
});

export const spindle = weapon({
  id: 'weapon.spindle', name: "Aranea's Spindle", rarity: 'ssr', signature: 'aranea',
  main: { stat: 'attack', amount: 30 },
  effect: (p) => ({
    text:
      'The first time each turn the wielder plays Strike, and the first time she plays Defense, perform Pursuit: Sever the Thread without spending a Thread, ' +
      `inflicting ${pct(20 * p)}% more Final Verdict.`,
    triggers: [spindlePursuit('strike', p), spindlePursuit('defense', p)],
  }),
});

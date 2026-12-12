import { add, applyStatus, damage, eventAmount, gainMana, gainShield, gte, heal, hpLost, min, mul, percentOf, resource, stat, when } from '../../engine/index.ts';
import { pct, weapon } from '../define.ts';
import { bleed } from '../statuses/bleed.ts';

// The survival kits' signature weapons (owner, 12 Dec; docs/notes/survival-kits.md). They wait here
// with their characters until they have art. `p` is the reinforcement power, 1 at +0 to 1.5 at +5.
// Main stats are the SSR placeholders.

export const sutureChatelaine = weapon({
  id: 'weapon.suture-chatelaine', name: "Ottilie's Suture Chatelaine", rarity: 'ssr', signature: 'ottilie',
  main: { stat: 'hp', amount: 30 },
  effect: (p) => ({
    text: `Each time the wielder heals the party, all enemies gain Bleed equal to ${pct(10 * p)}% of the HP healed.`,
    triggers: [{ on: 'healed', filter: { source: 'self' }, do: [applyStatus(bleed, mul(0.1 * p, eventAmount()), 'allEnemies')] }],
  }),
});

export const chrismFlask = weapon({
  id: 'weapon.chrism-flask', name: "Perpetua's Chrism Flask", rarity: 'ssr', signature: 'perpetua',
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
    // It fell below half since the last turn: below half now, and at half or more when the enemy phase began.
    triggers: [
      {
        on: 'turnStart',
        do: [
          when(gte(percentOf(50, 'maxHp'), add(percentOf(100, 'hp'), 1)), [
            when(gte(add(percentOf(100, 'hp'), hpLost()), percentOf(50, 'maxHp')), [gainMana(1), gainShield(mul(0.5 * p, stat('defense')))]),
          ]),
        ],
      },
    ],
  }),
});

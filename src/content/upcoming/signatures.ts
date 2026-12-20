import { damage, eventAmount, gainMana, gainShield, mul, stat } from '../../engine/index.ts';
import { pct, weapon } from '../define.ts';
import { vulnerable } from '../statuses/vulnerable.ts';
import { weak } from '../statuses/weak.ts';

// The quartet kits' signatures (owner-approved 20 Dec; docs/notes/quartet-kits.md), waiting with
// their characters in `upcoming/`. Names are working names; main stats are placeholders for the lab.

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

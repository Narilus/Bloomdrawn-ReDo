import { applyStatus, gainResource, mul, repeat, stat } from '../../engine/index.ts';
import { pct, weapon } from '../define.ts';
import { RITE_BONUS, sacrifice } from './sacrifice.ts';

// Staged kits' signatures (docs/notes/sabina-kit.md); they join weapons/signatures.ts with their kits.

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

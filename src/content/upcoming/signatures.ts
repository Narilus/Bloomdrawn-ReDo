import { pct, weapon } from '../define.ts';
import { freePursuit } from './verdict.ts';

// Staged kits' signatures (docs/notes/aranea-kit.md); they join weapons/signatures.ts with their kits.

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

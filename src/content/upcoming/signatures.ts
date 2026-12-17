import { chargeUltimate, draw, eventAmount, gainResource, mul } from '../../engine/index.ts';
import { REINFORCE_PER_STEP, weapon } from '../define.ts';

// The Flesh battery's signature (owner, 17 Dec; docs/notes/battery-kit.md), waiting with her in
// `upcoming/`. Its Embryo and hand size don't scale, since multiplying them would break them; its
// charge per Embryo rises by 1 a step, 1 at +0 to 6 at +5 (owner, 17 Dec).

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

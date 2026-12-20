import { add, applyStatus, eventAmount, floor, loseHp, mul, percentOf, reduceStacks, resource, stacks } from '../../engine/index.ts';
import { status } from '../define.ts';

// The Rapture Sacrifice statuses (Sabina's kit, owner-approved 20 Dec; docs/notes/sabina-kit.md).
// Generic: any enemy can hold Sacrifice and Offering Rite, and the party can owe Self-Sacrifice.
// Numbers are placeholders for the lab.

/** Points added to the share of Sacrifice an enemy keeps after it ticks, past the half (P5's 25: three quarters). A hidden counter. */
export const SACRIFICE_KEEP = 'sacrifice-keep';
/** Tenths of a percent added to what each Offering Rite stack converts (Sabina's Votive Heart: 250 at +0, 375 at +5). A hidden counter, kept whole. */
export const RITE_BONUS = 'offering-rite-bonus';

const SACRIFICE = 'status.sacrifice';
const RITE = 'status.offering-rite';
const OWED = 'status.self-sacrifice';

// Damage equal to stacks on `statusTick`, ignoring Shield, as Bleed; then it keeps half, rounded down.
export const sacrifice = status({
  id: SACRIFICE, stacking: 'add',
  help: 'Takes damage equal to its Sacrifice at end of turn, ignoring Shield, then keeps half of it, rounded down.',
  triggers: [
    {
      on: 'statusTick',
      filter: { target: 'self' },
      do: [
        loseHp(stacks(SACRIFICE), { status: SACRIFICE }),
        reduceStacks(SACRIFICE, add(stacks(SACRIFICE), mul(-1, floor(mul(stacks(SACRIFICE), add(0.5, mul(0.01, resource(SACRIFICE_KEEP)))))))),
      ],
    },
  ],
});

// 1% a stack of the damage the party deals it becomes Sacrifice, fractions carried from hit to hit.
// It goes at the end of the party's turn, after the Sacrifice tick, and its carried fraction with it.
export const offeringRite = status({
  id: RITE, stacking: 'add', max: 20, endsWithTurn: true,
  help: "Each stack turns 1% of the damage the party deals it into Sacrifice. Up to 20. Gone at the end of the party's turn.",
  triggers: [
    {
      on: 'damageDealt',
      filter: { target: 'self', source: 'party' },
      do: [applyStatus({ id: SACRIFICE }, mul(eventAmount(), stacks(RITE), 0.01, add(1, mul(0.001, resource(RITE_BONUS)))), 'self', { carryOn: { id: RITE } })],
    },
  ],
});

// A debt in percent of the party's max HP, paid at the start of the party's next turn.
export const selfSacrifice = status({
  id: OWED, stacking: 'add',
  help: "At the start of your next turn, the party loses this percent of its max HP, ignoring Shield.",
  triggers: [
    {
      on: 'turnStart',
      do: [loseHp(mul(percentOf(1, 'maxHp'), stacks(OWED)), { target: 'party', status: OWED }), reduceStacks(OWED, stacks(OWED))],
    },
  ],
});

import { applyStatus, loseHp, manaDebt, percentOf } from '../../engine/index.ts';
import { card } from '../define.ts';
import { bleed } from '../statuses/bleed.ts';
import { weak } from '../statuses/weak.ts';

// Curses (docs/notes/run-variety.md, owner, 24 Dec): purely harmful party cards. The front member
// plays them and triggers from them. The four run-scoped Curses live in the run deck; Gnawing Doubt
// is combat-scoped and made in a fight by inflictCurse. Numbers are placeholders for tuning.

export const hollowAche = card({
  id: 'curse.hollow-ache', name: 'Hollow Ache', curse: 'run', cost: 1, target: 'none',
  effects: [loseHp(percentOf(3, 'hp'), { target: 'party' })],
  discarded: [loseHp(percentOf(6, 'hp'), { target: 'party' })],
  text: 'The party loses {effects.0.amount}[ HP ({effects.0.amount.percent}% of current)]. If discarded from your hand unplayed, the party loses {discarded.0.amount}[ HP ({discarded.0.amount.percent}% of current)] instead.',
});

export const tremblingHand = card({
  id: 'curse.trembling-hand', name: 'Trembling Hand', curse: 'run', cost: 1, target: 'none',
  effects: [applyStatus(weak, 1, 'self')],
  discarded: [applyStatus(weak, 2, 'self')],
  text: 'The party gains {effects.0.stacks} Weak. If discarded from your hand unplayed, the party gains {discarded.0.stacks} Weak instead.',
});

export const bloodBloom = card({
  id: 'curse.blood-bloom', name: 'Blood Bloom', curse: 'run', cost: 1, target: 'none',
  effects: [applyStatus(bleed, percentOf(1, 'maxHp'), 'self')],
  discarded: [applyStatus(bleed, percentOf(2, 'maxHp'), 'self')],
  text: "The party gains {effects.0.stacks} Bleed[ ({effects.0.stacks.percent}% of the party's max HP)]. If discarded from your hand unplayed, the party gains {discarded.0.stacks} Bleed[ ({discarded.0.stacks.percent}% of the party's max HP)] instead.",
});

export const sappingKnot = card({
  id: 'curse.sapping-knot', name: 'Sapping Knot', curse: 'run', cost: 0, target: 'none',
  effects: [manaDebt(2)],
  discarded: [manaDebt(3)],
  text: 'Take {effects.0.amount} Mana debt. If discarded from your hand unplayed, take {discarded.0.amount} Mana debt instead.',
});

// The first combat-scoped Curse: it plays for nothing, and harms the party if left in hand.
export const gnawingDoubt = card({
  id: 'curse.gnawing-doubt', name: 'Gnawing Doubt', curse: 'combat', generated: true, cost: 1, target: 'none',
  effects: [],
  discarded: [loseHp(percentOf(4, 'hp'), { target: 'party' })],
  text: 'If discarded from your hand unplayed, the party loses {discarded.0.amount}[ HP ({discarded.0.amount.percent}% of current)].',
});

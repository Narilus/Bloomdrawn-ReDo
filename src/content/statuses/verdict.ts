import { applyStatus, gte, mul, reduceStacks, stacks, stat, when, type Formula, type OpCall } from '../../engine/index.ts';
import { status } from '../define.ts';

// The Spirit Final Verdict statuses (Aranea's kit, owner-approved 20 Dec; docs/notes/aranea-kit.md).
// Final Verdict is generic: any enemy can hold it. Threads and the Loom statuses are the party's,
// shown as badges; Aranea's passive reads them. Numbers are placeholders for the lab.

/** The most Threads she can hold (3; 5 at P5), set by her passive at combat start. A hidden counter. */
export const THREAD_CAP = 'thread-cap';

// Deals no damage and never decays: an enemy whose stacks reach its current HP is executed at once.
export const finalVerdict = status({
  id: 'status.final-verdict', stacking: 'add', executes: true,
  help: 'Deals no damage and never fades. When its stacks reach the bearer\'s current HP, it is executed at once. A Boss loses only its current bar.',
  seeks: { name: 'Pursuit target', help: 'Pursuits land here: the enemy with the lowest HP. Ready a card to see where its Pursuits will go.' },
});

// Aranea's Final Verdict grows with each Thread she holds; Pursuits spend them.
export const threads = status({
  id: 'status.threads', stacking: 'add', max: 5, cap: THREAD_CAP, icon: 'thread',
  help: "Each Thread raises Aranea's Final Verdict. Guiding Strand gains one; a Pursuit spends one unless it says otherwise.",
});

// Bind the Loom, waiting for the next Weave the Verdict.
export const loomBound = status({
  id: 'status.loom-bound', stacking: 'add',
  help: 'The next Weave the Verdict creates 2 more Guiding Strands for each stack, then these go.',
});

// The Loom Is Set: for the rest of the combat.
export const loomSet = status({
  id: 'status.loom-set', stacking: 'refresh', max: 1,
  help: "The first time each turn another party member plays a card, Aranea performs a Pursuit without spending a Thread.",
});

// The Loom Closes: this turn only.
export const loomClosed = status({
  id: 'status.loom-closed', stacking: 'refresh', max: 1, endsWithTurn: true,
  help: 'This turn, whenever another party member plays a card, Aranea performs a Pursuit.',
});

// The Loom Closes, Transcended: this turn only.
export const threadsSpared = status({
  id: 'status.threads-spared', stacking: 'refresh', max: 1, endsWithTurn: true,
  help: "This turn, Aranea's Pursuits spend no Threads.",
});

/**
 * Pursuit: Sever the Thread, without spending a Thread: Final Verdict of 6 × Attack on the living
 * enemy with the lowest HP, times `bonus` (her Spindle's). Not a card play: nothing that watches
 * cards wakes. Her Thread bonus is her passive's modifier, so only Final Verdict she deals gets it.
 */
export const freePursuit = (bonus: Formula = 1): OpCall[] => [applyStatus(finalVerdict, mul(6, stat('attack'), bonus), 'lowestHp')];

/**
 * Pursuit: Sever the Thread: spends a Thread first, so the bonus is the count left; with none it does
 * nothing. While Threads Spared holds (The Loom Closes, Transcended) it spends none.
 */
export const pursuit = (): OpCall[] => [
  when(gte(stacks(threadsSpared), 1), freePursuit()),
  when(gte(0, stacks(threadsSpared)), [when(gte(stacks(threads), 1), [reduceStacks(threads, 1), ...freePursuit()])]),
];

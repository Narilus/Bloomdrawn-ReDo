import { add, applyStatus, damage, draw, gainShield, mul, stat, targetStacks, transcend, type CardDef, type ModifierDef } from '../../engine/index.ts';
import { card, character, p2, variant } from '../define.ts';
import { bleed } from '../statuses/bleed.ts';
import { poison } from '../statuses/poison.ts';
import { vulnerable } from '../statuses/vulnerable.ts';
import { weak } from '../statuses/weak.ts';

// Unbound's fourth and first Attacker (the quartet kits, owner-approved 20 Dec;
// docs/notes/quartet-kits.md): she marks an enemy with Weak and Vulnerable, then cashes them out.
// Names are working names; numbers are placeholders for the lab.

/** Weak and Vulnerable on the enemy aimed at, counted stack by stack. */
const marks = add(targetStacks(weak), targetStacks(vulnerable));

export const strike = card({
  id: 'beatrix.strike', name: 'Strike', owner: 'beatrix', slot: 'strike', cost: 1, target: 'chosenEnemy', charge: 10,
  effects: [damage(mul(2.2, stat('attack')))],
});

export const defense = card({
  id: 'beatrix.defense', name: 'Defense', owner: 'beatrix', slot: 'defense', cost: 1, target: 'self', charge: 10,
  effects: [gainShield(mul(2.67, stat('defense')))],
});

// Weak and Vulnerable land before the damage, so Verdict counts them.
export const indictment = card({
  id: 'beatrix.indictment', name: 'Indictment', owner: 'beatrix', slot: 'flavourA', cost: 2, target: 'chosenEnemy',
  effects: [applyStatus(weak, 1), applyStatus(vulnerable, 1), damage(mul(1.2, stat('attack')))],
  text: 'Apply {effects.0.stacks} Weak. Apply {effects.1.stacks} Vulnerable. Deal {effects.2.amount} damage.',
});

const reckoningOf = (cost: number): Pick<CardDef, 'cost' | 'effects' | 'text'> => ({
  cost,
  effects: [damage(add(mul(1.8, stat('attack')), mul(mul(0.4, stat('attack')), marks)))],
  text: 'Deal {effects.0.amount.add.0} damage, plus {effects.0.amount.add.1.mul.0} for each Weak and Vulnerable on the enemy.',
});

export const reckoning = card({
  id: 'beatrix.reckoning', name: 'Reckoning', owner: 'beatrix', slot: 'flavourB', target: 'chosenEnemy',
  ...reckoningOf(2),
});

export const theVerdictIsIn = card({
  id: 'beatrix.the-verdict-is-in', name: 'The Verdict Is In', owner: 'beatrix', slot: 'transcend', cost: 3, target: 'chosenEnemy',
  keywords: ['exhaust'], charge: 35,
  effects: [applyStatus(weak, 2), applyStatus(vulnerable, 2), draw(2), transcend()],
  text: 'Apply {effects.0.stacks} Weak and {effects.1.stacks} Vulnerable to an enemy. Draw {effects.2.count} cards. Transcend.',
});

// Card rewards.

export const keenRetort = card({
  id: 'beatrix.keen-retort', name: 'Keen Retort', owner: 'beatrix', reward: true, cost: 1, target: 'chosenEnemy',
  effects: [damage(mul(1.2, stat('attack'))), draw(1)],
  text: 'Deal {effects.0.amount} damage. Draw {effects.1.count} card.',
});

export const closingArgument = card({
  id: 'beatrix.closing-argument', name: 'Closing Argument', owner: 'beatrix', reward: true, cost: 2, target: 'allEnemies',
  effects: [damage(mul(1.4, stat('attack')), { target: 'allEnemies' })],
  text: 'Deal {effects.0.amount} damage to all enemies.',
});

// Potential: P3 Reckoning costs 1.
export const reckoningP3 = variant(reckoning, 3, reckoningOf(1));

// Verdict: her damage is 30% more (P1 45%) against an enemy with Weak or Vulnerable; P5, or Bleed or
// Poison. Her ultimate counts too: the note's Last Word sums are "before Verdict".
const verdict = (more: number, dots = false) => {
  const statuses = dots ? [weak, vulnerable, bleed, poison] : [weak, vulnerable];
  const modifier: ModifierDef = { value: 'damage', step: 'outgoingMul', targetHas: statuses.map((s) => s.id), amount: 1 + more / 100 };
  return {
    name: 'Verdict', scope: 'combat' as const,
    text: `She deals ${more}% more damage to enemies with Weak or Vulnerable${dots ? ', Bleed or Poison' : ''}.`,
    modifiers: [modifier],
  };
};

// Last Word, aimed at an enemy: 3 × Attack plus 1.5 × Attack for each Weak and Vulnerable on it;
// Transcended 4 and 2. P4 adds 1 × Attack to the base, Transcended too.
const lastWordOf = (base: number, each: number) => ({
  text: 'Deal {effects.0.amount.add.0} damage to an enemy, plus {effects.0.amount.add.1.mul.0} for each Weak and Vulnerable on it.',
  effects: [damage(add(mul(base, stat('attack')), mul(mul(each, stat('attack')), marks)))],
});
const lastWord = (bonus: number) => ({
  name: 'Last Word',
  target: 'chosenEnemy' as const,
  ...lastWordOf(3 + bonus, 1.5),
  transcended: lastWordOf(4 + bonus, 2),
});

// The Attacker line.
const STATS = { hp: 50, attack: 15, defense: 9 };

export const beatrix = character({
  id: 'beatrix', name: 'Beatrix', title: 'the Last Word', domain: 'unbound',
  role: 'attacker',
  stats: STATS,
  cards: [strike, defense, theVerdictIsIn, indictment, reckoning],
  passive: verdict(30),
  ultimate: lastWord(0),
  dupes: [
    { text: 'Verdict raises her damage against enemies with Weak or Vulnerable to 45%, up from 30%.', passive: verdict(45) },
    p2(STATS),
    { text: 'Reckoning costs 1 Mana.', cards: { [reckoning.id]: reckoningP3.id } },
    { text: "Last Word's base damage is 4 × her Attack instead of 3 × (Transcended, 5 × instead of 4 ×).", ultimate: lastWord(1) },
    { text: 'Verdict also raises her damage against enemies with Bleed or Poison.', passive: verdict(45, true) },
  ],
});

import { add, applyStatus, createCard, damage, draw, gainResource, gainShield, gte, loseHp, min, mul, percentOf, reduceStacks, repeat, resource, stacks, stat, transcend, when, type CardDef, type UltimateDef } from '../../engine/index.ts';
import { card, character, p2, variant } from '../define.ts';
import { finalVerdict, freePursuit, loomBound, loomClosed, loomSet, pursuit, THREAD_CAP, threads, threadsSpared } from '../statuses/verdict.ts';

// Spirit's Final Verdict Hybrid (owner-approved 20 Dec; docs/notes/aranea-kit.md): her Ritual writes
// Final Verdict onto every enemy, Guiding Strands buy Threads with the party's HP, and her Pursuits
// sentence the weakest; an enemy whose Final Verdict reaches its HP is executed at once. Names are
// working names; numbers are placeholders for the lab.

export const strike = card({
  id: 'aranea.strike', name: 'Strike', owner: 'aranea', slot: 'strike', cost: 1, target: 'chosenEnemy', charge: 10,
  effects: [damage(mul(2.5, stat('attack')))],
});

export const defense = card({
  id: 'aranea.defense', name: 'Defense', owner: 'aranea', slot: 'defense', cost: 1, target: 'self', charge: 10,
  effects: [gainShield(mul(2.25, stat('defense')))],
});

// 2% of the party's max HP, plus 0.2% for each Thread already held; then a Thread, up to the cap.
export const guidingStrand = card({
  id: 'aranea.guiding-strand', name: 'Guiding Strand', owner: 'aranea', generated: true, cost: 0, target: 'none', keywords: ['fleeting'],
  effects: [
    loseHp(add(percentOf(2, 'maxHp'), mul(percentOf(0.2, 'maxHp'), stacks(threads))), { target: 'party' }),
    applyStatus(threads, min(1, add(resource(THREAD_CAP), mul(-1, stacks(threads)))), 'self'),
  ],
  text: 'Lose 2% of max HP, plus 0.2% for each Thread you already have. Gain 1 Thread, up to the cap.',
});

// Final Verdict on every enemy, a Guiding Strand, and 2 more for each Bind the Loom waiting (which it uses up).
const weaveOf = (cost: number, ratio: number): Pick<CardDef, 'cost' | 'effects' | 'text'> => ({
  cost,
  effects: [
    applyStatus(finalVerdict, mul(ratio, stat('attack')), 'allEnemies'),
    createCard(guidingStrand),
    when(gte(stacks(loomBound), 1), [repeat(mul(2, stacks(loomBound)), [createCard(guidingStrand)]), reduceStacks(loomBound, stacks(loomBound))]),
  ],
  text: 'Inflict {effects.0.stacks} Final Verdict on all enemies. Create a Guiding Strand in your hand.',
});

export const weaveTheVerdict = card({
  id: 'aranea.weave-the-verdict', name: 'Weave the Verdict', owner: 'aranea', slot: 'flavourA', target: 'allEnemies',
  keywords: ['ritual'],
  ...weaveOf(3, 3),
});

export const bindTheLoom = card({
  id: 'aranea.bind-the-loom', name: 'Bind the Loom', owner: 'aranea', slot: 'flavourB', cost: 2, target: 'self',
  effects: [gainShield(mul(1.5, stat('defense'))), draw(1), applyStatus(loomBound, 1, 'self')],
  text: 'Gain {effects.0.amount} Shield. Draw {effects.1.count} card. The next time you play Weave the Verdict this combat, create 2 extra Guiding Strands in your hand.',
});

export const theLoomIsSet = card({
  id: 'aranea.the-loom-is-set', name: 'The Loom Is Set', owner: 'aranea', slot: 'transcend', cost: 4, target: 'self',
  keywords: ['exhaust'], charge: 35,
  effects: [createCard(guidingStrand), createCard(guidingStrand), applyStatus(loomSet, 1, 'self'), transcend()],
  text: 'Create 2 Guiding Strands in your hand. For the rest of this combat, the first time each turn another party member plays a card, perform Pursuit: Sever the Thread without spending a Thread. Transcend.',
});

// Card rewards.

export const measureTheThread = card({
  id: 'aranea.measure-the-thread', name: 'Measure the Thread', owner: 'aranea', reward: true, cost: 1, target: 'chosenEnemy',
  effects: [applyStatus(finalVerdict, mul(1.5, stat('attack'))), draw(1)],
  text: 'Inflict {effects.0.stacks} Final Verdict on an enemy. Draw {effects.1.count} card.',
});

export const cutTheThread = card({
  id: 'aranea.cut-the-thread', name: 'Cut the Thread', owner: 'aranea', reward: true, cost: 1, target: 'none',
  effects: freePursuit(),
  text: 'Perform Pursuit: Sever the Thread without spending a Thread: inflict {effects.0.stacks} Final Verdict on the enemy with the lowest HP.',
});

// Potential: P3 Weave the Verdict costs 2 and inflicts 4.5 × Attack.
export const weaveTheVerdictP3 = variant(weaveTheVerdict, 3, weaveOf(2, 4.5));

// Loom of Fate: each Thread she holds raises the Final Verdict she deals by `per`; Threads cap at `cap`.
// The Loom Is Set and The Loom Closes act through it: when another party member plays a card, it
// performs their Pursuits, with her Attack. The Loom Is Set's is the first such card each turn.
const loomOfFate = (per: number, cap: number) => ({
  name: 'Loom of Fate', scope: 'combat' as const,
  text: `Aranea's Final Verdict is increased by ${per * 100}% for each Thread she has. Threads cap at ${cap}.`,
  modifiers: [{ value: 'stacks' as const, step: 'outgoingMul' as const, status: finalVerdict.id, amount: add(1, mul(per, stacks(threads))) }],
  triggers: [
    { on: 'combatStart' as const, do: [gainResource(THREAD_CAP, cap)] },
    { on: 'cardPlayed' as const, filter: { source: 'other' as const }, once: 'turn' as const, do: [when(gte(stacks(loomSet), 1), freePursuit())] },
    { on: 'cardPlayed' as const, filter: { source: 'other' as const }, do: [when(gte(stacks(loomClosed), 1), pursuit())] },
  ],
});

// The Loom Closes: Shield, a Pursuit, then for the rest of the turn a Pursuit whenever another party
// member plays a card. Transcended, Pursuits spend no Threads this turn, the first included. P4 adds
// Final Verdict of 1.5 × Attack on all enemies, after the Shield and before the Pursuit.
const closesEffects = (spared: boolean, p4: boolean) => [
  gainShield(mul(2, stat('defense'))),
  ...(p4 ? [applyStatus(finalVerdict, mul(1.5, stat('attack')), 'allEnemies')] : []),
  ...(spared ? [applyStatus(threadsSpared, 1, 'self')] : []),
  ...pursuit(),
  applyStatus(loomClosed, 1, 'self'),
];
const CLOSES = 'Gain {effects.0.amount} Shield.';
const P4 = ' Inflict {effects.1.stacks} Final Verdict on all enemies.';
const theLoomCloses = (p4: boolean): UltimateDef => ({
  name: 'The Loom Closes',
  text: `${CLOSES}${p4 ? P4 : ''} Perform Pursuit: Sever the Thread. For the rest of this turn, whenever another party member plays a card, spend 1 Thread to perform Pursuit: Sever the Thread.`,
  effects: closesEffects(false, p4),
  transcended: {
    text: `${CLOSES}${p4 ? P4 : ''} Your Pursuits spend no Threads this turn. Perform Pursuit: Sever the Thread. For the rest of this turn, whenever another party member plays a card, perform Pursuit: Sever the Thread.`,
    effects: closesEffects(true, p4),
  },
});

const STATS = { hp: 50, attack: 12, defense: 12 };

export const aranea = character({
  id: 'aranea', name: 'Aranea', title: 'the Last Thread', domain: 'spirit',
  role: 'hybrid',
  stats: STATS,
  cards: [strike, defense, theLoomIsSet, weaveTheVerdict, bindTheLoom],
  passive: loomOfFate(0.1, 3),
  ultimate: theLoomCloses(false),
  dupes: [
    { text: 'Each Thread increases Final Verdict she inflicts by 15%, up from 10%.', passive: loomOfFate(0.15, 3) },
    p2(STATS),
    { text: 'Weave the Verdict costs 2 Mana and inflicts Final Verdict equal to 4.5 × her Attack, up from 3 ×.', cards: { [weaveTheVerdict.id]: weaveTheVerdictP3.id } },
    { text: 'The Loom Closes also inflicts Final Verdict equal to 1.5 × her Attack on all enemies.', ultimate: theLoomCloses(true) },
    { text: 'Threads cap at 5, instead of 3.', passive: loomOfFate(0.15, 5) },
  ],
});


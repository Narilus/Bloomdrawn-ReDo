import { applyStatus, clearStatuses, damage, gainShield, heal, summon, type IntentDef, type PhaseDef } from '../../engine/index.ts';
import { enemy } from '../define.ts';
import { vulnerable } from '../statuses/vulnerable.ts';
import { fieldSurgeon } from './field-surgeon.ts';
import { packPorter } from './pack-porter.ts';

// Band 3, the Lost Expedition (docs/notes/bestiary.md; owner, 31 Oct). Level-1 numbers are placeholders fitted by `npm run lab:depth`.
// Boss: the man who made his crew, still mostly a man. What he did is never told (bestiary-direction.md 4.2).
// Two bars; resists control. At Fruiting his second bar is Full Bloom instead.

const hits = (amount: number, times: number) => Array.from({ length: times }, () => damage(amount, { target: 'party' }));
const theRouse: IntentDef = { id: 'he-opens-himself', name: 'He Opens Himself', effects: [clearStatuses()] };
const callTheCrew: IntentDef = { id: 'call-the-crew', name: 'Call the Crew', effects: [summon(packPorter, 1, 1), summon(fieldSurgeon, 1, 1)] };
const graft = (id: string): IntentDef => ({ id, name: 'Graft', effects: [gainShield(30, 'leaderFirst'), heal(20, 'leaderFirst')] });

const muster: IntentDef[] = [
  { id: 'bone-saw', name: 'Bone Saw', effects: [damage(45, { target: 'party' })] },
  { id: 'survey', name: 'Survey', effects: [applyStatus(vulnerable, 2)] },
  callTheCrew,
];

/** His first bar is the Muster; `second` is his second bar. */
const leader = (id: string, description: string, second: PhaseDef) =>
  enemy({ id, name: 'The Expedition Leader', description, hp: 1320, size: 'huge', traits: ['resistsControl'], intents: muster, phases: [second] });

export const expeditionLeader = leader('enemy.expedition-leader', 'A tall, gaunt man in his fifties in a long oxblood survey coat, wire spectacles cracked across one lens. His chest is opened down the breastbone into a great flower of splayed rib-petals around a wet red heart, and he wears a calm, faint smile.', {
  name: 'Opened', hp: 1320, rouse: theRouse,
  intents: [
    graft('graft'),
    { id: 'needle-threads', name: 'Needle Threads', effects: hits(18, 3) },
    { id: 'the-last-incision', name: 'The Last Incision', effects: [damage(79, { target: 'party' })] },
  ],
});

export const expeditionLeaderFullBloom = leader('enemy.expedition-leader-full-bloom', 'His chest-flower has opened wider, its rib-petals reaching his shoulders and splitting the coat around them. He calls his crew to him again and again, and his last incision cuts deeper than before.', {
  name: 'Full Bloom', hp: 1320, rouse: theRouse,
  intents: [
    callTheCrew,
    graft('graft'),
    graft('graft-again'),
    { id: 'the-last-incision', name: 'The Last Incision', effects: [damage(86, { target: 'party' })] },
  ],
});

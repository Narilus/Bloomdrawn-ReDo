import { applyStatus, clearStatuses, damage, summon, type IntentDef, type PhaseDef } from '../../engine/index.ts';
import { enemy } from '../define.ts';
import { delay } from '../statuses/control.ts';
import { poison } from '../statuses/poison.ts';
import { vulnerable } from '../statuses/vulnerable.ts';
import { weak } from '../statuses/weak.ts';
import { sownHusk } from './garden-husk.ts';
import { grownPetalHorror } from './petal-horror.ts';

// Band 5, the source (docs/notes/bestiary.md). Level-1 numbers are placeholders fitted by `npm run lab:depth`.
// Boss: the root-heart in its cracked stone basin. Two bars; resists control. At Fruiting her
// second bar is Full Bloom instead.

const hits = (amount: number, times: number) => Array.from({ length: times }, () => damage(amount, { target: 'party' }));
const opening: IntentDef = { id: 'opening', name: 'Opening', effects: [clearStatuses()] };

const beating: IntentDef[] = [
  { id: 'pulse', name: 'Pulse', effects: [applyStatus(poison, 4)] },
  { id: 'root-spear', name: 'Root Spear', effects: [damage(49, { target: 'party' })] },
  { id: 'grow', name: 'Grow', effects: [summon(grownPetalHorror, 1, 2)] },
];

/** Her first bar is Beating; `second` is her second bar. */
const motherRootOf = (id: string, description: string, second: PhaseDef) =>
  enemy({ id, name: 'The Mother Root', description, hp: 1380, size: 'huge', traits: ['resistsControl'], intents: beating, phases: [second] });

export const motherRoot = motherRootOf('enemy.mother-root', 'A huge knot of thick roots twisted into the shape of a human heart, set in a cracked grey stone basin that its roots split and pour over. Its front is closed like a bud around a seam of raw-pink skin and soft gold pollen, and small blush flowers open across it.', {
  name: 'Flowering Heart', hp: 1380, rouse: opening,
  intents: [
    { id: 'pollen-breath', name: 'Pollen Breath', effects: [applyStatus(weak, 2), applyStatus(vulnerable, 1)] },
    { id: 'petal-storm', name: 'Petal Storm', effects: hits(14, 4) },
    { id: 'heartbloom', name: 'Heartbloom', effects: [damage(68, { target: 'party' })] },
  ],
});

export const motherRootFullBloom = motherRootOf('enemy.mother-root-full-bloom', 'At Full Bloom the seam down its front has opened into a glowing flowering heart, and its roots tear wider through the stone. It fruits Garden Husks and sends its petal storm one pass longer.', {
  name: 'Full Bloom', hp: 1380, rouse: opening,
  intents: [
    { id: 'fruit', name: 'Fruit', effects: [summon(sownHusk, 2, 2, delay)] },
    { id: 'petal-storm', name: 'Petal Storm', effects: hits(14, 5) },
    { id: 'heartbloom', name: 'Heartbloom', effects: [damage(75, { target: 'party' })] },
  ],
});

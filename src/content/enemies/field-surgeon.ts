import { applyStatus, damage, heal } from '../../engine/index.ts';
import { enemy } from '../define.ts';
import { bleed } from '../statuses/bleed.ts';

// Band 3, the Lost Expedition (docs/notes/bestiary.md; owner, 31 Oct). Level-1 numbers are placeholders fitted by `npm run lab:depth`.
// Buffer: four arms sutured on, each ending in a tool. Suture tends a hurt Boss or summoner first,
// else the most hurt ally, else herself (owner, 1 Nov).
// Lancet comes first, so her fights threaten before she falls (M6.12: a normal fight's worst turn is at least 10%).
export const fieldSurgeon = enemy({
  id: 'enemy.field-surgeon', name: 'Field Surgeon', hp: 45,
  description: 'Four arms in four different torn sleeves — oxblood wool, tan canvas, grey knit, faded blue cotton — joined to her shoulders by thick black sutures. Each arm ends in a tool in place of a hand: a lancet, forceps, a curved needle, a bone saw.',
  intents: [
    { id: 'lancet', name: 'Lancet', effects: [damage(22, { target: 'party' }), applyStatus(bleed, 5)] },
    { id: 'suture', name: 'Suture', effects: [heal(12, 'leaderFirst')] },
  ],
});

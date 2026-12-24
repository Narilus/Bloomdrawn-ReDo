import { applyStatus, damage, gainShield } from '../../engine/index.ts';
import { enemy } from '../define.ts';
import { bleed } from '../statuses/bleed.ts';

// Level-1 numbers retuned (owner, 31 Oct) against an Average build: see docs/notes/m6-depth.md, "The depth model".
// Elite defender: tests burst. Heavy Shield every other turn; resists control.
export const thornWallMatron = enemy({
  id: 'enemy.thorn-wall-matron', name: 'Thorn-Wall Matron', hp: 930, size: 'large', traits: ['resistsControl'],
  description: 'A towering figure of woven thorn-stems and petal-walls, a calm woman\'s face at the crown framed by a hood of thorns. Both forearms are broad shields of overlapping blush rose petals, and long thorns line her shoulders.',
  intents: [
    { id: 'wall', name: 'Wall', effects: [gainShield(75)] },
    { id: 'thorn-lash', name: 'Thorn Lash', effects: [damage(54, { target: 'party' }), applyStatus(bleed, 8)] },
    { id: 'wall-again', name: 'Wall', effects: [gainShield(75)] },
    { id: 'crush', name: 'Crush', effects: [damage(85, { target: 'party' })] },
  ],
});

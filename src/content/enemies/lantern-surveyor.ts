import { damage, gainShield, heal } from '../../engine/index.ts';
import { enemy } from '../define.ts';

// Level-1 numbers retuned (owner, 31 Oct) against an Average build: see docs/notes/m6-depth.md, "The depth model".
// Buffer: heals and shields its allies (owner, 19 Oct: Shield and heal for now).
// Swings first, so its fights threaten before it falls (M6.12: a normal fight's worst turn is at least 10%).
export const lanternSurveyor = enemy({
  id: 'enemy.lantern-surveyor', name: 'Lantern Surveyor', hp: 47,
  description: 'A lost expedition surveyor in a worn oxblood survey coat, a brass lantern raised in one hand, pack and rolled maps on his back. Pale shoots and small skin-petal flowers push from his collar and cuffs, and his eyes have gone glassy.',
  intents: [
    { id: 'lantern-swing', name: 'Lantern Swing', effects: [damage(27, { target: 'party' })] },
    { id: 'tend', name: 'Tend', effects: [heal(6, 'leaderFirst')] },
    { id: 'signal', name: 'Signal', effects: [gainShield(3, 'allies')] },
  ],
});

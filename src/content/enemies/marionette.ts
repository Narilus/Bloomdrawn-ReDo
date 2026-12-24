import { damage, gainShield } from '../../engine/index.ts';
import { enemy } from '../define.ts';

// The Ringmaster's Marionettes (docs/notes/trials.md): born in pairs, the second a step behind, so
// one Dances while the other Bows Shield onto him.
export const marionette = enemy({
  id: 'enemy.marionette', name: 'Marionette', hp: 50, size: 'small',
  description: 'A carved wooden dancer caught mid-pirouette on one pointed toe, its jointed limbs pinned with brass, its painted smile fixed. Gold strings rise from its wrists, knees and head into the air, and a closed blush bud grows at its collar.',
  intents: [
    { id: 'dance', name: 'Dance', effects: [damage(20, { target: 'party' })] },
    { id: 'bow', name: 'Bow', effects: [gainShield(20, 'leader')] },
  ],
});

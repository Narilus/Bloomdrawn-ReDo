import { damage, summon } from '../../engine/index.ts';
import { enemy } from '../define.ts';

// Level-1 numbers retuned (owner, 31 Oct) against an Average build: see docs/notes/m6-depth.md, "The depth model".
// Elite swarm: tests hitting many targets. Howls up whelps, two at most; resists control.
export const bloomRibWhelp = enemy({
  id: 'enemy.bloom-rib-whelp', name: 'Bloom-Rib Whelp', hp: 95, size: 'small',
  description: 'A grey hound puppy with oversized paws and a round puppy\'s head, a few blush petals opening along its small ribs and tiny pale shoots on its back. It crouches low and snaps.',
  intents: [{ id: 'bite', name: 'Bite', effects: [damage(24, { target: 'party' })] }],
});

export const houndMother = enemy({
  id: 'enemy.hound-mother', name: 'Hound Mother', hp: 520, size: 'large', traits: ['resistsControl'],
  description: 'A grey hound twice the size of the rest, braced on four legs with its ribs fully opened into a cage of blush petals. Pale shoots trail from its scarred flanks, and it howls up whelps to fight beside it.',
  intents: [
    { id: 'howl', name: 'Howl', effects: [summon(bloomRibWhelp, 2, 2)] },
    { id: 'rend', name: 'Rend', effects: [damage(37, { target: 'party' })] },
    { id: 'howl-again', name: 'Howl', effects: [summon(bloomRibWhelp, 2, 2)] },
  ],
});

import { damage, heal } from '../../engine/index.ts';
import { enemy } from '../define.ts';

// Band 4, the Calyx (docs/notes/bestiary.md; owner, 31 Oct). Level-1 numbers are placeholders fitted by `npm run lab:depth`.
// Elite: tests kill order. Two attending Pollinators Shield her; she heals herself; resists control.
export const pollenQueen = enemy({
  id: 'enemy.pollen-queen', name: 'The Pollen Queen', hp: 450, size: 'large', traits: ['resistsControl'],
  description: 'A great bee grown to carriage size, her abdomen a hanging lantern of thin gold-blush skin lit warmly from inside. Layered petals sweep behind her like a gown\'s train, and a crown of tall stamens tipped with gold pollen rises over her head.',
  intents: [
    { id: 'crush', name: 'Crush', effects: [damage(56, { target: 'party' })] },
    { id: 'royal-jelly', name: 'Royal Jelly', effects: [heal(50)] },
  ],
});

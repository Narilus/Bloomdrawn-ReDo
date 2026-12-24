import { damage, gainShield } from '../../engine/index.ts';
import { enemy } from '../define.ts';

// Band 2, the Thicket (docs/notes/bestiary.md; owner, 31 Oct). Level-1 numbers are placeholders fitted by `npm run lab:depth`.
// Defender: a boar's front half sutured to a badger's, its split spine a row of tulip cups.
export const thornbackBoar = enemy({
  id: 'enemy.thornback-boar', name: 'Thornback Boar', hp: 70,
  description: 'The front half of a heavy brown boar joined at the middle to the grey striped rump of a badger, under a band of black sutures and a collar of blush petals. Thorned rose stems stand in place of bristles, and its split spine opens into a row of cupped tulips glowing soft pink.',
  intents: [
    { id: 'root-down', name: 'Root Down', effects: [gainShield(10, 'allies')] },
    { id: 'gore', name: 'Gore', effects: [damage(40, { target: 'party' })] },
  ],
});

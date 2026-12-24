import { damage, summon } from '../../engine/index.ts';
import { enemy } from '../define.ts';

// Band 2, the Thicket (docs/notes/bestiary.md; owner, 31 Oct). Level-1 numbers are placeholders fitted by `npm run lab:depth`.
// Summoner: many hares grown into one mound under a peony. It sheds Kits, two at most.
export const kit = enemy({
  id: 'enemy.kit', name: 'Kit', hp: 14, size: 'small',
  description: 'A hare kit crouched low with its ears laid back and a single blush skin-petal flower opening on its back. Pale root threads run from the flower into its fur.',
  intents: [{ id: 'nip', name: 'Nip', effects: [damage(14, { target: 'party' })] }],
});

export const litterMound = enemy({
  id: 'enemy.litter-mound', name: 'Litter-Mound', hp: 130,
  description: 'A low, wide mound of many grey-brown hares grown together into one body, their long ears and closed-eyed heads pushing out across its surface. A ring of black sutures rings each neck, and one large blush peony opens on top.',
  intents: [
    { id: 'shed', name: 'Shed', effects: [summon(kit, 1, 2)] },
    { id: 'smother', name: 'Smother', effects: [damage(40, { target: 'party' })] },
  ],
});

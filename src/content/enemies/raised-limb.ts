import { damage } from '../../engine/index.ts';
import { enemy } from '../define.ts';

// The Veiled Hierophant's Tentacles (docs/notes/trials.md): small, and each Lashes every turn, so
// her count grows unless you cut it down. Her Sermon's Fervour raises every Lash.
export const raisedLimb = enemy({
  id: 'enemy.raised-limb', name: 'Raised Limb', hp: 40, size: 'small',
  description: 'A thick tentacle as tall as a person, rising upright from a chalk circle on a broken flagstone, bands of pale stitched skin and a strip of bruise-violet stole around its middle. Its tip curls forward and opens into a blush flower with a centre of dripping ivory wax.',
  intents: [{ id: 'lash', name: 'Lash', effects: [damage(17, { target: 'party' })] }],
});

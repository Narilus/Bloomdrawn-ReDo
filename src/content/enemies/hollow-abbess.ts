import { applyStatus, clearStatuses, damage, summon, type IntentDef, type PhaseDef } from '../../engine/index.ts';
import { enemy } from '../define.ts';
import { vulnerable } from '../statuses/vulnerable.ts';
import { weak } from '../statuses/weak.ts';
import { rootSwornNovice } from './root-sworn-novice.ts';

// The M4 Boss (docs/notes/m4-run.md): the Bloom cult's abbess, half taken into a root-tree. Two HP
// bars (owner, 27 Oct: 500 each; 1,025 since the M6 retune, owner, 31 Oct); resists control. At Fruiting her second phase is Full Bloom instead of Rooted.
// Level-1 numbers retuned (owner, 31 Oct) against an Average build, her biggest hit half the party's
// HP: see docs/notes/m6-depth.md, "The depth model".

const callTheFaithful: IntentDef = { id: 'call-the-faithful', name: 'Call the Faithful', effects: [summon(rootSwornNovice, 2, 2)] };

const sermon: IntentDef[] = [
  { id: 'censer-sermon', name: 'Censer Sermon', effects: [applyStatus(weak, 2)] },
  { id: 'crozier-blow', name: 'Crozier Blow', effects: [damage(46, { target: 'party' })] },
  callTheFaithful,
];

/** Her first bar is the Sermon; `second` is her second bar. */
const abbess = (id: string, description: string, second: PhaseDef) =>
  enemy({ id, name: 'The Hollow Abbess', description, hp: 1230, size: 'huge', traits: ['resistsControl'], intents: sermon, phases: [second] });

export const hollowAbbess = abbess('enemy.hollow-abbess', 'A towering abbess half grown into a root-tree, bruise-violet vestments with brass embroidery over thick pale roots that split from her waist and grip the ground. Where her face should be is a smooth dark hollow ringed with ivory lilies, and her right hand holds a tall brass crozier wound with blush petals.', {
  name: 'Rooted', hp: 1230,
  rouse: { id: 'taking-root', name: 'Taking Root', effects: [clearStatuses()] },
  intents: [
    { id: 'root-lash', name: 'Root Lash', effects: [damage(22, { target: 'party' }), damage(22, { target: 'party' })] },
    { id: 'grasping-roots', name: 'Grasping Roots', effects: [applyStatus(vulnerable, 2)] },
    { id: 'bloom-burst', name: 'Bloom Burst', effects: [damage(77, { target: 'party' })] },
  ],
});

export const hollowAbbessFullBloom = abbess('enemy.hollow-abbess-full-bloom', 'At Full Bloom the hollow where her face was is fringed with opening lilies, and her roots press wider through the vestments. Her lash sweeps three times, a pollen choir carries her blessing, and the faithful crowd to her call.', {
  name: 'Full Bloom', hp: 1230,
  rouse: { id: 'blossoming', name: 'Blossoming', effects: [clearStatuses()] },
  intents: [
    { id: 'root-lash', name: 'Root Lash', effects: [damage(22, { target: 'party' }), damage(22, { target: 'party' }), damage(22, { target: 'party' })] },
    { id: 'pollen-choir', name: 'Pollen Choir', effects: [applyStatus(weak, 2), applyStatus(vulnerable, 2)] },
    callTheFaithful,
    { id: 'bloom-burst', name: 'Bloom Burst', effects: [damage(89, { target: 'party' })] },
  ],
});

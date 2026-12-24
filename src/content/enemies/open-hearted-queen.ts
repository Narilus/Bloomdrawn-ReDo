import { applyStatus, clearStatuses, damage, drawFewer, repeat, stacks, summon, type IntentDef, type PhaseDef } from '../../engine/index.ts';
import { enemy } from '../define.ts';
import { bleed } from '../statuses/bleed.ts';
import { delay } from '../statuses/control.ts';
import { vines } from '../statuses/vines.ts';
import { heartBud } from './heart-bud.ts';

// Band 5, the source (docs/notes/bestiary.md). Level-1 numbers are placeholders fitted by `npm run lab:depth`.
// Boss, and always the Boss at Depth 50 (owner, 1 Nov): a queen grown into her bone-and-root throne,
// her chest opened into a flower. She never strikes for herself; she welcomes you, and her Vines
// grow every cycle. She starts with 2. Two bars; resists control. Her Rouse clears her Vines, so
// breaking the first bar fast takes away what they grew. At Fruiting her second bar is Full Bloom.

const theVines: IntentDef = { id: 'the-vines', name: 'The Vines', effects: [repeat(stacks(vines), [damage(18, { target: 'party' })])] };
const bearTheCourt: IntentDef = { id: 'bear-the-court', name: 'Bear the Court', effects: [summon(heartBud, 2, 2, delay)] };
const ecstasy: IntentDef = { id: 'ecstasy', name: 'Ecstasy', effects: [applyStatus(vines, 3, 'self')] };
const lastEmbrace = (amount: number): IntentDef => ({ id: 'the-last-embrace', name: 'The Last Embrace', effects: [damage(amount, { target: 'party' })] });
const opensHerArms: IntentDef = { id: 'she-opens-her-arms', name: 'She Opens Her Arms', effects: [clearStatuses()] };

const enthroned: IntentDef[] = [
  { id: 'embrace', name: 'Embrace', effects: [drawFewer(1), applyStatus(vines, 1, 'self')] },
  theVines,
  bearTheCourt,
];

/** Her first bar is Enthroned; `second` is her second bar. */
const queenOf = (id: string, description: string, second: PhaseDef) =>
  enemy({
    id, name: 'The Open-Hearted Queen', description, hp: 1440, size: 'huge', traits: ['resistsControl'], intents: enthroned, phases: [second],
    triggers: [{ on: 'combatStart', do: [applyStatus(vines, 2, 'self')] }],
  });

export const openHeartedQueen = queenOf('enemy.open-hearted-queen', 'A regal woman grown into a tall throne of pale bone and woven root, her long gown of layered blush and ivory petals pouring down the steps into roots. Her chest is opened into a great flower of splayed rib-petals around a glowing red heart, and a crown of ivory lilies sits above her calm, half-closed eyes.', {
  name: 'Unveiled', hp: 1440, rouse: opensHerArms,
  intents: [ecstasy, theVines, { id: 'heartbeat', name: 'Heartbeat', effects: [applyStatus(bleed, 10)] }, lastEmbrace(98)],
});

export const openHeartedQueenFullBloom = queenOf('enemy.open-hearted-queen-full-bloom', 'At Full Bloom the petals of her gown and the fan behind her throne have opened wide, and her heart glows through the flower in her chest. She calls her brood earlier, grows her vines faster, and her last embrace closes harder.', {
  name: 'Full Bloom', hp: 1440, rouse: opensHerArms,
  intents: [bearTheCourt, ecstasy, theVines, lastEmbrace(109)],
});

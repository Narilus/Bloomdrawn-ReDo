import { event } from '../define.ts';

// The M3 Events (docs/notes/m3-labyrinth.md, owner, 19 Oct). Choosing is mandatory once the party
// stands on one, and every choice ticks the Bloom clock. HP costs are a share of current HP. The
// scene text is a draft; numbers are placeholders.

export const surveyPack = event({
  id: 'event.survey-pack', name: 'The Abandoned Survey Pack',
  text: 'A canvas pack lies against the root wall, its straps chewed through. A purse of Obols sits on top. Under it is a sealed tin, warm to the touch, with brown resin seeping from the lid.',
  choices: [
    { label: 'Take the Obols', outcomes: [{ do: 'obols', amount: 30 }] },
    { label: 'Take the sealed tin', outcomes: [{ do: 'relic', tier: 'common' }, { do: 'loseHp', percent: 10 }] },
  ],
});

export const censer = event({
  id: 'event.censer', name: 'The Censer Left Burning',
  text: 'A brass censer hangs from a hook in the ceiling, still smoking. The smoke is yellow and smells of pollen and warm milk.',
  choices: [
    { label: 'Breathe it in', outcomes: [{ do: 'charge', amount: 20 }, { do: 'symptom' }] },
    { label: 'Snuff it', outcomes: [] },
  ],
});

export const kneelingGardener = event({
  id: 'event.kneeling-gardener', name: 'The Kneeling Gardener',
  text: 'A woman in a mud-stiff apron kneels among the roots, her knees grown into the soil. A pair of iron shears hangs from her belt.',
  choices: [
    { label: 'Help her up', outcomes: [{ do: 'heal', percent: 15 }] },
    { label: 'Take her shears', outcomes: [{ do: 'relic', tier: 'uncommon' }, { do: 'tick', count: 1 }] },
  ],
});

export const seedVault = event({
  id: 'event.seed-vault', name: 'The Seed Vault',
  text: 'An iron door is set into the root wall, with a coin slot at its centre. Through the grille, something rests on a green velvet cushion.',
  choices: [
    { label: 'Pay for what is inside', outcomes: [{ do: 'pay', amount: 40 }, { do: 'relic', tier: 'rare' }] },
    { label: 'Leave', outcomes: [] },
  ],
});

// The M3 Event wave (docs/notes/run-variety.md, owner, 24 Dec): two Events offer a run-scoped Curse.

export const gildedWound = event({
  id: 'event.gilded-wound', name: 'The Gilded Wound',
  text: 'A seam of gold runs through the root, wet and warm. It pulses when you come near.',
  choices: [
    { label: 'Break off a piece', outcomes: [{ do: 'relic', tier: 'rare' }, { do: 'curse' }] },
    { label: 'Scrape the dust', outcomes: [{ do: 'obols', amount: 45 }] },
  ],
});

export const kindNurse = event({
  id: 'event.kind-nurse', name: 'The Kind Nurse',
  text: 'A woman in a stained apron offers a cup of dark tea. Her other hand rests on a small locked box.',
  choices: [
    { label: 'Drink', outcomes: [{ do: 'heal', percent: 30 }, { do: 'curse' }] },
    { label: 'Take the box', outcomes: [{ do: 'pay', amount: 35 }, { do: 'relic', tier: 'uncommon' }] },
    { label: 'Decline', outcomes: [] },
  ],
});

export const houndsCollar = event({
  id: 'event.hounds-collar', name: "The Hound's Collar",
  text: 'A hound lies asleep beside its kill, a brass charm hanging from its collar.',
  choices: [
    { label: 'Take the charm', outcomes: [{ do: 'charge', amount: 15 }] },
    { label: 'Take the collar', outcomes: [{ do: 'relic', tier: 'common' }, { do: 'loseHp', percent: 8 }] },
    { label: 'Leave it', outcomes: [] },
  ],
});

export const emptyShrine = event({
  id: 'event.empty-shrine', name: 'The Empty Shrine',
  text: 'A wayside shrine sits empty, its offering bowl still full.',
  choices: [
    { label: 'Take the offerings', outcomes: [{ do: 'obols', amount: 30 }] },
    { label: 'Leave a coin', outcomes: [{ do: 'pay', amount: 15 }, { do: 'heal', percent: 20 }] },
    { label: 'Pass by', outcomes: [] },
  ],
});

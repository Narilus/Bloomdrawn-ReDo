import { z } from 'zod';
import { EVENT_TYPES, formulaSchema } from '../engine/index.ts';

// Shape checks for each definition family. Operation arguments are checked separately
// against each operation's own schema (see registry.ts).

const id = z.string().regex(/^[a-z0-9]+(?:[.-][a-z0-9]+)*$/, 'IDs are lowercase, namespaced with dots and dashes');
const opCall = z.looseObject({ op: z.string().min(1) });

const trigger = z.strictObject({
  on: z.enum(EVENT_TYPES),
  filter: z
    .strictObject({
      source: z.enum(['self', 'other', 'party']).optional(),
      target: z.enum(['self', 'party']).optional(),
      resource: z.string().optional(),
      status: id.optional(),
      direct: z.literal(true).optional(),
      fromCard: z.literal(true).optional(),
      slots: z.array(z.enum(['strike', 'defense', 'transcend', 'flavourA', 'flavourB'])).optional(),
      notSlots: z.array(z.enum(['strike', 'defense', 'transcend', 'flavourA', 'flavourB'])).optional(),
      keyword: z.enum(['retain', 'ritual', 'exhaust', 'fleeting']).optional(),
      outcome: z.literal('victory').optional(),
      notVia: z.string().min(1).optional(),
    })
    .optional(),
  once: z.literal('turn').optional(),
  early: z.literal(true).optional(),
  do: z.array(opCall).min(1),
});

const slot = z.enum(['strike', 'defense', 'transcend', 'flavourA', 'flavourB']);
const keyword = z.enum(['retain', 'ritual', 'exhaust', 'fleeting']);

const modifier = z
  .strictObject({
    value: z.enum(['damage', 'shield', 'volleys', 'stacks', 'stackLoss', 'critRate', 'heal', 'overheal']),
    step: z.enum(['flat', 'outgoingMul', 'incomingMul']),
    amount: formulaSchema,
    status: id.optional(),
    on: z.enum(['enemies', 'party']).optional(),
    fromCard: z.literal(true).optional(),
    keyword: keyword.optional(),
    slot: slot.optional(),
    volley: z.literal(true).optional(),
    consumes: z.string().min(1).optional(),
    targetHas: z.array(id).min(1).optional(),
  })
  .refine((m) => m.value !== 'critRate' || m.step === 'flat', 'Crit rate is flat.')
  .refine((m) => m.value !== 'volleys' || m.step === 'flat', 'Extra volleys are flat.')
  .refine((m) => m.value !== 'overheal' || m.step === 'flat', 'Overheal to Shield is flat.')
  .refine((m) => m.status === undefined || m.value === 'stacks' || m.value === 'stackLoss', 'Only stacks and stack loss name a status.');

const intent = z.strictObject({ id, name: z.string().min(1), effects: z.array(opCall).min(1) });

const hooks = {
  triggers: z.array(trigger).optional(),
  modifiers: z.array(modifier).optional(),
};

const stats = z.strictObject({ hp: z.int().positive(), attack: z.int().min(0), defense: z.int().min(0) });
const passive = z.strictObject({ name: z.string().min(1), scope: z.enum(['combat', 'run']), text: z.string().min(1), ...hooks });
const ultimate = z.strictObject({
  name: z.string().min(1),
  text: z.string().min(1),
  target: z.literal('chosenEnemy').optional(),
  effects: z.array(opCall).min(1),
  transcended: z.strictObject({ text: z.string().min(1), effects: z.array(opCall).min(1) }).optional(),
});
const dupe = z.strictObject({
  text: z.string().min(1),
  stats: stats.optional(),
  passive: passive.optional(),
  cards: z.record(id, id).optional(),
  ultimate: ultimate.optional(),
});

export const schemas = {
  card: z.strictObject({
    kind: z.literal('card'),
    id,
    name: z.string().min(1),
    owner: id.optional(),
    domain: id.optional(),
    reward: z.literal(true).optional(),
    slot: z.enum(['strike', 'defense', 'transcend', 'flavourA', 'flavourB']).optional(),
    cost: z.int().min(0),
    target: z.enum(['none', 'self', 'party', 'chosenEnemy', 'chosenAlly', 'allEnemies']),
    keywords: z.array(z.enum(['retain', 'ritual', 'exhaust', 'fleeting'])).optional(),
    generated: z.boolean().optional(),
    curse: z.enum(['run', 'combat']).optional(),
    text: z.string().min(1).optional(),
    charge: z.int().positive().optional(),
    // A Curse may have no effects (it plays for nothing); validation rejects empty effects otherwise.
    effects: z.array(opCall),
    discarded: z.array(opCall).min(1).optional(),
    variantOf: id.optional(),
  }),
  character: z.strictObject({
    kind: z.literal('character'),
    id,
    name: z.string().min(1),
    title: z.string().min(1).optional(),
    domain: z.enum(['flesh', 'rapture', 'spirit', 'unbound']),
    // How her stats grow (docs/notes/m6-scaling.md, 4.5; owner, 31 Oct): every character has one.
    role: z.enum(['attacker', 'sentinel', 'support', 'hybrid']),
    stats,
    cards: z.array(id),
    passive: passive.optional(),
    ultimate: ultimate.optional(),
    // P1 to P5 (DESIGN.md).
    dupes: z.array(dupe).max(5).optional(),
  }),
  enemy: z.strictObject({
    kind: z.literal('enemy'),
    id,
    name: z.string().min(1),
    description: z.string().min(1),
    hp: z.int().positive(),
    intents: z.array(intent).optional(),
    phases: z.array(z.strictObject({ name: z.string().min(1), hp: z.int().positive(), rouse: intent, intents: z.array(intent).min(1) })).optional(),
    traits: z.array(z.literal('resistsControl')).optional(),
    size: z.enum(['small', 'normal', 'large', 'huge']).optional(),
    ...hooks,
  }),
  status: z.strictObject({
    kind: z.literal('status'),
    id,
    stacking: z.enum(['add', 'refresh', 'highest']),
    max: z.int().positive().optional(),
    icon: z.string().min(1).optional(),
    help: z.string().min(1).optional(),
    skipsAction: z.enum(['advance', 'hold']).optional(),
    resistedAs: id.optional(),
    endsAfterAction: z.boolean().optional(),
    wardsDamage: z.literal(true).optional(),
    executes: z.literal(true).optional(),
    lasts: z.enum(['ownTurns', 'opposingTurns']).optional(),
    endsWithTurn: z.literal(true).optional(),
    cap: z.string().min(1).optional(),
    seeks: z.strictObject({ name: z.string().min(1), help: z.string().min(1) }).optional(),
    ...hooks,
  }),
  relic: z.strictObject({
    kind: z.literal('relic'),
    id,
    name: z.string().min(1),
    tier: z.enum(['common', 'uncommon', 'rare', 'cursed']),
    text: z.string().min(1),
    ...hooks,
  }),
  motif: z.strictObject({
    kind: z.literal('motif'),
    id,
    place: z.enum(['start', 'route', 'end', 'side']),
    // Cells from the legend in src/game/motif.ts, or spaces.
    rows: z.array(z.string().regex(/^[EXo.FLBVSCYK ]*$/, 'only legend characters and spaces')).min(1),
  }),
  event: z.strictObject({
    kind: z.literal('event'),
    id,
    name: z.string().min(1),
    text: z.string().min(1),
    choices: z
      .array(
        z.strictObject({
          label: z.string().min(1),
          outcomes: z.array(
            z.discriminatedUnion('do', [
              z.strictObject({ do: z.literal('obols'), amount: z.int().positive() }),
              z.strictObject({ do: z.literal('pay'), amount: z.int().positive() }),
              z.strictObject({ do: z.literal('relic'), tier: z.enum(['common', 'uncommon', 'rare', 'cursed']) }),
              z.strictObject({ do: z.literal('loseHp'), percent: z.number().positive().max(100) }),
              z.strictObject({ do: z.literal('heal'), percent: z.number().positive().max(100) }),
              z.strictObject({ do: z.literal('charge'), amount: z.int().positive() }),
              z.strictObject({ do: z.literal('symptom') }),
              z.strictObject({ do: z.literal('curse') }),
              z.strictObject({ do: z.literal('tick'), count: z.int().positive() }),
            ]),
          ),
        }),
      )
      .min(2)
      .max(3),
  }),
  encounter: z.strictObject({
    kind: z.literal('encounter'),
    id,
    tier: z.enum(['normal', 'elite', 'boss']),
    enemies: z.array(z.union([id, z.strictObject({ enemy: id, hp: z.int().positive().optional(), status: id.optional(), slot: z.int().min(0).max(3).optional() })])).min(1).max(4),
    fruiting: id.optional(),
  }),
  domain: z.strictObject({
    kind: z.literal('domain'),
    id,
    name: z.string().min(1),
    resources: z.array(z.strictObject({ id, name: z.string().min(1), start: formulaSchema.optional(), amount: z.literal(true).optional() })),
    anyTeam: z.literal(true).optional(),
    material: id.optional(),
    triggers: hooks.triggers,
    counter: z
      .strictObject({
        label: z.string().min(1),
        icon: z.string().min(1).optional(),
        help: z.string().min(1).optional(),
        count: formulaSchema,
        each: formulaSchema.optional(),
      })
      .optional(),
  }),
  weapon: z.strictObject({
    kind: z.literal('weapon'),
    id,
    name: z.string().min(1),
    rarity: z.enum(['ssr', 'sr', 'r']),
    domain: id.optional(),
    signature: id.optional(),
    main: z.strictObject({ stat: z.enum(['hp', 'attack', 'defense', 'critRate', 'critDamage']), amount: z.number().positive() }),
    // +0 to +5 (docs/notes/weapons.md).
    steps: z.array(z.strictObject({ text: z.string().min(1), ...hooks })).length(6),
  }),
};

export type Kind = keyof typeof schemas;
export const KINDS = Object.keys(schemas) as Kind[];

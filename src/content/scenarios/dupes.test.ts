import { describe, expect } from 'vitest';
import { describeCardLive, describeKit, type CombatState } from '../../engine/index.ts';
import { registry } from '../registry.ts';
import { scenario } from '../testing/scenario.ts';

// The banner four's dupe levels (docs/notes/banner-kits.md, reviewed by the owner 25 Oct), one
// scenario or more per level. A level holds every level below it, so each scenario sets the one it
// tests and leans on the rest only where it says so. The party is one per Domain: Virelle (Attack 18,
// Defense 6), Isadora (15, 9), Kibane (15, 9) and Hester (12, 12), 200 HP at P0, against 600-HP
// training dummies. Mana starts at 6. Card numbers are ratios of her stats (docs/notes/m6-scaling.md),
// so P2's raised stats (+3 Attack, +3 Defense) raise them all. Rapture's damage per hit starts at 80%
// of the party's average Attack: 12 (12.6 with Isadora at P2).
const BANNER = ['virelle', 'isadora', 'kibane', 'hester'];
const DUMMY = 'enemy.training-dummy';
const BIG = 'enemy.practice-dummy';
const BIG_HP = 9999;
const HOUND = 'enemy.bloom-rib-hound';

/** Each enemy's statuses as [name, stacks]. */
const marks = (state: CombatState) => state.enemies.map((e) => e.statuses.map((s) => [s.status.replace('status.', ''), s.stacks]));
const manaSpent = (play: { before: CombatState; after: CombatState }) => play.before.mana - play.after.mana;

describe('P2: +10% HP, rounded, and +1 Attack and +1 Defense, for everyone', () => {
  const HP: Record<string, number> = { virelle: 45, isadora: 50, kibane: 50, hester: 55 };
  // Strike and Defense at P2's stats: Virelle 200% of Attack 21 and 350% of Defense 9; Isadora and
  // Kibane 220% of 18 and 267% of 12; Hester 250% of 15 and 225% of 15; each rounded down.
  const SHIELD: Record<string, number> = { virelle: 31, isadora: 32, kibane: 32, hester: 33 };
  const STRIKE: Record<string, number> = { virelle: 42, isadora: 39, kibane: 39, hester: 37 };
  for (const who of BANNER) {
    scenario(`${who} at P2: Strike and Defense read her raised Attack and Defense, and the party has her extra HP`, {
      party: BANNER,
      dupes: { [who]: 2 },
      setup: { hand: [`${who}.strike`, `${who}.defense`] },
      play: [{ card: `${who}.strike`, target: 0 }, { card: `${who}.defense` }],
      expect: { enemyHp: [600 - STRIKE[who]!], partyShield: SHIELD[who]!, partyHp: 200 - HP[who]! + Math.round(HP[who]! * 1.1) },
      check: ({ state }) => expect(state.party.maxHp).toBe(200 - HP[who]! + Math.round(HP[who]! * 1.1)),
    });
  }
});

describe('Virelle', () => {
  scenario('P1: the first Bleed each turn gives 2 Embryo', {
    party: BANNER,
    dupes: { virelle: 1 },
    setup: { hand: ['virelle.suture-cut'] },
    play: [{ card: 'virelle.suture-cut', target: 0 }],
    expect: { resources: { embryo: 2 } },
    check: ({ state }) => expect(describeKit(state, 'm0', registry).passive).toMatch(/^The first time each turn you apply Bleed, gain 2 Embryo\./),
  });

  scenario("P3: Open the Wound is dealt in its P3 form, and its detonation is three times the Bleed", {
    party: BANNER,
    dupes: { virelle: 3 },
    setup: { hand: ['virelle.suture-cut', 'virelle.open-the-wound-c3'] },
    play: [{ card: 'virelle.suture-cut', target: 0 }, { card: 'virelle.open-the-wound-c3', target: 0 }],
    // With P2's Attack 21. Suture Cut: 31 damage and 31 Bleed (150% each), and P1's 2 Embryo. Open the Wound: 35 damage (167%), then 3 × 31.
    expect: { enemyHp: [600 - 31 - 35 - 93], resources: { embryo: 0 } },
    check: ({ state }) => {
      const cards = [...state.piles.draw, ...state.piles.hand, ...state.piles.discard].map((c) => c.card);
      expect([cards.includes('virelle.open-the-wound'), cards.includes('virelle.open-the-wound-c3')]).toEqual([false, true]);
    },
  });

  scenario('P4: Thousand Cuts hits 7 times, each applying 1 Bleed', {
    party: BANNER,
    dupes: { virelle: 4 },
    enemies: [BIG],
    setup: { hand: [], gauges: { virelle: 100 } },
    play: [{ ultimate: 'virelle' }],
    // 150% of Attack 21 (P2) a hit, 31, and 17% of it in Bleed, 3.
    expect: { enemyHp: [BIG_HP - 7 * 31] },
    check: ({ state }) => expect(marks(state)).toEqual([[['bleed', 7 * 3]]]),
  });

  scenario('P4: Transcended, Thousand Cuts hits 9 times', {
    party: BANNER,
    dupes: { virelle: 4 },
    enemies: [BIG],
    setup: { hand: ['virelle.thorn-spur-bloom'], gauges: { virelle: 65 } },
    play: [{ card: 'virelle.thorn-spur-bloom' }, { ultimate: 'virelle' }],
    // Thorn-Spur Bloom's Bleed is 150% of Attack 21: 31.
    expect: { enemyHp: [BIG_HP - 9 * 31] },
    check: ({ state }) => expect(marks(state)).toEqual([[['bleed', 31 + 9 * 3]]]),
  });

  scenario('P5: Bleed on enemies deals its damage at end of turn and keeps every stack', {
    party: BANNER,
    dupes: { virelle: 5 },
    enemies: [BIG, BIG],
    setup: { hand: ['virelle.suture-cut', 'virelle.thorn-spur-bloom'] },
    play: [{ card: 'virelle.suture-cut', target: 0 }, { card: 'virelle.thorn-spur-bloom' }, { endTurn: true }, { endTurn: true }],
    // Suture Cut 31 damage (Attack 21, P2); Bleed 62 and 31 (31 from each card) tick twice each, staying put.
    expect: { enemyHp: [BIG_HP - 31 - 62 - 62, BIG_HP - 31 - 31] },
    check: ({ state }) => expect(marks(state)).toEqual([[['bleed', 62]], [['bleed', 31]]]),
  });

  scenario('P4, for comparison: Bleed still loses a stack each tick', {
    party: BANNER,
    dupes: { virelle: 4 },
    enemies: [BIG],
    setup: { hand: ['virelle.suture-cut'] },
    play: [{ card: 'virelle.suture-cut', target: 0 }, { endTurn: true }],
    check: ({ state }) => expect(marks(state)).toEqual([[['bleed', 30]]]),
  });
});

describe('Isadora', () => {
  scenario("P1: Rapt gives +2 damage per hit for the turn's first volley from a card", {
    party: BANNER,
    dupes: { isadora: 1 },
    setup: { hand: ['isadora.ecstatic-spin'], resources: { tentacles: 1 } },
    play: [{ card: 'isadora.ecstatic-spin' }],
    // Damage per hit starts at 12, and Rapt (40% of Attack 15) answers once the card has resolved, as at P0.
    expect: { resources: { potency: 18 }, enemyHp: [600 - 12 - 12] },
  });

  scenario('P3: Ecstatic Spin costs 3', {
    party: BANNER,
    dupes: { isadora: 3 },
    setup: { hand: ['isadora.ecstatic-spin-c3'], resources: { tentacles: 1 } },
    play: [{ card: 'isadora.ecstatic-spin-c3' }],
    check: ({ plays }) => expect(manaSpent(plays[0]!)).toBe(3),
  });

  scenario('P4: Dance of Bells also gains 2 Tentacles, and they hit twice at end of turn', {
    party: BANNER,
    dupes: { isadora: 4 },
    setup: { hand: [], gauges: { isadora: 100 } },
    play: [{ ultimate: 'isadora' }, { endTurn: true }],
    expect: { resources: { tentacles: 2 }, enemyHp: [600 - 2 * 12 * 2] },
  });

  scenario('P4: Transcended, the 2 Tentacles come before its volley, which hits twice', {
    party: BANNER,
    dupes: { isadora: 4 },
    enemies: [BIG],
    setup: { hand: ['isadora.the-veil-torn'], gauges: { isadora: 65 } },
    play: [{ card: 'isadora.the-veil-torn' }, { ultimate: 'isadora' }],
    // The Veil Torn: 3 Tentacles and a volley at 12.6 a hit (36), then Rapt's 40% of Attack 18 makes it 19.8. The ultimate: 2 more, then 5 × 19 twice.
    expect: { resources: { tentacles: 5 }, enemyHp: [BIG_HP - 36 - 190] },
  });

  // Attack 18 at P2: Rapt gives 40% of it, 7.2, each time. Ecstatic Spin triggers two volleys, Ribbon Lash one.
  scenario('P5: Rapt answers every volley a card triggers, not only the first each turn', {
    party: BANNER,
    dupes: { isadora: 5 },
    setup: { hand: ['isadora.ecstatic-spin-c3', 'isadora.ribbon-lash'], resources: { tentacles: 1 } },
    play: [{ card: 'isadora.ecstatic-spin-c3' }, { card: 'isadora.ribbon-lash', target: 0 }],
    check: ({ state }) => {
      expect(state.resources['potency']).toBeCloseTo(12.6 + 3 * 7.2);
      expect(describeKit(state, 'm1', registry).passive).toBe(
        'Each time a card triggers a volley, Tentacles deal +7 damage for the rest of combat.',
      );
    },
  });

  scenario('P4, for comparison: once a turn', {
    party: BANNER,
    dupes: { isadora: 4 },
    setup: { hand: ['isadora.ecstatic-spin-c3', 'isadora.ribbon-lash'], resources: { tentacles: 1 } },
    play: [{ card: 'isadora.ecstatic-spin-c3' }, { card: 'isadora.ribbon-lash', target: 0 }],
    check: ({ state }) => expect(state.resources['potency']).toBeCloseTo(12.6 + 7.2),
  });

  scenario('P5: Tentacles attack once at end of turn, as at P4', {
    party: BANNER,
    dupes: { isadora: 5 },
    setup: { hand: [], resources: { tentacles: 2 } },
    play: [{ endTurn: true }],
    expect: { enemyHp: [600 - 2 * 12] },
  });
});

describe('Kibane', () => {
  scenario('P1: playing a Ritual charges her ultimate by 15', {
    party: BANNER,
    dupes: { kibane: 1 },
    setup: { hand: ['kibane.foxfire-rite'] },
    play: [{ card: 'kibane.foxfire-rite' }],
    expect: { gauges: { kibane: 15 } },
  });

  // At P2's Attack 18: 18 × (0.8 + 2.4 × 3).
  scenario('P3: Foxfire Rite deals 80% of her Attack plus 240% per Essence to every enemy', {
    party: BANNER,
    dupes: { kibane: 3 },
    enemies: [DUMMY, DUMMY],
    setup: { hand: ['kibane.foxfire-rite-c3'], resources: { essence: 3 } },
    play: [{ card: 'kibane.foxfire-rite-c3' }],
    expect: { enemyHp: [600 - 144, 600 - 144] },
    check: ({ plays }) => expect(describeCardLive(plays[0]!.before.piles.hand[0]!, plays[0]!.before, registry, { keywords: false })).toBe('Deal 144 damage to all enemies.'),
  });

  scenario("P4: Kyubi's Judgement deals 200% of her Attack plus 200% per Essence consumed to every enemy", {
    party: BANNER,
    dupes: { kibane: 4 },
    enemies: [BIG, BIG],
    setup: { hand: [], resources: { essence: 5 }, gauges: { kibane: 100 } },
    play: [{ ultimate: 'kibane' }],
    // (2 + 2 × 5) × Attack 18.
    expect: { enemyHp: [BIG_HP - 216, BIG_HP - 216], resources: { essence: 0 } },
  });

  scenario('P4: Transcended, 200% plus 280% per Essence consumed', {
    party: BANNER,
    dupes: { kibane: 4 },
    enemies: [BIG],
    setup: { hand: ['kibane.the-ninth-tail'], resources: { essence: 2 }, gauges: { kibane: 65 } },
    play: [{ card: 'kibane.the-ninth-tail' }, { ultimate: 'kibane' }],
    expect: { enemyHp: [BIG_HP - (2 + 2.8 * 5) * 18] },
  });

  scenario("P5: after Kyubi's Judgement, half the Essence consumed comes back, rounded down", {
    party: BANNER,
    dupes: { kibane: 5 },
    enemies: [BIG],
    setup: { hand: [], resources: { essence: 5 }, gauges: { kibane: 100 } },
    play: [{ ultimate: 'kibane' }],
    expect: { enemyHp: [BIG_HP - 216], resources: { essence: 2 } },
  });
});

describe('Hester', () => {
  scenario("P1: Hunter's Patience gives 3 Vulnerable", {
    party: BANNER,
    dupes: { hester: 1 },
    enemies: [HOUND],
    setup: { hand: ['hester.weighted-net'] },
    play: [{ card: 'hester.weighted-net', target: 0 }, { endTurn: true }],
    check: ({ state }) => expect(marks(state)).toEqual([[['vulnerable', 3]]]),
  });

  scenario('P3: Weighted Net costs 1', {
    party: BANNER,
    dupes: { hester: 3 },
    enemies: [HOUND],
    setup: { hand: ['hester.weighted-net-c3'] },
    play: [{ card: 'hester.weighted-net-c3', target: 0 }],
    check: ({ state, plays }) => {
      expect(manaSpent(plays[0]!)).toBe(1);
      expect(marks(state)).toEqual([[['delay', 1], ['weak', 1]]]);
    },
  });

  scenario('P4: The Snare Closes also applies 2 Vulnerable to every enemy', {
    party: BANNER,
    dupes: { hester: 4 },
    enemies: [HOUND, HOUND],
    setup: { hand: [], gauges: { hester: 100 } },
    play: [{ ultimate: 'hester' }],
    check: ({ state }) => expect(marks(state)).toEqual([[['stun', 1], ['vulnerable', 2]], [['stun', 1], ['vulnerable', 2]]]),
  });

  scenario('P4: Transcended, 2 Vulnerable and then 2 Weak', {
    party: BANNER,
    dupes: { hester: 4 },
    enemies: [HOUND],
    setup: { hand: ['hester.iron-hooks'], gauges: { hester: 65 } },
    play: [{ card: 'hester.iron-hooks' }, { ultimate: 'hester' }],
    check: ({ state }) => expect(marks(state)).toEqual([[['vulnerable', 4], ['stun', 1], ['weak', 2]]]),
  });

  scenario('P5: the Weak and Vulnerable she applies last a turn longer, her cards say so, and others are untouched', {
    party: BANNER,
    dupes: { hester: 5 },
    enemies: [DUMMY, DUMMY],
    setup: { hand: ['hester.bone-whistle', 'hester.pitfall'] },
    play: [{ card: 'hester.bone-whistle' }, { card: 'hester.pitfall', target: 0 }],
    check: ({ state, plays }) => {
      expect(marks(state)).toEqual([[['weak', 2], ['vulnerable', 2 + 3]], [['weak', 2], ['vulnerable', 2]]]);
      const whistle = plays[0]!.before.piles.hand.find((c) => c.card === 'hester.bone-whistle')!;
      expect(describeCardLive(whistle, plays[0]!.before, registry, { charge: false })).toBe('Apply 2 Weak and 2 Vulnerable to all enemies. Draw 1 card.');
    },
  });

  scenario("P5: Hunter's Patience gives 4 Vulnerable, and Weighted Net's Weak outlasts the Hound's turn", {
    party: BANNER,
    dupes: { hester: 5 },
    enemies: [HOUND],
    setup: { hand: ['hester.weighted-net-c3'] },
    play: [{ card: 'hester.weighted-net-c3', target: 0 }, { endTurn: true }],
    check: ({ state }) => expect(marks(state)).toEqual([[['weak', 1], ['vulnerable', 4]]]),
  });
});

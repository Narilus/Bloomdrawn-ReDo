import { describe, expect, it } from 'vitest';
import { apply, startCombat, type CombatState, type Command, type EngineEvent } from '../../engine/index.ts';
import { registry as gameRegistry } from '../registry.ts';
import { withoutCrit } from '../testing/scenario.ts';

// The survival kits, round 1 (owner, 9 Dec; docs/notes/survival-kits.md): every heal is a share of
// the party's max HP, rounded down once.

const registry = withoutCrit(gameRegistry);
const DUMMY = 'enemy.training-dummy';

/** Turn 1 with an empty hand, so only the cards a test holds count. */
function begin(party: string[], options: { enemies?: string[]; dupes?: Record<string, number>; weapons?: Record<string, string> } = {}): CombatState {
  const weapons = options.weapons && party.map((id) => (options.weapons![id] ? { weapon: options.weapons![id]! } : null));
  const state = startCombat({ seed: 3, party, enemies: options.enemies ?? [DUMMY], dupes: party.map((id) => options.dupes?.[id] ?? 0), ...(weapons && { weapons }) }, registry).state;
  state.piles.draw.push(...state.piles.hand.splice(0));
  return state;
}
const member = (state: CombatState, character: string) => state.members.find((m) => m.character === character)!;
/** Puts a card in hand, owned by its character. */
function hold(state: CombatState, card: string) {
  const owner = member(state, registry.cards[card]!.owner!).id;
  const instance = { uid: `c${state.nextUid++}`, card, owner };
  state.piles.hand.push(instance);
  return instance.uid;
}
function run(state: CombatState, command: Command) {
  const result = apply(state, command, registry);
  if (!result.ok) throw new Error(result.reason);
  return result;
}
const play = (state: CombatState, card: string, target?: number) => {
  const uid = hold(state, card);
  return run(state, { type: 'playCard', card: uid, ...(target === undefined ? {} : { target: state.enemies[target]!.id }) });
};
const fire = (state: CombatState, character: string) => {
  member(state, character).gauge = 100;
  return run(state, { type: 'fireUltimate', member: member(state, character).id });
};
const endTurn: Command = { type: 'endTurn' };
const healed = (events: EngineEvent[]) => events.filter((e) => e.type === 'healed').map((e) => e.amount);
/** A share of max HP, rounded down, as the engine heals it. */
const share = (state: CombatState, percent: number) => Math.floor((state.party.maxHp * percent) / 100 + 1e-9);
/** A party with room to heal numbers big enough to read (2000 max HP): a level-1 party's 0.75% rounds down to nothing. */
function roomy(state: CombatState, hp: number) {
  state.party.maxHp = 2000;
  state.party.hp = hp;
  return state;
}

it('the four are in the game, one in each Domain, each with her signature weapon', () => {
  const four = ['ottilie', 'perpetua', 'yue', 'marguerite'];
  expect(four.map((id) => gameRegistry.characters[id]?.domain)).toEqual(['flesh', 'rapture', 'spirit', 'unbound']);
  expect(four.map((id) => Object.values(gameRegistry.weapons).find((w) => w.signature === id)?.id)).toEqual([
    'weapon.sinew-needle',
    'weapon.chalice-staff',
    'weapon.jade-pestle',
    'weapon.field-satchel',
  ]);
});

describe('Ottilie, the Graft-Nurse', () => {
  it('Transfusion heals 0.5% of max HP at end of turn for each enemy with Bleed or Poison', () => {
    const state = begin(['ottilie', 'virelle'], { enemies: [DUMMY, DUMMY, DUMMY] });
    state.party.hp = 10;
    state.enemies[0]!.statuses.push({ status: 'status.bleed', stacks: 5 });
    state.enemies[1]!.statuses.push({ status: 'status.poison', stacks: 5 });
    expect(healed(run(state, endTurn).events)).toEqual([share(state, 1)]);
    const clean = begin(['ottilie']);
    clean.party.hp = 100;
    expect(healed(run(clean, endTurn).events)).toEqual([]);
  });

  it("Graft heals 1.5%, and 2.5% more for 2 Embryo; at full HP the Embryo is kept", () => {
    const hurt = begin(['ottilie']);
    hurt.party.hp = 10;
    hurt.resources['embryo'] = 2;
    const after = play(hurt, 'ottilie.graft').state;
    expect([after.party.hp, after.resources['embryo']]).toEqual([10 + share(hurt, 1.5) + share(hurt, 2.5), 0]);
    const whole = begin(['ottilie']);
    whole.resources['embryo'] = 2;
    expect(play(whole, 'ottilie.graft').state.resources['embryo']).toBe(2);
  });

  it('Suture Silk gains 2 Embryo and Shield; Living Stitch bleeds every enemy and Transcends her', () => {
    const state = begin(['ottilie'], { enemies: [DUMMY, DUMMY] });
    const silk = play(state, 'ottilie.suture-silk').state;
    expect([silk.resources['embryo'], silk.party.shield]).toEqual([2, Math.floor(1.5 * 15)]);
    const stitched = play(silk, 'ottilie.living-stitch').state;
    expect(stitched.enemies.map((e) => e.statuses.find((s) => s.status === 'status.bleed')?.stacks)).toEqual([13, 13]);
    expect([stitched.resources['embryo'], member(stitched, 'ottilie').transcended]).toEqual([4, true]);
  });

  it('Leech Cut heals 1% only against a bleeding enemy', () => {
    const state = begin(['ottilie'], { enemies: [DUMMY, DUMMY] });
    roomy(state, 10);
    state.enemies[1]!.statuses.push({ status: 'status.bleed', stacks: 3 });
    expect(healed(play(state, 'ottilie.leech-cut', 0).events)).toEqual([]);
    expect(healed(play(state, 'ottilie.leech-cut', 1).events)).toEqual([share(state, 1)]);
  });

  it('Sewn Whole heals 8% and poisons every enemy; Transcended, 12%', () => {
    const state = begin(['ottilie'], { enemies: [DUMMY, DUMMY] });
    state.party.hp = 10;
    const after = fire(state, 'ottilie');
    expect(healed(after.events)).toEqual([share(state, 8)]);
    expect(after.state.enemies.map((e) => e.statuses.find((s) => s.status === 'status.poison')?.stacks)).toEqual([9, 9]);
    member(state, 'ottilie').transcended = true;
    expect(healed(fire(state, 'ottilie').events)).toEqual([share(state, 12)]);
  });

  it('P5: healing past max HP becomes Shield, whoever heals', () => {
    const state = begin(['ottilie', 'perpetua'], { dupes: { ottilie: 5 } });
    state.party.hp = state.party.maxHp - 1;
    const after = play(state, 'perpetua.benediction').state;
    expect([after.party.hp, after.party.shield]).toEqual([state.party.maxHp, share(state, 1.5) - 1]);
  });
});

describe('Perpetua, the Anointer', () => {
  it('Censer Smoke heals 0.75% at end of turn while there are Tentacles', () => {
    const state = begin(['perpetua']);
    roomy(state, 10);
    expect(healed(run(state, endTurn).events)).toEqual([]);
    state.resources['tentacles'] = 1;
    expect(healed(run(state, endTurn).events)).toEqual([share(state, 0.75)]);
  });

  it('Benediction gains 2 Tentacles and heals 1.5%', () => {
    const state = begin(['perpetua']);
    roomy(state, 10);
    const after = play(state, 'perpetua.benediction');
    expect([after.state.resources['tentacles'], healed(after.events)]).toEqual([2, [share(state, 1.5)]]);
  });

  it('Last Rites heals 1.5% for each enemy its volley defeats, and nothing if none fall', () => {
    const state = begin(['perpetua'], { enemies: [DUMMY, DUMMY, DUMMY] });
    state.party.hp = 10;
    Object.assign(state.resources, { tentacles: 3, potency: 10 });
    expect(healed(play(state, 'perpetua.last-rites').events)).toEqual([]);
    state.enemies[0]!.hp = 5;
    state.enemies[1]!.hp = 5;
    expect(healed(play(state, 'perpetua.last-rites').events)).toEqual([share(state, 3)]);
  });

  it('Rite of Passage heals 2% only if it defeats the enemy', () => {
    const state = begin(['perpetua'], { enemies: [DUMMY, DUMMY] });
    state.party.hp = 10;
    state.enemies[1]!.hp = 1;
    expect(healed(play(state, 'perpetua.rite-of-passage', 0).events)).toEqual([]);
    expect(healed(play(state, 'perpetua.rite-of-passage', 1).events)).toEqual([share(state, 2)]);
  });

  it('Communion gains 2 Tentacles and heals 1% for each, at most 10%; Transcended, at most 15% with a volley', () => {
    const state = begin(['perpetua']);
    state.party.hp = 1;
    state.resources['tentacles'] = 3;
    expect(healed(fire(state, 'perpetua').events)).toEqual([share(state, 5)]);
    state.resources['tentacles'] = 30;
    expect(healed(fire(state, 'perpetua').events)).toEqual([share(state, 10)]);
    member(state, 'perpetua').transcended = true;
    state.resources['potency'] = 1;
    const transcended = fire(state, 'perpetua');
    expect(healed(transcended.events)).toEqual([share(state, 15)]);
    expect(transcended.events.some((e) => e.type === 'volleyFired')).toBe(true);
  });

  it('P5: Censer Smoke also heals the first time each turn a card triggers a volley', () => {
    const state = begin(['perpetua'], { dupes: { perpetua: 5 } });
    roomy(state, 10);
    Object.assign(state.resources, { tentacles: 2, potency: 1 });
    const first = play(state, 'perpetua.last-rites');
    expect(healed(first.events)).toEqual([share(state, 1)]);
    expect(healed(play(first.state, 'perpetua.last-rites').events)).toEqual([]);
  });
});

describe('Yue, the Jade Hare', () => {
  it('starts each combat with 2 Essence of her own, added to the other Spirit members', () => {
    expect(begin(['yue', 'leonora']).resources['essence']).toBe(2);
    expect(begin(['yue', 'anthe', 'kibane']).resources['essence']).toBe(6);
  });

  it('Elixir Patience: at end of turn, 1 Essence and 0.5% of max HP for each Ritual held', () => {
    const state = begin(['yue']);
    roomy(state, 10);
    hold(state, 'yue.rite-of-mending');
    hold(state, 'yue.moon-ground-salve');
    const after = run(state, endTurn);
    expect(after.state.resources['essence']).toBe(2 + 2);
    expect(healed(after.events)).toEqual([share(state, 1)]);
  });

  it('Rite of Mending heals 2% plus 0.2% for each Essence, at most 10%', () => {
    const state = begin(['yue']);
    state.party.hp = 1;
    state.resources['essence'] = 10;
    expect(healed(play(state, 'yue.rite-of-mending').events)).toEqual([share(state, 4)]);
    state.resources['essence'] = 60;
    expect(healed(play(state, 'yue.rite-of-mending').events)).toEqual([share(state, 10)]);
  });

  it('The Pestle Turns creates a Warding Talisman: Shield of her Defense plus 15% of it for each Essence', () => {
    const state = begin(['yue']);
    const after = play(state, 'yue.the-pestle-turns').state;
    expect(after.resources['essence']).toBe(4);
    const talisman = after.piles.hand.find((c) => c.card === 'yue.warding-talisman')!;
    after.mana = 6;
    const shielded = run(after, { type: 'playCard', card: talisman.uid }).state;
    expect(shielded.party.shield).toBe(Math.floor(15 * (1 + 0.15 * 4)));
  });

  it('The Elixir Shared heals 1% for every 3 Essence, at most 12%, and keeps the Essence', () => {
    const state = begin(['yue']);
    state.party.hp = 1;
    state.resources['essence'] = 18;
    const after = fire(state, 'yue');
    expect([healed(after.events), after.state.resources['essence']]).toEqual([[share(state, 6)], 18]);
    state.resources['essence'] = 90;
    expect(healed(fire(state, 'yue').events)).toEqual([share(state, 12)]);
  });

  it('P5: Rite of Mending also gives Shield, her Defense plus a tenth of it for each Essence', () => {
    const state = begin(['yue'], { dupes: { yue: 5 } });
    state.resources['essence'] = 10;
    const defense = 15 + 3; // P2's +3
    expect(play(state, 'yue.rite-of-mending-c5').state.party.shield).toBe(Math.floor(defense * 2));
  });
});

describe('Marguerite, the Expedition Medic', () => {
  it("Field Dressing: at turn start, heal 20% of the HP lost since the last turn, at most 2% of max HP", () => {
    const state = begin(['marguerite', 'leonora']);
    // Party Bleed ticks after the enemies act, so it counts as lost since the last turn.
    state.party.statuses.push({ status: 'status.bleed', stacks: 6 });
    const small = run(state, endTurn);
    expect(healed(small.events)).toEqual([Math.floor(6 * 0.2)]);
    const heavy = structuredClone(state);
    heavy.party.statuses = [{ status: 'status.bleed', stacks: 40 }];
    expect(healed(run(heavy, endTurn).events)).toEqual([share(state, 2)]);
  });

  it('Field Dressing heals 2% when the party wins a fight, before the fight ends', () => {
    const state = begin(['marguerite']);
    state.party.hp = 20;
    state.enemies[0]!.hp = 1;
    const won = play(state, 'marguerite.strike', 0);
    expect(won.state.outcome).toBe('victory');
    expect(won.state.party.hp).toBe(20 + share(state, 2));
  });

  it("Triage heals 1.5% and removes the party's Bleed and Poison, nothing else", () => {
    const state = begin(['marguerite']);
    state.party.hp = 20;
    state.party.statuses.push({ status: 'status.bleed', stacks: 4 }, { status: 'status.poison', stacks: 3 }, { status: 'status.weak', stacks: 1 });
    const after = play(state, 'marguerite.triage').state;
    expect([after.party.hp, after.party.statuses.map((s) => s.status)]).toEqual([20 + share(state, 1.5), ['status.weak']]);
  });

  it('Tourniquet heals 3% only at half HP or less', () => {
    const state = begin(['marguerite']);
    state.party.hp = Math.floor(state.party.maxHp / 2) + 1;
    expect(healed(play(state, 'marguerite.tourniquet').events)).toEqual([]);
    state.party.hp = Math.floor(state.party.maxHp / 2);
    expect(healed(play(state, 'marguerite.tourniquet').events)).toEqual([share(state, 3)]);
  });

  it('Stretcher-Bearers heals 10% and cleanses; Transcended, it gives Shield too', () => {
    const state = begin(['marguerite']);
    state.party.hp = 1;
    state.party.statuses.push({ status: 'status.poison', stacks: 9 });
    const after = fire(state, 'marguerite');
    expect([healed(after.events), after.state.party.statuses]).toEqual([[share(state, 10)], []]);
    member(state, 'marguerite').transcended = true;
    expect(fire(state, 'marguerite').state.party.shield).toBe(3 * 12);
  });

  it('P5: every heal the party receives in combat is 20% larger', () => {
    const state = begin(['marguerite', 'ottilie'], { dupes: { marguerite: 5 } });
    state.party.hp = 1;
    expect(healed(play(state, 'ottilie.stitch').events)).toEqual([Math.floor((state.party.maxHp * 1.5 * 1.2) / 100)]);
  });
});

describe('their signature weapons (owner, 12 Dec)', () => {
  const bleedOn = (state: CombatState) => state.enemies.map((e) => e.statuses.find((x) => x.status === 'status.bleed')?.stacks ?? 0);

  it("Ottilie's Sinew Needle: each heal by the wielder bleeds every enemy for 50% of the HP healed (10% until 13 Dec)", () => {
    const state = roomy(begin(['ottilie'], { enemies: [DUMMY, DUMMY], weapons: { ottilie: 'weapon.sinew-needle' } }), 100);
    state.resources['embryo'] = 2;
    // Graft heals twice, 1.5% (30) then 2.5% more for the Embryo (50): two Bleeds, 15 then 25.
    const result = play(state, 'ottilie.graft');
    expect(healed(result.events)).toEqual([30, 50]);
    expect(bleedOn(result.state)).toEqual([40, 40]);
    // Without the weapon, or at full HP, nothing.
    const bare = roomy(begin(['ottilie'], { enemies: [DUMMY, DUMMY] }), 100);
    expect(bleedOn(play(bare, 'ottilie.graft').state)).toEqual([0, 0]);
    const full = roomy(begin(['ottilie'], { enemies: [DUMMY, DUMMY], weapons: { ottilie: 'weapon.sinew-needle' } }), 2000);
    expect(bleedOn(play(full, 'ottilie.graft').state)).toEqual([0, 0]);
  });

  it("Perpetua's Chalice-Staff: each Tentacle the party gains heals 1% of max HP, whoever gains it", () => {
    const state = roomy(begin(['perpetua', 'agathe'], { weapons: { perpetua: 'weapon.chalice-staff' } }), 100);
    // Agathe's Call the Choir gains 2 Tentacles: 2% (40).
    expect(healed(play(state, 'agathe.call-the-choir').events)).toEqual([40]);
    // Benediction gains 2 and heals 1.5% itself: 40 and 30.
    expect(healed(play(state, 'perpetua.benediction').events).sort((a, b) => a! - b!)).toEqual([30, 40]);
    const bare = roomy(begin(['perpetua', 'agathe']), 100);
    expect(healed(play(bare, 'agathe.call-the-choir').events)).toEqual([]);
  });

  it("Yue's Jade Pestle: the first heal each turn hits every enemy, harder for each Essence up to 20", () => {
    const hit = (essence: number, weapon = true) => {
      const state = roomy(begin(['yue'], { enemies: [DUMMY, DUMMY], ...(weapon && { weapons: { yue: 'weapon.jade-pestle' } }) }), 100);
      state.resources['essence'] = essence;
      const before = state.enemies.map((e) => e.hp);
      const after = play(state, 'yue.incense-stick').state;
      const once = after.enemies.map((e, i) => before[i]! - e.hp);
      // A second heal the same turn adds nothing.
      const twice = play(after, 'yue.incense-stick').state.enemies.map((e, i) => before[i]! - e.hp);
      expect(twice).toEqual(once);
      return once;
    };
    const [few] = hit(4);
    expect(few).toBeGreaterThan(0);
    expect(hit(4)).toEqual([few, few]);
    expect(hit(9)[0]).toBeGreaterThan(few!);
    // Incense Stick gains 1 Essence first: 19 + 1 and 39 + 1 are both past the cap of 20.
    expect(hit(39)).toEqual(hit(19));
    expect(hit(19, false)).toEqual([0, 0]);
  });

  it("Marguerite's Field Satchel: when the party falls below half, the next turn gains 1 Mana and Shield", () => {
    const next = (hp: number, bleed: number, weapon = true) => {
      const state = roomy(begin(['marguerite'], weapon ? { weapons: { marguerite: 'weapon.field-satchel' } } : {}), hp);
      // Party Bleed ticks after the enemies act, as damage taken since the last turn.
      state.party.statuses.push({ status: 'status.bleed', stacks: bleed });
      return run(state, endTurn).state;
    };
    const fell = next(1100, 300);
    expect(fell.party.hp).toBeLessThan(1000);
    expect(fell.mana).toBe(fell.maxMana + 1);
    expect(fell.party.shield).toBeGreaterThan(0);
    // Not without the weapon; not if the party stays at half or more; not if it was already below.
    for (const state of [next(1100, 300, false), next(1500, 300), next(900, 100)]) {
      expect([state.mana, state.party.shield]).toEqual([state.maxMana, 0]);
    }
    // Falling twice before the next turn pays out once.
    const twice = next(1100, 300);
    expect(twice.mana).toBe(twice.maxMana + 1);
  });

  it("Marguerite's Field Satchel: a fall on the party's own turn, from an HP cost, counts too (owner, 12 Dec)", () => {
    const pulse = (hp: number) => {
      const state = roomy(begin(['marguerite'], { weapons: { marguerite: 'weapon.field-satchel' } }), hp);
      // Fevered Pulse, a Symptom (owned by the front member): the party loses 4% of its current HP.
      state.piles.hand.push({ uid: `c${state.nextUid++}`, card: 'symptom.fevered-pulse', owner: state.members[0]!.id });
      const played = run(state, { type: 'playCard', card: state.piles.hand.at(-1)!.uid }).state;
      return { hp: played.party.hp, next: run(played, endTurn).state };
    };
    const fell = pulse(1020);
    expect(fell.hp).toBeLessThan(1000);
    expect([fell.next.mana, fell.next.party.shield > 0]).toEqual([fell.next.maxMana + 1, true]);
    const stayed = pulse(1100);
    expect([stayed.next.mana, stayed.next.party.shield]).toEqual([stayed.next.maxMana, 0]);
    // Damage to an enemy never counts, even while the party is just below half.
    const state = roomy(begin(['marguerite'], { weapons: { marguerite: 'weapon.field-satchel' } }), 990);
    const after = run(play(state, 'marguerite.strike', 0).state, endTurn).state;
    expect([after.mana, after.party.shield]).toEqual([after.maxMana, 0]);
  });
});

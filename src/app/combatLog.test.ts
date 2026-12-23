import { describe, expect, it } from 'vitest';
import { registry as gameRegistry } from '../content/registry.ts';
import { STARTER_PARTY, withoutCrit } from '../content/testing/scenario.ts';
import { apply, startCombat, type CombatSetup, type CombatState, type Command, type Registry } from '../engine/index.ts';
import { fixtureRegistry, STARTERS, withCardInHand } from '../engine/testing/fixtures.ts';
import { filterLog, formatLog, LOG_FILTERS, type LogBatch, type LogEntry } from './combatLog.ts';

// The combat log's formatting and filters, driven by real engine scenarios and their event lists.

const HOUND = 'enemy.bloom-rib-hound';
const DUMMY = 'enemy.training-dummy';

function open(content: Registry, setup: Partial<CombatSetup> = {}) {
  return startCombat({ seed: 1, party: STARTER_PARTY, enemies: [HOUND], ...setup }, content);
}

/** A state copy holding one named card, in the hand of its owner (or the front member for party cards). */
function hold(state: CombatState, content: Registry, card: string): { state: CombatState; uid: string } {
  const next = structuredClone(state);
  const def = content.cards[card]!;
  const character = def.owner ?? next.members[0]!.character;
  const owner = next.members.find((member) => member.character === character)!;
  const uid = `c${next.nextUid++}`;
  next.piles.hand.push({ uid, card, owner: owner.id });
  return { state: next, uid };
}

interface Step {
  /** A state copy to command from (add a card to hand, set Shield, and so on). */
  before?: (state: CombatState) => CombatState;
  command: Command | ((state: CombatState) => Command);
}

function logRun(opening: ReturnType<typeof startCombat>, content: Registry, steps: Step[]) {
  let state = opening.state;
  const batches: LogBatch[] = opening.events.length > 0 ? [{ events: opening.events, after: state }] : [];
  for (const step of steps) {
    const before = step.before ? step.before(state) : state;
    state = before;
    const command = typeof step.command === 'function' ? step.command(state) : step.command;
    const result = apply(state, command, content);
    if (!result.ok) throw new Error(result.reason);
    batches.push({ events: result.events, before, after: result.state });
    state = result.state;
  }
  return { state, batches, entries: formatLog(batches, content) };
}

const textsOf = (entries: readonly LogEntry[]) => entries.map((entry) => entry.text);

describe('combat log formatting', () => {
  it('renders a fresh fight from its opening events: combat start, Turn 1 and every card drawn', () => {
    const content = withoutCrit(gameRegistry);
    const opening = open(content, { enemies: [DUMMY] });
    const entries = formatLog([{ events: opening.events, after: opening.state }], content);
    const texts = textsOf(entries);

    expect(texts[0]).toBe('Combat begins.');
    expect(texts).toContain('Turn 1');
    expect(texts.some((text) => text.startsWith('Turn 2'))).toBe(false);
    const drawn = texts.filter((text) => text.startsWith('Drew ')).map((text) => text.slice(5, -1));
    expect(drawn).toEqual(opening.state.piles.hand.map((card) => content.cards[card.card]!.name));
    expect(drawn).toHaveLength(5);
    // Names come from definitions, never raw IDs.
    for (const text of texts) expect(text).not.toMatch(/\b(?:enemy|status|weapon|maelia|agathe|anthe|leonora)\.[a-z]/);
    // Nothing has attacked yet, so the Enemies chip has nothing to show.
    expect(filterLog(entries, 'enemies')).toEqual([]);
    expect(filterLog(entries, 'all')).toEqual(entries);
    expect(filterLog(entries, 'cards').every((entry) => entry.category === 'cards')).toBe(true);
    expect(LOG_FILTERS.map((filter) => filter.id)).toEqual(['all', 'cards', 'damage', 'status', 'enemies']);
  });

  it('reads a party HP cost as lost HP, not as a hit on the party', () => {
    const content = withoutCrit(gameRegistry);
    const opening = open(content, { party: ['aranea', 'maelia', 'agathe', 'anthe'], enemies: [DUMMY] });
    const held = hold(opening.state, content, 'aranea.guiding-strand');
    const run = logRun(opening, content, [{ before: () => held.state, command: { type: 'playCard', card: held.uid } }]);
    const texts = textsOf(run.entries);
    expect(texts).toContain('Aranea plays Guiding Strand.');
    expect(texts).toContain('The party loses 4 HP.');
    expect(texts.some((text) => text.includes('hits the party'))).toBe(false);
  });

  it('replays the events of accepted commands only, with mirrored damage events shown once', () => {
    const content = withoutCrit(gameRegistry);
    const opening = open(content);
    const held = hold(opening.state, content, 'maelia.strike');
    const run = logRun(opening, content, [
      { before: () => held.state, command: { type: 'playCard', card: held.uid, target: held.state.enemies[0]!.id } },
      { command: { type: 'endTurn' } },
    ]);
    const texts = textsOf(run.entries);

    expect(texts).toContain('Maelia plays Strike on Bloom-Rib Hound.');
    expect(texts).toContain('Maelia hits Bloom-Rib Hound for 27 damage.');
    expect(texts.filter((text) => text.includes('for 27 damage'))).toHaveLength(1);
    expect(texts).toContain("Maelia's ultimate +10.");
    expect(texts).toContain("Agathe's volley begins.");
    expect(texts).toContain("Agathe's volley hits Bloom-Rib Hound for 9 damage.");
    expect(texts).toContain('End of turn.');
    expect(texts).toContain('Enemy phase.');
    expect(texts).toContain('Bloom-Rib Hound uses Bite.');
    expect(texts).toContain('Bloom-Rib Hound hits the party for 31 damage.');
    expect(texts.filter((text) => text.includes('for 31 damage'))).toHaveLength(1);
    expect(texts).toContain('Turn 2');
    // Order follows the engine's events: cleanup, enemy phase, its action, then the next turn.
    const at = (text: string) => texts.indexOf(text);
    expect(at('End of turn.')).toBeLessThan(at('Enemy phase.'));
    expect(at('Enemy phase.')).toBeLessThan(at('Bloom-Rib Hound uses Bite.'));
    expect(at('Bloom-Rib Hound uses Bite.')).toBeLessThan(at('Turn 2'));
    // Turn boundaries stay out of the focused filters; every line has its chip.
    expect(filterLog(run.entries, 'damage').map((entry) => entry.text)).toContain('Maelia hits Bloom-Rib Hound for 27 damage.');
    expect(filterLog(run.entries, 'damage').map((entry) => entry.text)).not.toContain('Turn 2');
    expect(filterLog(run.entries, 'cards').map((entry) => entry.text)).toContain('Maelia plays Strike on Bloom-Rib Hound.');
    expect(filterLog(run.entries, 'cards').map((entry) => entry.text)).not.toContain('Bloom-Rib Hound hits the party for 31 damage.');
    expect(filterLog(run.entries, 'enemies').map((entry) => entry.text)).toContain('Bloom-Rib Hound uses Bite.');
    expect(filterLog(run.entries, 'status').map((entry) => entry.text)).toContain("Maelia's ultimate +10.");
  });

  it('names statuses, their bearer and their removal from parsed events, and folds status ticks into one line each', () => {
    const content = withoutCrit(gameRegistry);
    const opening = open(content);
    const withBleed = structuredClone(opening.state);
    withBleed.enemies[0]!.statuses.push({ status: 'status.bleed', stacks: 1 });
    const held = hold(withBleed, content, 'maelia.swollen-pod');
    const run = logRun(opening, content, [
      { before: () => held.state, command: { type: 'playCard', card: held.uid } },
      { command: { type: 'endTurn' } },
    ]);
    const texts = textsOf(run.entries);

    expect(texts).toContain('Maelia plays Swollen Pod.');
    expect(texts).toContain('Maelia gains Embryo (3).');
    expect(texts).toContain('Maelia gains Embryo (1).');
    expect(texts).toContain('Maelia applies 24 Poison to Bloom-Rib Hound.');
    expect(texts).toContain('Bloom-Rib Hound takes 1 Bleed damage.');
    expect(texts.filter((text) => text.includes('1 Bleed damage'))).toHaveLength(1);
    expect(texts).toContain('Bloom-Rib Hound takes 24 Poison damage.');
    expect(texts.filter((text) => text.includes('24 Poison damage'))).toHaveLength(1);
    expect(texts).toContain('Bleed is removed from Bloom-Rib Hound.');
    for (const text of texts) expect(text).not.toMatch(/\b(?:status|enemy|maelia)\.[a-z]/);
  });

  it('logs Shield, an ultimate that heals and consumes, and a critical hit', () => {
    const content = withoutCrit(gameRegistry);
    // Defense grants Shield.
    const opening = open(content, { enemies: [DUMMY] });
    const guard = hold(opening.state, content, 'maelia.defense');
    const guarded = logRun(opening, content, [{ before: () => guard.state, command: { type: 'playCard', card: guard.uid } }]);
    expect(textsOf(guarded.entries)).toContain('Maelia grants the party 30 Shield.');

    // Birthing Bloom consumes 5 Embryo: heal 15 and Shield 60.
    const blooming = open(content, { enemies: [DUMMY] });
    const ready = structuredClone(blooming.state);
    ready.members[0]!.gauge = 100;
    ready.resources['embryo'] = 5;
    ready.party.hp = 150;
    const bloom = logRun(blooming, content, [{ before: () => ready, command: { type: 'fireUltimate', member: 'm0' } }]);
    const bloomTexts = textsOf(bloom.entries);
    expect(bloomTexts).toContain('Maelia uses Birthing Bloom.');
    expect(bloomTexts).toContain('Maelia consumes Embryo (5).');
    expect(bloomTexts).toContain('Maelia heals the party for 15.');
    expect(bloomTexts).toContain('Maelia grants the party 60 Shield.');

    // A guaranteed crit reports its amount and marks it.
    const crit: Registry = {
      ...content,
      characters: Object.fromEntries(
        Object.entries(content.characters).map(([id, character]) => [id, { ...character, stats: { ...character.stats, critRate: 100 } }]),
      ),
    };
    const critOpening = open(crit, { enemies: [DUMMY] });
    const strike = hold(critOpening.state, crit, 'maelia.strike');
    const hit = logRun(critOpening, crit, [
      { before: () => strike.state, command: { type: 'playCard', card: strike.uid, target: strike.state.enemies[0]!.id } },
    ]);
    expect(textsOf(hit.entries)).toContain('Maelia hits Training Dummy for 40 damage — critical.');
  });

  it('reports Shield absorbing a hit, and never duplicates damageTaken', () => {
    const content = withoutCrit(gameRegistry);
    const opening = open(content);
    const shielded = structuredClone(opening.state);
    shielded.party.shield = 100;
    const run = logRun(opening, content, [{ before: () => shielded, command: { type: 'endTurn' } }]);
    const texts = textsOf(run.entries);
    expect(texts).toContain('Bloom-Rib Hound hits the party for 31 damage (31 absorbed by Shield).');
    expect(texts.filter((text) => text.includes('31 absorbed by Shield'))).toHaveLength(1);
  });

  it('reads Boss bar breaks, the following Rouse, enemy defeats, victory and defeat correctly', () => {
    const content = withoutCrit(gameRegistry);
    // A Boss with a 10 HP first bar, broken by a 27-damage Strike.
    const bossOpening = open(content, { enemies: [{ enemy: 'enemy.hollow-abbess', hp: 10 }] });
    const bossStrike = hold(bossOpening.state, content, 'maelia.strike');
    const boss = logRun(bossOpening, content, [
      { before: () => bossStrike.state, command: { type: 'playCard', card: bossStrike.uid, target: bossStrike.state.enemies[0]!.id } },
      { command: { type: 'endTurn' } },
    ]);
    const bossTexts = textsOf(boss.entries);
    expect(bossTexts).toContain('Maelia hits The Hollow Abbess for 27 damage.');
    expect(bossTexts).toContain("The Hollow Abbess' HP bar breaks; it rouses with a new bar.");
    expect(bossTexts).toContain('The Hollow Abbess uses Taking Root.');
    expect(bossTexts).not.toContain('The Hollow Abbess is defeated.');

    // A lethal hit on an enemy, then victory.
    const dummyOpening = open(content, { enemies: [{ enemy: DUMMY, hp: 10 }] });
    const dummyStrike = hold(dummyOpening.state, content, 'maelia.strike');
    const won = logRun(dummyOpening, content, [
      { before: () => dummyStrike.state, command: { type: 'playCard', card: dummyStrike.uid, target: dummyStrike.state.enemies[0]!.id } },
    ]);
    expect(textsOf(won.entries)).toEqual(expect.arrayContaining(['Maelia hits Training Dummy for 27 damage.', 'Training Dummy is defeated.', 'Victory.']));
    const wonTexts = textsOf(won.entries);
    expect(wonTexts.indexOf('Training Dummy is defeated.')).toBeLessThan(wonTexts.indexOf('Victory.'));

    // A lethal hit on the party, then defeat with no next turn.
    const doomedOpening = open(content, { partyHp: 1 });
    const lost = logRun(doomedOpening, content, [{ command: { type: 'endTurn' } }]);
    const lostTexts = textsOf(lost.entries);
    expect(lostTexts).toContain('Bloom-Rib Hound uses Bite.');
    expect(lostTexts).toContain('Bloom-Rib Hound hits the party for 31 damage.');
    expect(lostTexts).toContain('Defeat.');
    expect(lostTexts.some((text) => text === 'Turn 2')).toBe(false);
  });

  it('logs a Transcend, a created card, an exhausted card and discarded cards', () => {
    const content = withoutCrit(gameRegistry);
    const opening = open(content, { enemies: [DUMMY] });
    const held = hold(opening.state, content, 'maelia.ripened-womb');
    const run = logRun(opening, content, [{ before: () => held.state, command: { type: 'playCard', card: held.uid } }]);
    const texts = textsOf(run.entries);
    expect(texts).toContain('Maelia plays Ripened Womb.');
    expect(texts).toContain('Maelia gains Embryo (3).');
    expect(texts).toContain('Maelia creates Seed Pod.');
    expect(texts).toContain('Maelia Transcends — ultimate upgraded for this combat.');
    expect(texts).toContain('Ripened Womb is exhausted.');

    // Naftita's Renewal discards the hand, each card noted by its name.
    const naftita = open(content, { party: ['naftita', 'maelia', 'agathe', 'anthe'], enemies: [DUMMY] });
    const renewal = hold(naftita.state, content, 'naftita.renewal');
    const discarded = logRun(naftita, content, [{ before: () => renewal.state, command: { type: 'playCard', card: renewal.uid } }]);
    expect(textsOf(discarded.entries).filter((text) => text.endsWith(' is discarded.'))).toHaveLength(5);
    expect(textsOf(discarded.entries)).toContain('Naftita plays Renewal.');
  });

  it('names summoned enemies and logs the intent that called them', () => {
    const content = withoutCrit(gameRegistry);
    const opening = open(content, { enemies: [{ enemy: 'enemy.hollow-abbess' }] });
    const run = logRun(opening, content, [
      { command: { type: 'endTurn' } },
      { command: { type: 'endTurn' } },
      { command: { type: 'endTurn' } },
    ]);
    const texts = textsOf(run.entries);
    expect(texts).toContain('The Hollow Abbess uses Censer Sermon.');
    expect(texts).toContain('The Hollow Abbess uses Crozier Blow.');
    expect(texts).toContain('The Hollow Abbess uses Call the Faithful.');
    expect(texts).toContain('The Hollow Abbess summons Root-Sworn Novice 1.');
    expect(texts).toContain('The Hollow Abbess summons Root-Sworn Novice 2.');
  });

  it('reads a status execution as an execution, not as a damage hit', () => {
    const content = withoutCrit(gameRegistry);
    const opening = open(content, { enemies: [{ enemy: DUMMY, hp: 10 }] });
    const doomed = structuredClone(opening.state);
    doomed.enemies[0]!.statuses.push({ status: 'status.final-verdict', stacks: 10, by: 'm0' });
    const guard = hold(doomed, content, 'maelia.defense');
    const run = logRun(opening, content, [{ before: () => guard.state, command: { type: 'playCard', card: guard.uid } }]);
    const texts = textsOf(run.entries);
    expect(texts).toContain('Final Verdict executes Training Dummy.');
    expect(texts).toContain('Victory.');
    expect(texts.some((text) => text.includes('hits Training Dummy'))).toBe(false);
  });

  it('numbers turns from the state it started in, so a resumed fight begins at the next resolved command', () => {
    const content = withoutCrit(gameRegistry);
    const opening = open(content, { enemies: [DUMMY] });
    const turnOne = apply(opening.state, { type: 'endTurn' }, content);
    if (!turnOne.ok) throw new Error(turnOne.reason);
    // No opening batch (as on a resumed fight): only this command's events are formatted.
    const second = apply(turnOne.state, { type: 'endTurn' }, content);
    if (!second.ok) throw new Error(second.reason);
    const entries = formatLog([{ events: second.events, before: turnOne.state, after: second.state }], content);
    const texts = textsOf(entries);
    expect(texts).toContain('Turn 3');
    expect(texts.some((text) => text === 'Turn 1' || text === 'Turn 2')).toBe(false);
    expect(texts).not.toContain('Combat begins.');
    expect(formatLog([], content)).toEqual([]);
  });

  it('logs a combat-scoped Curse as inflicted by the enemy that added it', () => {
    const base = withoutCrit(gameRegistry);
    const content: Registry = {
      ...base,
      enemies: {
        ...base.enemies,
        'enemy.test-curser': {
          id: 'enemy.test-curser', name: 'Test Curser', hp: 100,
          intents: [{ id: 'hex', name: 'Hex', effects: [{ op: 'inflictCurse', card: 'curse.gnawing-doubt' }] }],
        },
      },
    };
    const opening = open(content, { enemies: ['enemy.test-curser'] });
    const run = logRun(opening, content, [{ command: { type: 'endTurn' } }]);
    const texts = textsOf(run.entries);
    expect(texts).toContain('Test Curser uses Hex.');
    expect(texts).toContain('Test Curser inflicts Gnawing Doubt.');
    expect(run.state.piles.hand.some((c) => c.card === 'curse.gnawing-doubt' && c.owner === 'm0')).toBe(true);
  });

  it('notes a capped trigger chain quietly', () => {
    const loop = Array.from({ length: 10 }, (_, i) => `test.loop${i}`);
    const opening = startCombat({ seed: 11, party: STARTERS, enemies: ['test.dummy'], relics: loop }, fixtureRegistry);
    const [ready, card] = withCardInHand(opening.state, 'test.loop-card');
    const result = apply(ready, { type: 'playCard', card: card.uid }, fixtureRegistry);
    if (!result.ok) throw new Error(result.reason);
    const entries = formatLog(
      [
        { events: opening.events, after: opening.state },
        { events: result.events, before: ready, after: result.state },
      ],
      fixtureRegistry,
    );
    const capped = entries.find((entry) => entry.quiet);
    expect(capped).toMatchObject({ category: 'turn', text: 'A trigger chain reached its limit; the remaining effects were dropped.' });
    expect(filterLog(entries, 'damage').some((entry) => entry.quiet)).toBe(false);
  });
});

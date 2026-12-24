import { describe, expect, it } from 'vitest';
import { itemCount } from '../content/items.ts';
import { registry } from '../content/registry.ts';
import { CONTENT_VERSION } from '../content/version.ts';
import { startCombat } from '../engine/index.ts';
import { CHARACTER_BANNER } from '../content/banners.ts';
import { M3_EXPEDITION, startExpedition } from '../game/expedition.ts';
import { lossBanking } from '../game/profile.ts';
import { memoryAdapter } from '../save/adapters.ts';
import { profileSave } from '../save/profile.ts';
import type { RunSave } from '../save/run.ts';
import { createSaveStore, encodeSave } from '../save/store.ts';
import { createSaves, RUN_SAVE } from './saves.ts';

// Save and resume (docs/notes/m4-run.md): the profile and the run in storage. Here because the
// run save checks its content against the real registry.

// A new profile starts with 10 Purified Blooms (owner, 25 Oct), so banked pulls read 10 + what was banked.
const PARTY = ['agathe', 'maelia', 'anthe', 'leonora'];
const run = (id = 'run-1', seed = 4): RunSave => ({ id, seed, exp: startExpedition(seed, PARTY, M3_EXPEDITION, registry.motifs) });
function setup() {
  const adapter = memoryAdapter();
  return { adapter, saves: createSaves(adapter), store: createSaveStore(adapter, CONTENT_VERSION) };
}
const profileOf = async (store: ReturnType<typeof setup>['store']) => (await store.read(profileSave))?.data;

describe('saves', () => {
  it('a fresh browser has a new profile and no run to continue', async () => {
    expect(await setup().saves.boot(M3_EXPEDITION)).toEqual({ profile: { pulls: 10, runs: 0, owned: [] }, run: null });
  });

  it('a started run is continued exactly as last saved, fight included', async () => {
    const { saves } = setup();
    const save = run();
    await saves.start(save);
    const fighting = { ...save, exp: { ...save.exp, phase: 'fight' as const, fightSeed: 9 } };
    const combat = startCombat({ seed: 9, party: PARTY, enemies: ['enemy.bloom-rib-hound'] }, registry).state;
    void saves.save({ ...fighting, combat: { ...combat, turn: 2 } });
    await saves.save({ ...fighting, combat: { ...combat, turn: 3 } });
    const boot = await saves.boot(M3_EXPEDITION);
    expect(boot.run).toEqual({ ...fighting, combat: { ...combat, turn: 3 } });
    expect(boot.profile.run).toEqual({ id: 'run-1', elites: 0 });
  });

  it('a run at dupe levels resumes at them, mid-fight with its variant cards; a level outside P1 to P5 is refused (M5.4)', async () => {
    const { saves, adapter } = setup();
    const party = ['virelle', 'isadora', 'kibane', 'hester'];
    const save: RunSave = { id: 'run-1', seed: 4, exp: { ...startExpedition(4, party, M3_EXPEDITION, registry.motifs, { dupes: { kibane: 3 } }), phase: 'fight', fightSeed: 9 } };
    const combat = startCombat({ seed: 9, party, enemies: ['enemy.bloom-rib-hound'], dupes: [0, 0, 3, 0] }, registry).state;
    expect([...combat.piles.draw, ...combat.piles.hand].map((c) => c.card)).toContain('kibane.foxfire-rite-c3');
    await saves.start(save);
    await saves.save({ ...save, combat });
    expect((await saves.boot(M3_EXPEDITION)).run).toEqual({ ...save, combat });
    adapter.data.set('run:current', encodeSave(RUN_SAVE, save, CONTENT_VERSION).replace('"dupes":{"kibane":3}', '"dupes":{"kibane":6}'));
    adapter.data.delete('run:previous');
    expect((await saves.boot(M3_EXPEDITION)).ended?.reason).toMatch(/dupes/);
  });

  it('a run at a depth resumes at it, and one whose save is lost banks its share at that depth (M6.4)', async () => {
    const { saves, adapter } = setup();
    const save: RunSave = { id: 'run-1', seed: 4, exp: startExpedition(4, PARTY, M3_EXPEDITION, registry.motifs, {}, 12) };
    await saves.start(save);
    await saves.save({ ...save, exp: { ...save.exp, elites: 2 } });
    expect((await saves.boot(M3_EXPEDITION)).run?.exp.depth).toBe(12);
    expect((await saves.profile()).run).toEqual({ id: 'run-1', elites: 2, depth: 12 });
    adapter.data.set('run:current', 'not json');
    adapter.data.set('run:previous', 'not json');
    const boot = await saves.boot(M3_EXPEDITION);
    expect(boot.ended?.banked).toEqual({ ...lossBanking(2, M3_EXPEDITION, itemCount, 12), play: { end: 'abandoned', fights: 0, elites: 2, bosses: 0, depth: 12 } });
    // Depth 12 is ×3.75: 2 Clear Memories and 300 Ducats become 7 and 1,125.
    expect(boot.profile.items).toEqual({ 'memory.clear': 7, money: 1125 });
  });

  it('a depth is kept for the next run only if it is open (M6.4)', async () => {
    const { saves } = setup();
    expect(await saves.depth(2)).toEqual({ ok: false, reason: 'The first expedition is at Depth 1.' });
    await saves.end({ pulls: 0, lines: [] });
    expect(await saves.depth(9)).toMatchObject({ ok: true, profile: { depth: 9 } });
    expect((await saves.profile()).depth).toBe(9);
  });

  it("the profile keeps the run's elite tally as it changes", async () => {
    const { saves, store } = setup();
    const save = run();
    await saves.start(save);
    await saves.save({ ...save, exp: { ...save.exp, elites: 2 } });
    expect((await profileOf(store))?.run).toEqual({ id: 'run-1', elites: 2 });
  });

  it('party select keeps its presets and the one chosen, and runs and banking leave them be', async () => {
    const { saves, store } = setup();
    const teams = [{ name: 'Bleeders', members: ['leonora', 'anthe', 'maelia', 'agathe'] }, { name: 'Team 2', members: ['anthe', null, null, null] }];
    await saves.teams(teams, 1);
    expect(await saves.profile()).toEqual({ pulls: 10, runs: 0, owned: [], teams, team: 1 });
    await saves.start(run());
    await saves.end({ pulls: 2, lines: [] });
    expect(await profileOf(store)).toEqual({ pulls: 10 + 2, runs: 1, owned: [], teams, team: 1 });
  });

  it('levelling, ascending and buying a preset keep the profile they leave; a refusal writes nothing (M5.5)', async () => {
    const { saves, store } = setup();
    // Five Bosses' profile EXP (500) reach profile level 5, which the first ascension needs (M6.6).
    await saves.end({ pulls: 0, items: { 'memory.vivid': 3, 'material.flesh': 1, money: 3000 }, lines: [], play: { end: 'won', fights: 0, elites: 0, bosses: 5 } });
    expect(await saves.levelUp('maelia', 10)).toEqual({ ok: false, reason: 'Level 10 needs an ascension first.' });
    const levelled = await saves.levelUp('maelia', 9);
    if (!levelled.ok) throw new Error(levelled.reason);
    expect(await profileOf(store)).toEqual(levelled.profile);
    // Levels 1 to 10: 4,500 EXP from three Vivid (6,000), 1,500 back as three Clear; 900 Ducats.
    expect([levelled.profile.levels, levelled.profile.items]).toEqual([{ maelia: 10 }, { 'memory.clear': 3, 'material.flesh': 1, money: 2100 }]);
    const ascended = await saves.ascend('maelia');
    if (!ascended.ok) throw new Error(ascended.reason);
    expect(await profileOf(store)).toMatchObject({ pulls: levelled.profile.pulls + 1, ascensions: { maelia: 1 }, items: { money: 3000 - 900 - 1000 } });
    expect(await saves.ascend('maelia')).toMatchObject({ ok: false });
    const bought = await saves.buyPreset(['maelia', 'agathe', 'anthe', 'leonora']);
    if (!bought.ok) throw new Error(bought.reason);
    expect(await profileOf(store)).toMatchObject({ team: 5, items: { money: 3000 - 900 - 1000 - 500 } });
    expect(bought.profile.teams).toHaveLength(6);
  });

  it('buying a dupe keeps the profile it leaves; a refusal writes nothing (M6.9)', async () => {
    const { saves, store } = setup();
    expect(await saves.buyDupe('virelle')).toEqual({ ok: false, reason: 'Only characters you own have dupes for sale.' });
    expect(await profileOf(store)).toBeUndefined();
    await store.write(profileSave, { pulls: 0, runs: 0, owned: ['virelle'], items: { pollen: 50 } });
    expect(await saves.buyDupe('virelle')).toEqual({ ok: false, reason: 'A dupe costs 100 Pollen; you have 50.' });
    await store.write(profileSave, { pulls: 0, runs: 0, owned: ['virelle'], items: { pollen: 150 } });
    const bought = await saves.buyDupe('virelle');
    if (!bought.ok) throw new Error(bought.reason);
    expect(bought.level).toBe(1);
    expect(await profileOf(store)).toEqual({ pulls: 0, runs: 0, owned: ['virelle'], items: { pollen: 50 }, dupes: { virelle: 1 } });
  });

  it('buying a ware keeps the profile it leaves; a refusal writes nothing (owner, 24 Dec)', async () => {
    const { saves, store } = setup();
    expect(await saves.buyWare('pollen')).toEqual({ ok: false, reason: 'That is not for sale here.' });
    expect(await profileOf(store)).toBeUndefined();
    await store.write(profileSave, { pulls: 0, runs: 0, owned: [], items: { money: 199 } });
    expect(await saves.buyWare('memory.clear')).toEqual({ ok: false, reason: 'It costs 200 Ducats; you have 199.' });
    expect(await profileOf(store)).toEqual({ pulls: 0, runs: 0, owned: [], items: { money: 199 } });
    await store.write(profileSave, { pulls: 0, runs: 0, owned: [], items: { money: 700, 'memory.clear': 1 } });
    const memory = await saves.buyWare('memory.clear');
    if (!memory.ok) throw new Error(memory.reason);
    expect(await profileOf(store)).toEqual({ pulls: 0, runs: 0, owned: [], items: { money: 500, 'memory.clear': 2 } });
    const material = await saves.buyWare('material.flesh');
    if (!material.ok) throw new Error(material.reason);
    expect(await profileOf(store)).toEqual({ pulls: 0, runs: 0, owned: [], items: { money: 0, 'memory.clear': 2, 'material.flesh': 1 } });
  });

  it("a Trial won keeps the profile it leaves, paid in its Domain's material; a defeat or a tier not open writes nothing (M6.7)", async () => {
    const { saves, store } = setup();
    expect(await saves.trial('flesh', 1, false)).toMatchObject({ ok: true, won: false, material: 0 });
    expect(await profileOf(store)).toBeUndefined();
    expect(await saves.trial('flesh', 2, true)).toEqual({ ok: false, reason: 'Win Tier 1 first.' });
    expect(await saves.trial('nowhere', 1, true)).toEqual({ ok: false, reason: 'There is no nowhere Trial.' });
    expect(await profileOf(store)).toBeUndefined();
    const won = await saves.trial('rapture', 1, true);
    expect(won).toMatchObject({ ok: true, won: true, material: 1, pulls: 1, first: true });
    expect(await profileOf(store)).toMatchObject({ pulls: 11, items: { 'material.rapture': 1 }, trials: { rapture: 1 }, stats: { trials: 1 }, exp: 250 });
  });

  it('pulling mid-run keeps the profile it leaves, and the run, its save and its tally stay as they were', async () => {
    const { saves, store } = setup();
    const save = run();
    await saves.start(save);
    await saves.save({ ...save, exp: { ...save.exp, elites: 1 } });
    const before = await store.read(RUN_SAVE);
    // No Focus yet: refused, and nothing written.
    expect(await saves.pull(CHARACTER_BANNER, 10, 7)).toEqual({ ok: false, reason: 'Choose a Focus first.' });
    await saves.focus(CHARACTER_BANNER, 'kibane');
    const result = await saves.pull(CHARACTER_BANNER, 10, 7);
    if (!result.ok) throw new Error(result.reason);
    expect(await profileOf(store)).toEqual(result.profile);
    expect(result.profile).toMatchObject({ pulls: 0, focus: 'kibane', run: { id: 'run-1', elites: 1 } });
    expect(await store.read(RUN_SAVE)).toEqual(before);
    // With no Blooms left, a pull is refused and nothing is written.
    expect(await saves.pull(CHARACTER_BANNER, 1, 7)).toMatchObject({ ok: false });
    expect(await profileOf(store)).toEqual(result.profile);
  });

  it('a run that ends banks into the profile and leaves nothing to continue', async () => {
    const { saves, store } = setup();
    await saves.start(run());
    expect(await saves.end({ pulls: 5, lines: [] })).toEqual({ pulls: 10 + 5, runs: 1, owned: [] });
    expect(await store.read(RUN_SAVE)).toBeNull();
    expect(await saves.boot(M3_EXPEDITION)).toEqual({ profile: { pulls: 10 + 5, runs: 1, owned: [] }, run: null });
  });

  it("the profile's tally keeps the run's normal fights won too, so a lost save still gives their profile EXP (M6.6)", async () => {
    const { saves, adapter } = setup();
    const save = run();
    await saves.start(save);
    await saves.save({ ...save, exp: { ...save.exp, fights: 3 } });
    expect((await saves.profile()).run).toEqual({ id: save.id, elites: 0, fights: 3 });
    adapter.data.set('run:current', 'not json');
    adapter.data.set('run:previous', 'not json');
    expect((await saves.boot(M3_EXPEDITION)).profile).toMatchObject({ exp: 30, stats: { lost: 1, fights: 3 } });
  });

  it("an unreadable run ends as abandoned and banks its share from the profile's tally, once", async () => {
    const { saves, adapter } = setup();
    const save = run();
    await saves.start(save);
    await saves.save({ ...save, exp: { ...save.exp, elites: 2 } });
    adapter.data.set('run:current', '{"format":"bloomdrawn-save","kind":"ru');
    adapter.data.set('run:previous', 'not json');
    const boot = await saves.boot(M3_EXPEDITION);
    // The tally's two elites also give profile EXP (30 each) and count in the stats as a lost run (M6.6).
    const after = { pulls: 10 + 2, runs: 1, owned: [], items: { 'memory.clear': 2, money: 300 }, exp: 60, stats: { lost: 1, elites: 2 } };
    expect(boot).toEqual({
      profile: after,
      run: null,
      ended: { reason: 'The save is not valid JSON.', banked: { ...lossBanking(2, M3_EXPEDITION, itemCount), play: { end: 'abandoned', fights: 0, elites: 2, bosses: 0 } } },
    });
    expect(adapter.data.has('run:current')).toBe(false);
    expect(await saves.boot(M3_EXPEDITION)).toEqual({ profile: after, run: null });
  });

  it('a run naming content the game no longer has, or saved with other content, ends as abandoned', async () => {
    const missing = setup();
    const save = run();
    await missing.saves.start(save);
    const text = encodeSave(RUN_SAVE, save, CONTENT_VERSION).replace('"party":["agathe"', '"party":["no-such-character"');
    missing.adapter.data.set('run:current', text);
    missing.adapter.data.delete('run:previous');
    expect((await missing.saves.boot(M3_EXPEDITION)).ended?.reason).toBe('the game no longer has characters no-such-character');

    const changed = setup();
    await changed.saves.start(save);
    await createSaveStore(changed.adapter, CONTENT_VERSION + 1).write(RUN_SAVE, save);
    expect((await changed.saves.boot(M3_EXPEDITION)).ended?.reason).toBe('it was saved by a different version of the game');
  });

  it('a run save the profile no longer tracks was already banked, and is dropped without banking again', async () => {
    const { saves, store } = setup();
    await store.write(RUN_SAVE, run());
    expect(await saves.boot(M3_EXPEDITION)).toEqual({ profile: { pulls: 10, runs: 0, owned: [] }, run: null });
    expect(await store.read(RUN_SAVE)).toBeNull();
  });

  it('a failed write keeps the last good run', async () => {
    const { saves, adapter } = setup();
    const save = run();
    await saves.start(save);
    adapter.failWrites = true;
    await expect(saves.save({ ...save, exp: { ...save.exp, obols: 99 } })).rejects.toThrow();
    adapter.failWrites = false;
    expect((await saves.boot(M3_EXPEDITION)).run).toEqual(save);
    // Saving goes on once storage works again.
    const later = { ...save, exp: { ...save.exp, obols: 12 } };
    await saves.save(later);
    expect((await saves.boot(M3_EXPEDITION)).run).toEqual(later);
  });

  it('an export imported into an empty browser gives back the same profile and run', async () => {
    const from = setup();
    await from.saves.start(run());
    await from.saves.end({ pulls: 3, lines: [] });
    const save = run('run-2', 8);
    await from.saves.start(save);
    const file = await from.saves.exportFile();

    const to = setup();
    await to.saves.importFile(file);
    expect(await to.saves.boot(M3_EXPEDITION)).toEqual({ profile: { pulls: 10 + 3, runs: 1, owned: [], run: { id: 'run-2', elites: 0 } }, run: save });
  });

  it('a reset deletes the profile and the run, leaving a new profile with nothing to continue (M6.1)', async () => {
    const { saves, adapter } = setup();
    await saves.start(run());
    await saves.end({ pulls: 3, items: { money: 500 }, lines: [] });
    await saves.start(run('run-2', 8));
    await saves.reset();
    expect(await saves.boot(M3_EXPEDITION)).toEqual({ profile: { pulls: 10, runs: 0, owned: [] }, run: null });
    expect([...adapter.data.keys()].filter((key) => key.startsWith('run:'))).toEqual([]);
  });

  it('keeps volume, mute and the kinds muted, leaving the defaults out of the save (M6.10)', async () => {
    const { saves, store } = setup();
    await saves.sound({ volume: 40, muted: true, off: [] });
    expect((await profileOf(store))?.sound).toEqual({ volume: 40, muted: true });
    // Kinds are kept in one order, whichever was muted first.
    await saves.sound({ volume: 70, muted: false, off: ['banners', 'interface'] });
    expect((await profileOf(store))?.sound).toEqual({ off: ['interface', 'banners'] });
    await saves.sound({ volume: 70, muted: false, off: [] });
    expect(await profileOf(store)).not.toHaveProperty('sound');
  });

  it('keeps plain card frames and no pollen, leaving the defaults out of the save (owner, 28 Nov)', async () => {
    const { saves, store } = setup();
    await saves.visual({ plainFrames: true, noPollen: false });
    expect((await profileOf(store))?.visual).toEqual({ plainFrames: true });
    await saves.visual({ plainFrames: true, noPollen: true });
    expect((await profileOf(store))?.visual).toEqual({ plainFrames: true, noPollen: true });
    await saves.visual({ plainFrames: false, noPollen: true });
    expect((await profileOf(store))?.visual).toEqual({ noPollen: true });
    await saves.visual({ plainFrames: false, noPollen: false });
    expect(await profileOf(store)).not.toHaveProperty('visual');
  });

  it('a file that fails validation changes nothing', async () => {
    const { saves } = setup();
    await saves.start(run());
    const before = await saves.boot(M3_EXPEDITION);
    const file = JSON.parse(await saves.exportFile()) as { saves: { profile: { data: { pulls: number } } } };
    file.saves.profile.data.pulls = -4;
    await expect(saves.importFile(JSON.stringify(file))).rejects.toThrow('failed validation');
    await expect(saves.importFile('{"format":"bloomdrawn-save"}')).rejects.toThrow('not a Bloomdrawn save file');
    expect(await saves.boot(M3_EXPEDITION)).toEqual(before);
  });
});

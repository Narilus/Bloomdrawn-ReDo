import { describe, expect, it } from 'vitest';
import type { BannerDef } from '../engine/index.ts';
import { pull } from '../game/gacha.ts';
import { bank, NEW_PROFILE } from '../game/profile.ts';
import { memoryAdapter } from './adapters.ts';
import { profileSave } from './profile.ts';
import { createSaveStore } from './store.ts';

const BANNER: BannerDef = { id: 'banner.test', name: 'Test', kind: 'character', pity: 'test', pool: ['virelle', 'kibane'], sr: ['weapon.surgeons-scalpel'], r: { weapons: ['weapon.suture-hook'], chance: 0.5, items: { money: 100 } } };

describe('the profile save', () => {
  it('survives a reload: a new store on the same storage reads back what was banked', async () => {
    const adapter = memoryAdapter();
    const before = createSaveStore(adapter, 1);
    await before.write(profileSave, bank(bank(NEW_PROFILE, { pulls: 5, lines: [] }), { pulls: 2, lines: [] }));
    const after = createSaveStore(adapter, 1);
    // A new profile starts with 10 (owner, 25 Oct).
    expect(await after.read(profileSave)).toMatchObject({ data: { pulls: 10 + 7, runs: 2 }, source: 'current' });
  });

  it('never writes or reads a malformed profile', async () => {
    const saves = createSaveStore(memoryAdapter(), 1);
    await expect(saves.write(profileSave, { pulls: -1, runs: 0, owned: [] })).rejects.toThrow();
    await expect(saves.write(profileSave, { pulls: 1.5, runs: 0, owned: [] })).rejects.toThrow();
    await expect(saves.write(profileSave, { pulls: 1, runs: 0, owned: [''] })).rejects.toThrow();
    await expect(saves.importText(profileSave, JSON.stringify({ format: 'bloomdrawn-save', kind: 'profile', schemaVersion: 1, contentVersion: 1, data: { pulls: 3 } }))).rejects.toThrow('failed validation');
    expect(await saves.read(profileSave)).toBeNull();
  });

  it('a v1 profile (M4.3, before the run in progress was kept) reads with no run in progress and nothing gained', async () => {
    const adapter = memoryAdapter();
    adapter.data.set('profile:current', JSON.stringify({ format: 'bloomdrawn-save', kind: 'profile', schemaVersion: 1, contentVersion: 1, data: { pulls: 12, runs: 3 } }));
    expect(await createSaveStore(adapter, 1).read(profileSave)).toMatchObject({ data: { pulls: 12, runs: 3, owned: [] }, savedSchemaVersion: 1 });
  });

  it('a v2 profile (M4.4) keeps its pulls, runs and run in progress, and has gained no characters', async () => {
    const adapter = memoryAdapter();
    const data = { pulls: 7, runs: 4, run: { id: 'run-9', elites: 2 } };
    adapter.data.set('profile:current', JSON.stringify({ format: 'bloomdrawn-save', kind: 'profile', schemaVersion: 2, contentVersion: 1, data }));
    expect(await createSaveStore(adapter, 1).read(profileSave)).toMatchObject({ data: { ...data, owned: [] }, savedSchemaVersion: 2 });
  });

  it('a v3 profile (M5.1) keeps its last party as Team 1 of five presets, chosen', async () => {
    const adapter = memoryAdapter();
    const data = { pulls: 7, runs: 4, owned: ['virelle'], party: ['leonora', 'anthe', 'maelia', 'agathe'] };
    adapter.data.set('profile:current', JSON.stringify({ format: 'bloomdrawn-save', kind: 'profile', schemaVersion: 3, contentVersion: 1, data }));
    const read = await createSaveStore(adapter, 1).read(profileSave);
    expect(read?.data).toEqual({ pulls: 7, runs: 4, owned: ['virelle'], team: 0, teams: [
      { name: 'Team 1', members: ['leonora', 'anthe', 'maelia', 'agathe'] },
      ...[2, 3, 4, 5].map((n) => ({ name: `Team ${n}`, members: [null, null, null, null] })),
    ] });
    adapter.data.set('profile:current', JSON.stringify({ format: 'bloomdrawn-save', kind: 'profile', schemaVersion: 3, contentVersion: 1, data: { pulls: 1, runs: 0, owned: [] } }));
    expect((await createSaveStore(adapter, 1).read(profileSave))?.data).toEqual({ pulls: 1, runs: 0, owned: [] });
  });

  it('a v4 profile (M5.2) reads unchanged, with no dupes, items or pulls made', async () => {
    const adapter = memoryAdapter();
    const data = { pulls: 31, runs: 6, owned: [], team: 0, teams: [{ name: 'Mine', members: ['leonora', 'anthe', 'maelia', 'agathe'] }] };
    adapter.data.set('profile:current', JSON.stringify({ format: 'bloomdrawn-save', kind: 'profile', schemaVersion: 4, contentVersion: 1, data }));
    expect(await createSaveStore(adapter, 1).read(profileSave)).toMatchObject({ data, savedSchemaVersion: 4 });
  });

  it('keeps the gacha: its Focus, stream, pity, losses, history, dupes and items read back as pulled', async () => {
    const result = pull({ ...NEW_PROFILE, pulls: 40, owned: ['virelle'], dupes: { virelle: 2 }, focus: 'kibane' }, BANNER, 10, 3);
    if (!result.ok) throw new Error(result.reason);
    const adapter = memoryAdapter();
    await createSaveStore(adapter, 1).write(profileSave, result.profile);
    expect((await createSaveStore(adapter, 1).read(profileSave))?.data).toEqual(result.profile);
  });

  it('keeps levels and ascensions, and a v6 profile (M5.4) reads with everyone at level 1', async () => {
    const adapter = memoryAdapter();
    const data = { ...NEW_PROFILE, levels: { maelia: 20, virelle: 4 }, ascensions: { maelia: 2 } };
    await createSaveStore(adapter, 1).write(profileSave, data);
    expect((await createSaveStore(adapter, 1).read(profileSave))?.data).toEqual(data);
    adapter.data.set('profile:current', JSON.stringify({ format: 'bloomdrawn-save', kind: 'profile', schemaVersion: 6, contentVersion: 1, data: NEW_PROFILE }));
    expect(await createSaveStore(adapter, 1).read(profileSave)).toMatchObject({ data: NEW_PROFILE, savedSchemaVersion: 6 });
  });

  it('keeps the depth chosen and the deepest won, and a v7 profile (M5.5) reads with no depth won (M6.4)', async () => {
    const adapter = memoryAdapter();
    const data = { ...NEW_PROFILE, runs: 3, depth: 12, deepest: 10, run: { id: 'run-1', elites: 1, depth: 12 } };
    await createSaveStore(adapter, 1).write(profileSave, data);
    expect((await createSaveStore(adapter, 1).read(profileSave))?.data).toEqual(data);
    adapter.data.set('profile:current', JSON.stringify({ format: 'bloomdrawn-save', kind: 'profile', schemaVersion: 7, contentVersion: 1, data: { ...NEW_PROFILE, runs: 2 } }));
    expect(await createSaveStore(adapter, 1).read(profileSave)).toMatchObject({ data: { ...NEW_PROFILE, runs: 2 }, savedSchemaVersion: 7 });
    const saves = createSaveStore(memoryAdapter(), 1);
    for (const bad of [{ depth: 0 }, { depth: 51 }, { deepest: 51 }, { run: { id: 'r', elites: 0, depth: 1 } }]) {
      await expect(saves.write(profileSave, { ...NEW_PROFILE, ...bad }), JSON.stringify(bad)).rejects.toThrow();
    }
  });

  it('keeps profile EXP, claims and stats, and a v8 profile (M6.4) reads at profile level 1 with nothing counted (M6.6)', async () => {
    const adapter = memoryAdapter();
    const data = { ...NEW_PROFILE, exp: 500, claimed: 4, stats: { won: 2, lost: 1, fights: 9, elites: 3, bosses: 2 }, run: { id: 'run-1', elites: 1, fights: 2 } };
    await createSaveStore(adapter, 1).write(profileSave, data);
    expect((await createSaveStore(adapter, 1).read(profileSave))?.data).toEqual(data);
    adapter.data.set('profile:current', JSON.stringify({ format: 'bloomdrawn-save', kind: 'profile', schemaVersion: 8, contentVersion: 1, data: { ...NEW_PROFILE, runs: 2 } }));
    expect(await createSaveStore(adapter, 1).read(profileSave)).toMatchObject({ data: { ...NEW_PROFILE, runs: 2 }, savedSchemaVersion: 8 });
    const saves = createSaveStore(memoryAdapter(), 1);
    // 500 EXP is profile level 5: a claim past it, a claim of level 1 (which gives none), negative counts and no fights are refused.
    for (const bad of [{ exp: 500, claimed: 6 }, { claimed: 1 }, { exp: -1 }, { stats: { won: -1 } }, { run: { id: 'r', elites: 0, fights: 0 } }]) {
      await expect(saves.write(profileSave, { ...NEW_PROFILE, ...bad }), JSON.stringify(bad)).rejects.toThrow();
    }
  });

  it('keeps the Trial tiers won by Domain, and a v9 profile (M6.6) has won none (M6.7)', async () => {
    const adapter = memoryAdapter();
    const data = { ...NEW_PROFILE, trials: { flesh: 2, spirit: 5 } };
    await createSaveStore(adapter, 1).write(profileSave, data);
    expect((await createSaveStore(adapter, 1).read(profileSave))?.data).toEqual(data);
    adapter.data.set('profile:current', JSON.stringify({ format: 'bloomdrawn-save', kind: 'profile', schemaVersion: 9, contentVersion: 1, data: { ...NEW_PROFILE, exp: 40 } }));
    expect(await createSaveStore(adapter, 1).read(profileSave)).toMatchObject({ data: { ...NEW_PROFILE, exp: 40 }, savedSchemaVersion: 9 });
    for (const bad of [{ trials: { flesh: 0 } }, { trials: { flesh: 6 } }]) {
      await expect(createSaveStore(memoryAdapter(), 1).write(profileSave, { ...NEW_PROFILE, ...bad }), JSON.stringify(bad)).rejects.toThrow();
    }
  });

  it('keeps weapons, presets with their weapons, the weapon Focus and the tickboxes; a v10 profile (M6.7) owns none (M6.8)', async () => {
    const adapter = memoryAdapter();
    const data = {
      ...NEW_PROFILE,
      weaponFocus: 'weapon.seed-orb-staff',
      weapons: { 'weapon.surgeons-scalpel': { step: 2, spares: 1 }, 'weapon.suture-hook': {} },
      teams: [{ name: 'Team 1', members: ['virelle', 'maelia', null, null], weapons: ['weapon.surgeons-scalpel', null, null, null] }],
      weaponSettings: { autoReinforce: true as const },
    };
    await createSaveStore(adapter, 1).write(profileSave, data);
    expect((await createSaveStore(adapter, 1).read(profileSave))?.data).toEqual(data);
    adapter.data.set('profile:current', JSON.stringify({ format: 'bloomdrawn-save', kind: 'profile', schemaVersion: 10, contentVersion: 1, data: { ...NEW_PROFILE, trials: { flesh: 1 } } }));
    expect(await createSaveStore(adapter, 1).read(profileSave)).toMatchObject({ data: { ...NEW_PROFILE, trials: { flesh: 1 } }, savedSchemaVersion: 10 });
    const team = (weapons: (string | null)[], members: (string | null)[] = ['virelle', 'maelia', null, null]) => ({ teams: [{ name: 'Team 1', members, weapons }] });
    const hook = { weapons: { 'weapon.suture-hook': {} } };
    for (const bad of [
      { weapons: { 'weapon.suture-hook': { step: 6 } } },
      { weapons: { 'weapon.suture-hook': { spares: 0 } } },
      { ...hook, ...team(['weapon.suture-hook', 'weapon.suture-hook', null, null]) },
      { ...hook, ...team(['weapon.surgeons-scalpel', null, null, null]) },
      { ...hook, ...team([null, null, 'weapon.suture-hook', null]) },
    ]) {
      await expect(createSaveStore(memoryAdapter(), 1).write(profileSave, { ...NEW_PROFILE, ...bad }), JSON.stringify(bad)).rejects.toThrow();
    }
  });

  it('a v11 profile (copies, 15 Nov) owns each weapon once at its best step, the rest as spares, and its wielders move into its presets', async () => {
    const adapter = memoryAdapter();
    const copies = [
      { uid: 'w1', weapon: 'weapon.surgeons-scalpel', step: 2 },
      { uid: 'w2', weapon: 'weapon.surgeons-scalpel', step: 1, locked: true },
      { uid: 'w3', weapon: 'weapon.surgeons-scalpel' },
      { uid: 'w4', weapon: 'weapon.thorn-rapier' },
    ];
    // Virelle and Maelia wielded two Scalpels; Team 1 keeps the front one's.
    const teams = [
      { name: 'Team 1', members: ['virelle', 'maelia', 'hester', null] },
      { name: 'Team 2', members: ['hester', null, null, null] },
    ];
    const data = { ...NEW_PROFILE, weapons: copies, equipped: { virelle: 'w1', maelia: 'w2', hester: 'w4' }, teams };
    adapter.data.set('profile:current', JSON.stringify({ format: 'bloomdrawn-save', kind: 'profile', schemaVersion: 11, contentVersion: 1, data }));
    expect((await createSaveStore(adapter, 1).read(profileSave))?.data).toEqual({
      ...NEW_PROFILE,
      // The +1 counts two copies, the +0 one: three spares beside the kept +2.
      weapons: { 'weapon.surgeons-scalpel': { step: 2, spares: 3 }, 'weapon.thorn-rapier': {} },
      teams: [
        { ...teams[0], weapons: ['weapon.surgeons-scalpel', null, 'weapon.thorn-rapier', null] },
        { ...teams[1], weapons: ['weapon.thorn-rapier', null, null, null] },
      ],
    });
  });

  it('keeps volume and mute; a v12 profile (M6.8) has the defaults (M6.10)', async () => {
    const adapter = memoryAdapter();
    const data = { ...NEW_PROFILE, sound: { volume: 35, muted: true as const } };
    await createSaveStore(adapter, 1).write(profileSave, data);
    expect((await createSaveStore(adapter, 1).read(profileSave))?.data).toEqual(data);
    adapter.data.set('profile:current', JSON.stringify({ format: 'bloomdrawn-save', kind: 'profile', schemaVersion: 12, contentVersion: 1, data: { ...NEW_PROFILE, runs: 4 } }));
    expect(await createSaveStore(adapter, 1).read(profileSave)).toMatchObject({ data: { ...NEW_PROFILE, runs: 4 }, savedSchemaVersion: 12 });
    // Mute is kept only when on; `false` is never written.
    for (const bad of [{ sound: { volume: 101 } }, { sound: { volume: -1 } }, { sound: { volume: 2.5 } }, { sound: { muted: false } }]) {
      await expect(createSaveStore(memoryAdapter(), 1).write(profileSave, { ...NEW_PROFILE, ...bad } as typeof NEW_PROFILE), JSON.stringify(bad)).rejects.toThrow();
    }
  });

  it('keeps the kinds of sound muted; a v13 profile has them all on (owner, 27 Nov)', async () => {
    const adapter = memoryAdapter();
    const data = { ...NEW_PROFILE, sound: { off: ['interface' as const, 'combat' as const] } };
    await createSaveStore(adapter, 1).write(profileSave, data);
    expect((await createSaveStore(adapter, 1).read(profileSave))?.data).toEqual(data);
    adapter.data.set('profile:current', JSON.stringify({ format: 'bloomdrawn-save', kind: 'profile', schemaVersion: 13, contentVersion: 1, data: { ...NEW_PROFILE, sound: { volume: 35 } } }));
    expect(await createSaveStore(adapter, 1).read(profileSave)).toMatchObject({ data: { ...NEW_PROFILE, sound: { volume: 35 } }, savedSchemaVersion: 13 });
    // An empty list is never written, and no kind twice or unknown.
    for (const bad of [{ sound: { off: [] } }, { sound: { off: ['cards', 'cards'] } }, { sound: { off: ['music'] } }]) {
      await expect(createSaveStore(memoryAdapter(), 1).write(profileSave, { ...NEW_PROFILE, ...bad } as typeof NEW_PROFILE), JSON.stringify(bad)).rejects.toThrow();
    }
  });

  it('keeps plain card frames; a v14 profile has full frames (owner, 28 Nov)', async () => {
    const adapter = memoryAdapter();
    const data = { ...NEW_PROFILE, visual: { plainFrames: true as const } };
    await createSaveStore(adapter, 1).write(profileSave, data);
    expect((await createSaveStore(adapter, 1).read(profileSave))?.data).toEqual(data);
    adapter.data.set('profile:current', JSON.stringify({ format: 'bloomdrawn-save', kind: 'profile', schemaVersion: 14, contentVersion: 1, data: { ...NEW_PROFILE, sound: { volume: 35 } } }));
    expect(await createSaveStore(adapter, 1).read(profileSave)).toMatchObject({ data: { ...NEW_PROFILE, sound: { volume: 35 } }, savedSchemaVersion: 14 });
    // Full frames are the default and never written; nothing unknown either.
    for (const bad of [{ visual: { plainFrames: false } }, { visual: { particles: true } }]) {
      await expect(createSaveStore(memoryAdapter(), 1).write(profileSave, { ...NEW_PROFILE, ...bad } as typeof NEW_PROFILE), JSON.stringify(bad)).rejects.toThrow();
    }
  });

  it('keeps the pollen turned off; a v15 profile has it on (owner, 27 Nov)', async () => {
    const adapter = memoryAdapter();
    const data = { ...NEW_PROFILE, visual: { plainFrames: true as const, noPollen: true as const } };
    await createSaveStore(adapter, 1).write(profileSave, data);
    expect((await createSaveStore(adapter, 1).read(profileSave))?.data).toEqual(data);
    adapter.data.set('profile:current', JSON.stringify({ format: 'bloomdrawn-save', kind: 'profile', schemaVersion: 15, contentVersion: 1, data: { ...NEW_PROFILE, visual: { plainFrames: true } } }));
    expect(await createSaveStore(adapter, 1).read(profileSave)).toMatchObject({ data: { ...NEW_PROFILE, visual: { plainFrames: true } }, savedSchemaVersion: 15 });
    // Pollen on is the default and never written.
    await expect(createSaveStore(memoryAdapter(), 1).write(profileSave, { ...NEW_PROFILE, visual: { noPollen: false } } as unknown as typeof NEW_PROFILE)).rejects.toThrow();
  });

  it('never writes a level outside 2 to 40, past a cap not ascended, or an ascension below its level', async () => {
    const saves = createSaveStore(memoryAdapter(), 1);
    for (const bad of [
      { levels: { maelia: 1 } },
      { levels: { maelia: 41 } },
      { levels: { maelia: 11 } },
      { levels: { maelia: 21 }, ascensions: { maelia: 1 } },
      { ascensions: { maelia: 1 } },
      { levels: { maelia: 19 }, ascensions: { maelia: 2 } },
      { levels: { maelia: 40 }, ascensions: { maelia: 4 } },
    ]) {
      await expect(saves.write(profileSave, { ...NEW_PROFILE, ...bad }), JSON.stringify(bad)).rejects.toThrow();
    }
    await expect(saves.write(profileSave, { ...NEW_PROFILE, levels: { maelia: 10 } })).resolves.not.toThrow();
    await expect(saves.write(profileSave, { ...NEW_PROFILE, levels: { maelia: 40 }, ascensions: { maelia: 3 } })).resolves.not.toThrow();
  });

  it('never writes a malformed pull history or negative items', async () => {
    const saves = createSaveStore(memoryAdapter(), 1);
    const result = pull({ ...NEW_PROFILE, focus: 'virelle' }, BANNER, 1, 3);
    if (!result.ok) throw new Error(result.reason);
    const { gacha } = result.profile;
    await expect(saves.write(profileSave, { ...result.profile, items: { pollen: -1 } })).rejects.toThrow();
    await expect(saves.write(profileSave, { ...result.profile, dupes: { virelle: 0 } })).rejects.toThrow();
    await expect(saves.write(profileSave, { ...result.profile, gacha: { ...gacha!, history: [{ ...gacha!.history[0]!, rarity: 'ur' as 'r' }] } })).rejects.toThrow();
    await expect(saves.write(profileSave, { ...result.profile, gacha: { ...gacha!, history: [{ ...gacha!.history[0]!, pityAfter: -1 }] } })).rejects.toThrow();
    await expect(saves.write(profileSave, { ...result.profile, gacha: { ...gacha!, losses: { character: -1 } } })).rejects.toThrow();
    await expect(saves.write(profileSave, { ...result.profile, gacha: { ...gacha!, history: [{ ...gacha!.history[0]!, fiftyFifty: 'maybe' as 'won' }] } })).rejects.toThrow();
  });

  it('a v5 profile (Standard banner, 27 Oct) carries its pity to the character banner, with no 50/50 lost and its pulls kept', async () => {
    const adapter = memoryAdapter();
    const record = { n: 1, banner: 'banner.standard', rarity: 'r', items: { pollen: 1, money: 100 }, pityBefore: 6, pityAfter: 7, bloomsBefore: 3, bloomsAfter: 2 };
    const data = { pulls: 2, runs: 1, owned: [], items: { pollen: 1, money: 100 }, gacha: { stream: 99, pity: { standard: 7 }, history: [record] } };
    adapter.data.set('profile:current', JSON.stringify({ format: 'bloomdrawn-save', kind: 'profile', schemaVersion: 5, contentVersion: 1, data }));
    expect((await createSaveStore(adapter, 1).read(profileSave))?.data).toEqual({
      ...data,
      gacha: { stream: 99, pity: { character: 7 }, losses: {}, history: [{ ...record, lossesBefore: 0, lossesAfter: 0 }] },
    });
  });

  it('never writes presets with the wrong number of places, a blank name, or a chosen team that is not one of them', async () => {
    const saves = createSaveStore(memoryAdapter(), 1);
    const team = (members: (string | null)[], name = 'Team 1') => ({ name, members });
    await expect(saves.write(profileSave, { ...NEW_PROFILE, teams: [team(['a', 'b', 'c'])] })).rejects.toThrow();
    await expect(saves.write(profileSave, { ...NEW_PROFILE, teams: [team(['a', null, null, null], '')] })).rejects.toThrow();
    await expect(saves.write(profileSave, { ...NEW_PROFILE, teams: [team(['a', null, null, null])], team: 1 })).rejects.toThrow('chosen team');
    await saves.write(profileSave, { ...NEW_PROFILE, teams: [team(['a', null, null, null])], team: 0 });
    expect((await saves.read(profileSave))?.data.teams).toEqual([team(['a', null, null, null])]);
  });
});

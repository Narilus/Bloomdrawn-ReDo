import { itemCount } from '../content/items.ts';
import { registry } from '../content/registry.ts';
import { STARTERS } from '../content/roster.ts';
import { CONTENT_VERSION } from '../content/version.ts';
import { missingContent } from '../game/check.ts';
import type { ExpeditionDef } from '../game/expedition.ts';
import type { BannerDef } from '../engine/index.ts';
import { chooseDepth } from '../game/depth.ts';
import { chooseFocus, pull, useSelector } from '../game/gacha.ts';
import { ascend, levelUp } from '../game/levels.ts';
import { claimLevels } from '../game/profileLevel.ts';
import { buyDupe, buyWare } from '../game/shop.ts';
import { endTrial } from '../game/trials.ts';
import { reinforce, salvage, setWeaponSettings, type WeaponSettings } from '../game/weapons.ts';
import { bank, buyPreset, lossBanking, NEW_PROFILE, ownedCharacters, setSound, setVisual, type ActiveRun, type Sound, type Visual, type Banked, type Profile, type Team } from '../game/profile.ts';
import { idbAdapter, requestPersistentStorage } from '../save/adapters.ts';
import { profileSave } from '../save/profile.ts';
import { runSave, type RunSave } from '../save/run.ts';
import { createSaveStore, type SaveAdapter } from '../save/store.ts';

// The profile and the run in the browser's storage (docs/notes/m4-run.md, "Save and resume").
// Every write goes through one queue, so they land in the order they were made, and a burst of run
// saves (one per combat command) writes only the newest.

export const RUN_SAVE = runSave((save) => {
  const missing = missingContent(save.exp, save.combat, registry);
  if (missing) throw new Error(`the game no longer has ${missing}`);
});

/** The profile's record of a run in progress: its ID, banking tally and depth (Depth 1 left out). */
const activeRun = (save: RunSave): ActiveRun => ({
  id: save.id,
  elites: save.exp.elites,
  ...((save.exp.fights ?? 0) > 0 && { fights: save.exp.fights }),
  ...((save.exp.depth ?? 1) > 1 && { depth: save.exp.depth }),
});

/** What the title screen needs: the profile, the run to continue, and why a run had to end, if one did. */
export interface Boot {
  profile: Profile;
  run: RunSave | null;
  ended?: { reason: string; banked: Banked };
}

export function createSaves(adapter: SaveAdapter) {
  const store = createSaveStore(adapter, CONTENT_VERSION);
  const kinds = [profileSave, RUN_SAVE] as const;
  let queue: Promise<unknown> = Promise.resolve();
  const enqueue = <T>(job: () => Promise<T>): Promise<T> => {
    const next = queue.then(job);
    queue = next.catch(() => undefined); // the caller hears of a failure; the queue goes on
    return next;
  };
  const readProfile = async () => (await store.read(profileSave))?.data ?? NEW_PROFILE;

  let pending: RunSave | null = null;
  let flushing: Promise<void> | null = null;
  async function flush() {
    try {
      while (pending) {
        const save = pending;
        pending = null;
        await store.write(RUN_SAVE, save);
        // The banking tally (and the fights won, for profile EXP) lives in the profile too, so it survives a run save that can't be read.
        const profile = await readProfile();
        if (profile.run?.id === save.id && (profile.run.elites !== save.exp.elites || (profile.run.fights ?? 0) !== (save.exp.fights ?? 0))) {
          await store.write(profileSave, { ...profile, run: activeRun(save) });
        }
      }
    } finally {
      // A failed write must not stop the next save from starting a flush of its own.
      flushing = null;
    }
  }

  /** Writes the profile a profile action left, if it wasn't refused. */
  const keep = async <R extends { ok: true; profile: Profile } | { ok: false; reason: string }>(result: R): Promise<R> => {
    if (result.ok) await store.write(profileSave, result.profile);
    return result;
  };

  /** Banks a run that ended and forgets its save. */
  const end = (banked: Banked) =>
    enqueue(async () => {
      const profile = bank(await readProfile(), banked);
      await store.write(profileSave, profile);
      await store.remove(RUN_SAVE);
      void requestPersistentStorage();
      return profile;
    });

  return {
    /**
     * Reads the saves at start. A run save that doesn't match the profile's run in progress was
     * already banked and is dropped. A run in progress that can't be resumed ends as abandoned and
     * banks its share from the profile's tally (owner, 24 Oct).
     */
    boot: (def: ExpeditionDef) =>
      enqueue(async (): Promise<Boot> => {
        const profile = await readProfile();
        const result = await store.load(RUN_SAVE);
        if (!profile.run) {
          if (result) await store.remove(RUN_SAVE);
          return { profile, run: null };
        }
        const save = result?.ok ? result.loaded : undefined;
        if (save && save.data.id === profile.run.id && !save.contentChanged) return { profile, run: save.data };
        const reason = !result
          ? 'its save is missing'
          : !result.ok
            ? result.reason.replace(/^The save failed validation: /, '')
            : save!.data.id !== profile.run.id
              ? 'its save belongs to another run'
              : 'it was saved by a different version of the game';
        const { elites, fights = 0 } = profile.run;
        const deep = profile.run.depth ? { depth: profile.run.depth } : {};
        const banked: Banked = { ...lossBanking(elites, def, itemCount, profile.run.depth), play: { end: 'abandoned', fights, elites, bosses: 0, ...deep } };
        const after = bank(profile, banked);
        await store.write(profileSave, after);
        await store.remove(RUN_SAVE);
        return { profile: after, run: null, ended: { reason, banked } };
      }),

    /** Starts a run: the profile records it as in progress, then its first save is written. */
    start: (save: RunSave) =>
      enqueue(async () => {
        const profile = await readProfile();
        await store.write(profileSave, { ...profile, run: activeRun(save) });
        await store.write(RUN_SAVE, save);
      }),

    /** Saves the run as it stands. Only the newest of a burst is written. */
    save(save: RunSave): Promise<void> {
      pending = save;
      flushing ??= enqueue(flush);
      return flushing;
    },

    end,

    /** Keeps the team presets and the one chosen, as party select changes them. */
    teams: (teams: Team[], team: number) =>
      enqueue(async () => {
        await store.write(profileSave, { ...(await readProfile()), teams, team });
      }),

    /**
     * Pulls on a banner and keeps the profile it leaves; a refused pull writes nothing. The run in
     * progress and its save are never touched (DESIGN.md: gacha randomness never touches a run's).
     */
    pull: (banner: BannerDef, count: 1 | 10, seed: number) =>
      enqueue(async () => {
        const result = pull(await readProfile(), banner, count, seed);
        if (result.ok) await store.write(profileSave, result.profile);
        return result;
      }),

    /** Keeps a new Focus for the banner; pity and the 50/50 losses carry over (owner, 28 Oct). */
    focus: (banner: BannerDef, character: string) =>
      enqueue(async () => {
        const profile = chooseFocus(await readProfile(), banner, character);
        await store.write(profileSave, profile);
        return profile;
      }),

    /** Raises a character `levels` levels, paying in Memories and Ducats; a refusal writes nothing. */
    levelUp: (character: string, levels: number) => enqueue(async () => keep(levelUp(await readProfile(), character, levels))),

    /** Ascends a character at her level cap; a refusal writes nothing. */
    ascend: (character: string) => enqueue(async () => keep(ascend(await readProfile(), character, registry))),

    /** Keeps the depth chosen for the next run; a depth not open is refused and writes nothing. */
    depth: (depth: number) => enqueue(async () => keep(chooseDepth(await readProfile(), depth))),

    /** Claims every profile level's reward still to claim; with nothing to claim it writes nothing. */
    claim: () => enqueue(async () => keep(claimLevels(await readProfile()))),

    /** Spends an SSR selector on a banner character; a refusal writes nothing. */
    select: (banner: BannerDef, character: string) => enqueue(async () => keep(useSelector(await readProfile(), banner, character))),

    /** Settles a Trial fight: a win pays the Domain's material (a first clear more); a defeat or a refusal writes nothing. */
    trial: (domain: string, tier: number, won: boolean) =>
      enqueue(async () => {
        const material = registry.domains[domain]?.material;
        if (!material) return { ok: false as const, reason: `There is no ${domain} Trial.` };
        const result = endTrial(await readProfile(), domain, material, tier, won);
        return result.ok && result.won ? keep(result) : result;
      }),

    /** Weapons (docs/notes/weapons.md): a spare reinforces a weapon a step, or spares are salvaged; a refusal writes nothing. */
    reinforce: (weapon: string) => enqueue(async () => keep(reinforce(await readProfile(), weapon))),
    salvage: (weapon: string, count: number) => enqueue(async () => keep(salvage(await readProfile(), weapon, count, registry))),
    /** Keeps volume and mute (M6.10). */
    sound: (settings: Sound) => enqueue(async () => keep({ ok: true as const, profile: setSound(await readProfile(), settings) })),
    /** Keeps the Visual tab's settings (owner, 28 Nov). */
    visual: (settings: Visual) => enqueue(async () => keep({ ok: true as const, profile: setVisual(await readProfile(), settings) })),
    /** Keeps the banners' two tickboxes. */
    weaponSettings: (settings: WeaponSettings) => enqueue(async () => keep({ ok: true as const, profile: setWeaponSettings(await readProfile(), settings) })),

    /** Buys a character's next Potential level in the Profile Shop, the starters' included; a refusal writes nothing. */
    buyDupe: (character: string) =>
      enqueue(async () => {
        const profile = await readProfile();
        return keep(buyDupe(profile, character, ownedCharacters(profile, STARTERS), registry.characters[character]?.dupes?.length ?? 0));
      }),

    /** Buys one Memory or Domain ascension material for Ducats in the Profile Shop; a refusal writes nothing. */
    buyWare: (item: string) => enqueue(async () => keep(buyWare(await readProfile(), item))),

    /** Buys one more team preset with Ducats; a refusal writes nothing. */
    buyPreset: (owned: readonly string[]) => enqueue(async () => keep(buyPreset(await readProfile(), owned))),

    /** The profile as saved, after any writes in flight. */
    profile: () => enqueue(readProfile),

    /** Both saves in one file. */
    exportFile: () => enqueue(() => store.exportBackup([...kinds])),

    /** Replaces both saves with a file's; a file that fails validation changes nothing. Throws SaveError. */
    importFile: (text: string) => enqueue(() => store.importBackup([...kinds], text)),

    /** Deletes the profile and any run, leaving a new profile (owner, 31 Oct: Options, Reset). */
    reset: () =>
      enqueue(async () => {
        pending = null;
        await store.remove(RUN_SAVE);
        await store.remove(profileSave);
      }),
  };
}

export type Saves = ReturnType<typeof createSaves>;

let browser: Saves | undefined;
/** The browser's saves, opened on first use (so tests can import this file without IndexedDB). */
export const browserSaves = (): Saves => (browser ??= createSaves(idbAdapter()));

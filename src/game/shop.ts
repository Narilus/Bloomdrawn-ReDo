import { MAX_DUPES } from './gacha.ts';
import type { Profile } from './profile.ts';

// The Profile Shop (docs/notes/m6-depth.md, "Profile Shop"; owner, 31 Oct): character dupes for
// Pollen, the starters' included, so they never need to be in a banner. Owner, 24 Dec: Memories (EXP)
// and Domain ascension materials for Ducats too. It never sells pulls, and no currency converts into pulls.

/** Pollen for one Potential level (owner, 31 Oct; a placeholder until M6.12 Balance). */
export const DUPE_PRICE = 100;

/** Ducats for one Memory, by item (owner, 24 Dec; placeholders until M6.12 Balance). */
export const MEMORY_PRICES: Readonly<Record<string, number>> = {
  'memory.faint': 40,
  'memory.clear': 200,
  'memory.vivid': 800,
};

/** Ducats for one Domain ascension material (owner, 24 Dec; a placeholder until M6.12 Balance). */
export const MATERIAL_PRICE = 500;

/** Every Domain's ascension material, one per Domain, each `MATERIAL_PRICE` Ducats. Fixed here so the
 * game needs no content import; `src/app/items.test.ts` checks it covers each Domain's material. */
export const MATERIAL_ITEMS: readonly string[] = ['material.flesh', 'material.rapture', 'material.spirit', 'material.unbound'];

/** Every ware sold for Ducats, by item: the Memories and the Domain ascension materials. */
export const WARE_PRICES: Readonly<Record<string, number>> = {
  ...MEMORY_PRICES,
  ...Object.fromEntries(MATERIAL_ITEMS.map((item) => [item, MATERIAL_PRICE])),
};

export type ShopResult = { ok: true; profile: Profile; level: number } | { ok: false; reason: string };
export type WareResult = { ok: true; profile: Profile } | { ok: false; reason: string };

/**
 * Buys a character's next Potential level for `DUPE_PRICE` Pollen. `owned` is every character the
 * profile can field, the starters included, and `levels` how many Potential levels each has (none
 * for a character without them). A character not owned, without Potential levels or at her last
 * one, or a purse short of Pollen, is refused and nothing changes.
 */
export function buyDupe(profile: Profile, character: string, owned: readonly string[], levels: number): ShopResult {
  if (!owned.includes(character)) return { ok: false, reason: 'Only characters you own have dupes for sale.' };
  const max = Math.min(levels, MAX_DUPES);
  const level = profile.dupes?.[character] ?? 0;
  if (max === 0) return { ok: false, reason: 'She has no Potential levels yet.' };
  if (level >= max) return { ok: false, reason: `She is already at P${max}.` };
  const pollen = profile.items?.pollen ?? 0;
  if (pollen < DUPE_PRICE) return { ok: false, reason: `A dupe costs ${DUPE_PRICE} Pollen; you have ${pollen}.` };
  return {
    ok: true,
    profile: { ...profile, items: { ...profile.items, pollen: pollen - DUPE_PRICE }, dupes: { ...profile.dupes, [character]: level + 1 } },
    level: level + 1,
  };
}

/**
 * Buys one unit of a ware sold for Ducats (`WARE_PRICES`): a Memory or a Domain's ascension
 * material. Anything else — Pollen's dupes, weapons, selectors, an unknown ID — is not for sale and
 * is refused. A purse short of Ducats is refused with the price and how many it has; a purchase
 * deducts the price and adds one, leaving everything else as it was. Repeatable while Ducats last.
 */
export function buyWare(profile: Profile, item: string): WareResult {
  const price = Object.hasOwn(WARE_PRICES, item) ? WARE_PRICES[item] : undefined;
  if (price === undefined) return { ok: false, reason: 'That is not for sale here.' };
  const money = profile.items?.money ?? 0;
  if (money < price) return { ok: false, reason: `It costs ${price} Ducats; you have ${money}.` };
  return { ok: true, profile: { ...profile, items: { ...profile.items, money: money - price, [item]: (profile.items?.[item] ?? 0) + 1 } } };
}

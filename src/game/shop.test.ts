import { describe, expect, it } from 'vitest';
import { MAX_DUPES } from './gacha.ts';
import { NEW_PROFILE, ownedCharacters, type Profile } from './profile.ts';
import { buyDupe, buyWare, DUPE_PRICE, MATERIAL_ITEMS, MATERIAL_PRICE, MEMORY_PRICES } from './shop.ts';

// The Profile Shop (docs/notes/m6-depth.md; owner, 31 Oct): character dupes for 100 Pollen, the
// starters' included.

const STARTERS = ['starter'];
const profile = (extra: Partial<Profile> = {}): Profile => ({ ...NEW_PROFILE, owned: ['pulled'], items: { pollen: 250, money: 40 }, ...extra });
const owned = (p: Profile) => ownedCharacters(p, STARTERS);

describe('buying a dupe', () => {
  it('raises Potential a level for 100 Pollen, leaving everything else as it was', () => {
    const before = profile({ dupes: { pulled: 2 } });
    const result = buyDupe(before, 'pulled', owned(before), 5);
    if (!result.ok) throw new Error(result.reason);
    expect(DUPE_PRICE).toBe(100);
    expect(result.level).toBe(3);
    expect(result.profile).toEqual({ ...before, items: { pollen: 150, money: 40 }, dupes: { pulled: 3 } });
  });

  it("sells the starters' dupes, though no banner has them", () => {
    const before = profile();
    const result = buyDupe(before, 'starter', owned(before), 5);
    if (!result.ok) throw new Error(result.reason);
    expect(result.profile.dupes).toEqual({ starter: 1 });
    expect(result.profile.owned).toEqual(['pulled']);
  });

  it('can be bought again while the Pollen lasts', () => {
    let p = profile();
    for (const level of [1, 2]) {
      const result = buyDupe(p, 'pulled', owned(p), 5);
      if (!result.ok) throw new Error(result.reason);
      expect(result.level).toBe(level);
      p = result.profile;
    }
    expect(p.items?.pollen).toBe(50);
    expect(buyDupe(p, 'pulled', owned(p), 5)).toEqual({ ok: false, reason: 'A dupe costs 100 Pollen; you have 50.' });
  });

  it('spends exactly the price, down to none', () => {
    const before = profile({ items: { pollen: DUPE_PRICE } });
    const result = buyDupe(before, 'pulled', owned(before), 5);
    if (!result.ok) throw new Error(result.reason);
    expect(result.profile.items).toEqual({ pollen: 0 });
  });

  it('refuses a character not owned, and changes nothing', () => {
    const before = profile();
    expect(buyDupe(before, 'stranger', owned(before), 5)).toEqual({ ok: false, reason: 'Only characters you own have dupes for sale.' });
  });

  it('refuses past the last Potential level', () => {
    const before = profile({ dupes: { pulled: MAX_DUPES } });
    expect(buyDupe(before, 'pulled', owned(before), 5)).toEqual({ ok: false, reason: `She is already at P${MAX_DUPES}.` });
  });

  it('refuses a character with fewer or no Potential levels past her last', () => {
    const before = profile({ dupes: { pulled: 2 } });
    expect(buyDupe(before, 'pulled', owned(before), 2)).toEqual({ ok: false, reason: 'She is already at P2.' });
    expect(buyDupe(before, 'starter', owned(before), 0)).toEqual({ ok: false, reason: 'She has no Potential levels yet.' });
  });

  it('refuses a purse short of Pollen, or without any', () => {
    const short = profile({ items: { pollen: DUPE_PRICE - 1 } });
    expect(buyDupe(short, 'pulled', owned(short), 5)).toEqual({ ok: false, reason: 'A dupe costs 100 Pollen; you have 99.' });
    const none = profile({ items: {} });
    expect(buyDupe(none, 'pulled', owned(none), 5)).toEqual({ ok: false, reason: 'A dupe costs 100 Pollen; you have 0.' });
  });
});

// The Profile Shop's Ducat wares (owner, 24 Dec): Memories (EXP) and Domain ascension materials,
// at placeholder prices until M6.12 Balance.
describe('buying a ware for Ducats', () => {
  const purse = (money: number, extra: Partial<Profile> = {}): Profile => ({ ...NEW_PROFILE, owned: ['pulled'], items: { money }, ...extra });

  it('sells each Memory at its placeholder price, adding one and leaving everything else as it was', () => {
    expect(MEMORY_PRICES).toEqual({ 'memory.faint': 40, 'memory.clear': 200, 'memory.vivid': 800 });
    for (const [item, price] of Object.entries(MEMORY_PRICES)) {
      const before = purse(price + 50, { dupes: { pulled: 2 }, levels: { pulled: 4 }, ascensions: { pulled: 1 }, items: { money: price + 50, pollen: 7, 'memory.clear': 2 } });
      const result = buyWare(before, item);
      if (!result.ok) throw new Error(result.reason);
      expect(result.profile).toEqual({
        ...before,
        items: { money: 50, pollen: 7, 'memory.clear': 2, [item]: (item === 'memory.clear' ? 2 : 0) + 1 },
      });
    }
  });

  it('sells each Domain ascension material for MATERIAL_PRICE Ducats, adding one', () => {
    expect(MATERIAL_PRICE).toBe(500);
    expect(MATERIAL_ITEMS).toEqual(['material.flesh', 'material.rapture', 'material.spirit', 'material.unbound']);
    for (const item of MATERIAL_ITEMS) {
      const before = purse(1000);
      const result = buyWare(before, item);
      if (!result.ok) throw new Error(result.reason);
      expect(result.profile).toEqual({ ...before, items: { money: 500, [item]: 1 } });
    }
  });

  it('spends exactly the price, down to none', () => {
    const before = purse(MEMORY_PRICES['memory.faint']!);
    const result = buyWare(before, 'memory.faint');
    if (!result.ok) throw new Error(result.reason);
    expect(result.profile.items).toEqual({ money: 0, 'memory.faint': 1 });
    const material = buyWare(purse(MATERIAL_PRICE), 'material.flesh');
    if (!material.ok) throw new Error(material.reason);
    expect(material.profile.items).toEqual({ money: 0, 'material.flesh': 1 });
  });

  it('can be bought again while the Ducats last', () => {
    let p = purse(120);
    for (const n of [1, 2, 3]) {
      const result = buyWare(p, 'memory.faint');
      if (!result.ok) throw new Error(result.reason);
      p = result.profile;
      expect(p.items?.['memory.faint']).toBe(n);
    }
    expect(p.items?.money).toBe(0);
    expect(buyWare(p, 'memory.faint')).toEqual({ ok: false, reason: 'It costs 40 Ducats; you have 0.' });
  });

  it('refuses a purse short of Ducats, or without any, and changes nothing', () => {
    expect(buyWare(purse(39), 'memory.faint')).toEqual({ ok: false, reason: 'It costs 40 Ducats; you have 39.' });
    expect(buyWare(purse(199), 'memory.clear')).toEqual({ ok: false, reason: 'It costs 200 Ducats; you have 199.' });
    expect(buyWare(purse(799), 'memory.vivid')).toEqual({ ok: false, reason: 'It costs 800 Ducats; you have 799.' });
    expect(buyWare(purse(499), 'material.flesh')).toEqual({ ok: false, reason: 'It costs 500 Ducats; you have 499.' });
    expect(buyWare(NEW_PROFILE, 'memory.faint')).toEqual({ ok: false, reason: 'It costs 40 Ducats; you have 0.' });
  });

  it('refuses anything not sold for Ducats, Pollen and pulls included, and an unknown item', () => {
    const before = purse(10_000, { items: { money: 10_000, pollen: 100 } });
    const refused = { ok: false, reason: 'That is not for sale here.' };
    for (const item of ['pollen', 'money', 'pulls', 'selector.ssr', 'weapon.moonlit-blade', 'memory.unknown', 'material.unknown', 'toString', 'constructor', '']) {
      expect(buyWare(before, item)).toEqual(refused);
    }
  });
});

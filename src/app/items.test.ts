import { describe, expect, it } from 'vitest';
import { CHARACTER_BANNER } from '../content/banners.ts';
import { ITEM_TAGS, ITEMS } from '../content/items.ts';
import { registry } from '../content/registry.ts';
import { M3_EXPEDITION } from '../game/expedition.ts';
import { MEMORIES, MONEY } from '../game/levels.ts';
import { MATERIAL_ITEMS, WARE_PRICES } from '../game/shop.ts';
import { hasIcon } from './icons.tsx';
import { hasWeaponArt } from './Weapons.tsx';

// Items on screen (M6.2): every item the game banks, gives or spends is defined, filed under an
// inventory tab, drawn with an icon that exists, and says what it's for.

describe('items', () => {
  it('every item the game banks, gives or spends is defined', () => {
    const { items, materials } = M3_EXPEDITION.banking;
    const used = new Set([
      MONEY,
      'pollen',
      ...MEMORIES.map((m) => m.item),
      ...Object.values(registry.domains).flatMap((d) => (d.material ? [d.material] : [])),
      ...Object.values(items).flatMap((share) => Object.keys(share)),
      ...materials,
      ...Object.keys(CHARACTER_BANNER.r.items),
    ]);
    expect([...used].filter((id) => !ITEMS[id])).toEqual([]);
  });

  it('every item has an inventory tab, an icon and a line on what it is for', () => {
    const faults = Object.entries(ITEMS).filter(([, item]) => !ITEM_TAGS[item.tag] || !hasIcon(item.icon) || item.text.trim() === '');
    expect(faults.map(([id]) => id)).toEqual([]);
  });

  it('the Profile Shop sells every Memory and every Domain ascension material for Ducats (owner, 24 Dec)', () => {
    expect(Object.values(registry.domains).map((d) => d.material).sort()).toEqual([...MATERIAL_ITEMS].sort());
    expect([...MEMORIES.map((m) => m.item), ...MATERIAL_ITEMS].filter((id) => WARE_PRICES[id] === undefined)).toEqual([]);
  });

  it("the run's card pool holds every card reward, with no duplicates or strays", () => {
    const pool = M3_EXPEDITION.cards.pool;
    expect(pool.length).toBe(new Set(pool).size);
    const rewards = Object.values(registry.cards).filter((card) => card.reward).map((card) => card.id);
    // Each Domain's generic card is a reward too, so the four of them are in `rewards`.
    expect(rewards.filter((id) => registry.cards[id]!.domain !== undefined)).toHaveLength(4);
    expect([...rewards].sort()).toEqual([...pool].sort());
  });

  it('every weapon has its picked icon (M6.8)', () => {
    expect(Object.keys(registry.weapons).filter((id) => !hasWeaponArt(id))).toEqual([]);
  });
});

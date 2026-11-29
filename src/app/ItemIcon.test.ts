import { describe, expect, it } from 'vitest';
import { ITEMS } from '../content/items.ts';
import { hasItemArt } from './ItemIcon.tsx';

describe('item icons', () => {
  it('has a painted icon for every item and for the Purified Blooms', () => {
    for (const id of [...Object.keys(ITEMS), 'pulls']) expect(hasItemArt(id), id).toBe(true);
  });
});

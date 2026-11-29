import { describe, expect, it } from 'vitest';
import { titleArt } from './titleArt.ts';

describe('title screen art', () => {
  it('has the owner\'s backdrop and the flourish under the name', () => {
    const art = titleArt();
    expect(art.backdrop).toMatch(/backdrop\.webp/);
    expect(art.flourish).toMatch(/flourish\.png/);
  });
});

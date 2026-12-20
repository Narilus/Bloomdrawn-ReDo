import { describe, expect, it } from 'vitest';
import { registry } from '../content/registry.ts';
import { upcomingRegistry } from '../content/testing/upcoming.ts';
import { battleArt, portraitArt } from './art.ts';

describe('portraits (M6.11)', () => {
  // A kit staged in content/upcoming/ gets her art before she joins (the Flesh battery, 19 Dec; the
  // quartet kits, 20 Dec), so her name counts too.
  it('each portrait file is named after a playable or staged character, so a typo never leaves her ring blank', () => {
    expect(Object.keys(portraitArt).filter((id) => upcomingRegistry.characters[id] === undefined)).toEqual([]);
  });

  it('every character has her portrait (M6.11)', () => {
    expect(Object.keys(registry.characters).filter((id) => portraitArt[id] === undefined)).toEqual([]);
  });

  // The survival kits joined without theirs (13 Dec): their roster tiles showed a letter.
  it('every character has her battle sprite', () => {
    expect(Object.keys(registry.characters).filter((id) => battleArt[id] === undefined)).toEqual([]);
  });
});

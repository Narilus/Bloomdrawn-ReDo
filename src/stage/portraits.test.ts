import { describe, expect, it } from 'vitest';
import { registry } from '../content/registry.ts';
import { upcomingRegistry } from '../content/testing/upcoming.ts';
import { portraitArt } from './art.ts';

describe('portraits (M6.11)', () => {
  // A character staged in `content/upcoming/` gets her portrait before she joins the game, so a name is
  // also good if it belongs to one of them (survival kits, 13 Dec).
  it('each portrait file is named after a playable or upcoming character, so a typo never leaves her ring blank', () => {
    expect(Object.keys(portraitArt).filter((id) => upcomingRegistry.characters[id] === undefined)).toEqual([]);
  });

  it('every character has her portrait (M6.11)', () => {
    expect(Object.keys(registry.characters).filter((id) => portraitArt[id] === undefined)).toEqual([]);
  });
});

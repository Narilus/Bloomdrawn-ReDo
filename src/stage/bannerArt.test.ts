import { describe, expect, it } from 'vitest';
import { registry } from '../content/registry.ts';
import { bannerArt } from './bannerArt.ts';

describe('banner art', () => {
  it("has the owner's backdrop for every character's Domain", () => {
    const domains = [...new Set(Object.values(registry.characters).map((c) => c.domain))];
    expect(domains.length).toBeGreaterThanOrEqual(4);
    for (const domain of domains) expect(bannerArt(domain), domain).toMatch(new RegExp(`${domain}\\.webp`));
  });
});

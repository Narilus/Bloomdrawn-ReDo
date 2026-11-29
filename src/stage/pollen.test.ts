import { describe, expect, it } from 'vitest';
import { BLOOM_STAGES } from '../game/bloom.ts';
import { POLLEN } from './pollen.ts';

describe('falling pollen', () => {
  it('falls only once the Bloom has begun, thicker at each later stage', () => {
    const counts = BLOOM_STAGES.map((s) => POLLEN[s.id]);
    expect(counts[0]).toBe(0);
    for (let i = 1; i < counts.length; i++) expect(counts[i]!).toBeGreaterThan(counts[i - 1]!);
  });
});

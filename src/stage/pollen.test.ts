import { describe, expect, it } from 'vitest';
import { BLOOM_STAGES } from '../game/bloom.ts';
import { HEIGHT, WIDTH } from './layout.ts';
import { POLLEN, PollenField } from './pollen.ts';

describe('falling pollen', () => {
  it('falls only once the Bloom has begun, thicker at each later stage', () => {
    const counts = BLOOM_STAGES.map((s) => POLLEN[s.id]);
    expect(counts[0]).toBe(0);
    for (let i = 1; i < counts.length; i++) expect(counts[i]!).toBeGreaterThan(counts[i - 1]!);
  });

  it('never runs out: a mote that falls off the frame starts again above it', () => {
    const field = new PollenField(POLLEN.fruiting);
    // Ten minutes at 60 frames a second, far longer than any mote takes to fall the frame's height.
    for (let i = 0; i < 36_000; i++) field.update(1 / 60);
    expect(field.motes).toHaveLength(POLLEN.fruiting);
    const inView = field.motes.filter((m) => m.y >= 0 && m.y <= HEIGHT && m.x >= 0 && m.x <= WIDTH && m.alpha > 0);
    expect(inView.length).toBeGreaterThan(POLLEN.fruiting / 2);
  });
});

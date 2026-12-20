import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { keptRaw } from './keep.ts';

const root = join('/', 'repo');

describe('keptRaw', () => {
  it('keeps a picked raw option, as a repo-relative path', () => {
    expect(keptRaw(join(root, 'art/raw/naftita/naftita-03.png'), root)).toBe('art/raw/naftita/naftita-03.png');
  });

  it('keeps nothing that is not a raw option image', () => {
    expect(keptRaw(join(root, 'art/raw/naftita/naftita-03.prompt.txt'), root)).toBeUndefined();
    expect(keptRaw(join(root, 'art/cut/naftita-03.png'), root)).toBeUndefined();
    expect(keptRaw(join(root, 'src/assets/battle/naftita.png'), root)).toBeUndefined();
    expect(keptRaw(join('/', 'elsewhere/art/raw/x/x-01.png'), root)).toBeUndefined();
  });
});

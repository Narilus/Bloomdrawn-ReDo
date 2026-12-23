import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { isPng, MIN_IMPORT_SIDE, nextNames, parseCount, planJob, preparePrompt, promptFile, shapeOf, shapeProblem } from './job.ts';
import { composePrompt } from './prompt.ts';

const REPO = join(import.meta.dirname, '..', '..');
const roots: string[] = [];

/** A throwaway repo root with a DESIGN.md, briefs and reference files, cleaned up after each test. */
function tempRoot(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'art-job-'));
  roots.push(root);
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

const DESIGN = [
  '**Prompt stem**',
  '> PROMPT STEM.',
  '',
  '**Battle sprite stem**',
  '> SPRITE STEM.',
  '',
  '**Ornament stem**',
  '> ORNAMENT STEM.',
  '',
  '**Card art stem**',
  '> CARD STEM.',
  '',
].join('\n');

describe('planning a job from its flags', () => {
  it('leaves scenes without a background and keeps a sprite stem’s chosen background', () => {
    expect(planJob({ stem: 'battle', background: 'blue' })).toEqual({
      stem: 'battle',
      label: 'Battle sprite stem',
      shape: 'sprite',
      background: 'blue',
      reference: undefined,
    });
    expect(planJob({ stem: 'scene', background: 'blue' }).background).toBeUndefined();
    expect(planJob({ stem: 'card', background: 'transparent' }).background).toBeUndefined();
    expect(planJob({ stem: 'title', background: 'green' }).shape).toBe('landscape');
    expect(planJob({ stem: 'banner', background: 'transparent' }).shape).toBe('landscape');
  });

  it('forces a transparent background for kits, overlays, flourishes and app icons, whatever --bg says', () => {
    for (const stem of ['ornament', 'overlay', 'flourish', 'appicon']) {
      expect(planJob({ stem, background: 'green' }).background).toBe('transparent');
    }
    expect(planJob({ stem: 'ornament', background: 'transparent' }).shape).toBe('square');
    expect(planJob({ stem: 'flourish', background: 'transparent' }).shape).toBe('landscape');
  });

  it('names every stem and its shape', () => {
    expect(shapeOf('portrait')).toBe('square');
    expect(shapeOf('floor')).toBe('square');
    expect(shapeOf('icon')).toBe('sprite');
    expect(shapeOf('mapicon')).toBe('sprite');
    expect(shapeOf('enemy')).toBe('sprite');
    expect(shapeOf('title')).toBe('landscape');
  });

  it('turns --ref into a style reference, or the ornament set for frames, and --like always into a likeness', () => {
    expect(planJob({ stem: 'battle', background: 'transparent', ref: 'a.png' }).reference).toEqual({ path: 'a.png', kind: 'style' });
    expect(planJob({ stem: 'ornament', background: 'transparent', ref: 'kit.png' }).reference).toEqual({ path: 'kit.png', kind: 'set' });
    expect(planJob({ stem: 'ornament', background: 'transparent', like: 'sprite.png' }).reference).toEqual({ path: 'sprite.png', kind: 'likeness' });
    expect(planJob({ stem: 'portrait', background: 'transparent', like: 'maelia.png' }).reference).toEqual({ path: 'maelia.png', kind: 'likeness' });
  });

  it('refuses a bad --bg, an unknown --stem, and both references at once', () => {
    expect(() => planJob({ stem: 'battle', background: 'white' })).toThrow('--bg must be transparent, blue or green');
    expect(() => planJob({ stem: 'nope', background: 'transparent' })).toThrow('--stem must be battle, enemy, icon, scene, portrait, ornament, card, floor, mapicon, overlay, appicon, title, flourish or banner');
    expect(() => planJob({ stem: 'constructor', background: 'transparent' })).toThrow('--stem must be battle');
    expect(() => planJob({ stem: 'battle', background: 'transparent', ref: 'a.png', like: 'b.png' })).toThrow('--ref and --like are different references; give one');
  });

  it('parses --n as a whole number from 1 to 4', () => {
    expect(parseCount('1')).toBe(1);
    expect(parseCount('4')).toBe(4);
    for (const bad of ['0', '5', '1.5', 'abc', '']) expect(() => parseCount(bad)).toThrow('--n must be 1 to 4');
  });
});

describe('preparing the prompt', () => {
  it('is the same prompt gen would send: stem, brief and background line', () => {
    const root = tempRoot({ 'docs/DESIGN.md': DESIGN, 'art/briefs/hero.txt': 'A tall midwife-priestess.\n' });
    const job = planJob({ stem: 'battle', background: 'transparent' });
    const { prompt, referencePath } = preparePrompt(root, 'hero', job, root);
    expect(prompt).toBe(composePrompt({ stem: 'SPRITE STEM.', brief: 'A tall midwife-priestess.\n', background: 'transparent' }));
    expect(referencePath).toBeUndefined();
  });

  it('appends the shared frame layout or Transcend layout for ornament briefs', () => {
    const root = tempRoot({
      'docs/DESIGN.md': DESIGN,
      'art/briefs/frame-flesh.txt': 'FRAME BRIEF.',
      'art/briefs/frame-layout.txt': 'THREE PIECES.',
      'art/briefs/transcend-flesh.txt': 'CREST BRIEF.',
      'art/briefs/transcend-layout.txt': 'ONE CREST.',
      'art/briefs/other.txt': 'OTHER.',
    });
    const job = planJob({ stem: 'ornament', background: 'transparent' });
    expect(preparePrompt(root, 'frame-flesh', job, root).prompt).toContain('FRAME BRIEF.\n\nTHREE PIECES.');
    expect(preparePrompt(root, 'frame-flesh', job, root).prompt).not.toContain('ONE CREST.');
    expect(preparePrompt(root, 'transcend-flesh', job, root).prompt).toContain('CREST BRIEF.\n\nONE CREST.');
    // The shared layouts belong to the ornament stem alone.
    expect(preparePrompt(root, 'frame-flesh', planJob({ stem: 'card', background: 'transparent' }), root).prompt).not.toContain('THREE PIECES.');
  });

  it('leaves a scene without a background line', () => {
    const root = tempRoot({ 'docs/DESIGN.md': DESIGN, 'art/briefs/scene-a.txt': 'A quiet chamber.' });
    const job = planJob({ stem: 'scene', background: 'transparent' });
    expect(preparePrompt(root, 'scene-a', job, root).prompt).not.toContain('Background:');
  });

  it('refuses banned words and Domain names', () => {
    const root = tempRoot({ 'docs/DESIGN.md': DESIGN, 'art/briefs/bad.txt': 'A cosmic Rapture priestess.' });
    expect(() => preparePrompt(root, 'bad', planJob({ stem: 'battle', background: 'transparent' }), root)).toThrow('Prompt refused:\n- banned word "cosmic"\n- Domain name "Rapture"');
  });

  it('refuses a missing brief and a missing reference image', () => {
    const root = tempRoot({ 'docs/DESIGN.md': DESIGN, 'art/briefs/hero.txt': 'A figure.' });
    expect(() => preparePrompt(root, 'nobody', planJob({ stem: 'battle', background: 'transparent' }), root)).toThrow('No brief at art/briefs/nobody.txt');
    const liked = planJob({ stem: 'portrait', background: 'transparent', like: 'src/assets/battle/hero.png' });
    expect(() => preparePrompt(root, 'hero', liked, root)).toThrow('No reference image at src/assets/battle/hero.png');
    expect(preparePrompt(root, 'hero', liked, tempRoot({ 'src/assets/battle/hero.png': '' })).referencePath).toContain('hero.png');
  });

  it('prepares the current repo briefs for every kind of stem', () => {
    const cases: [name: string, args: Parameters<typeof planJob>[0]][] = [
      ['maelia', { stem: 'battle', background: 'transparent' }],
      ['portrait-maelia', { stem: 'portrait', background: 'transparent', like: 'src/assets/battle/maelia.png' }],
      ['aranea', { stem: 'enemy', background: 'transparent' }],
      ['frame-flesh', { stem: 'ornament', background: 'transparent', ref: 'src/assets/battle/maelia.png' }],
      ['transcend-flesh', { stem: 'ornament', background: 'transparent', ref: 'src/assets/battle/maelia.png' }],
      ['card-strike-flesh', { stem: 'card', background: 'transparent' }],
      ['map-floor-band1', { stem: 'floor', background: 'transparent' }],
      ['map-icon-party', { stem: 'mapicon', background: 'transparent' }],
      ['map-overlay-cracks', { stem: 'overlay', background: 'transparent' }],
      ['item-pollen', { stem: 'icon', background: 'transparent' }],
      ['app-icon-bloom', { stem: 'appicon', background: 'transparent' }],
      ['title-backdrop', { stem: 'title', background: 'transparent' }],
      ['title-flourish', { stem: 'flourish', background: 'transparent' }],
      ['banner-flesh', { stem: 'banner', background: 'transparent' }],
    ];
    for (const [name, args] of cases) {
      const { prompt } = preparePrompt(REPO, name, planJob(args), REPO);
      expect(prompt.length, name).toBeGreaterThan(200);
    }
    // frame-flesh and transcend-flesh carry their shared layout; a plain brief does not.
    expect(preparePrompt(REPO, 'frame-flesh', planJob({ stem: 'ornament', background: 'transparent', ref: 'src/assets/battle/maelia.png' }), REPO).prompt).toContain('Three pieces, laid out apart');
    expect(preparePrompt(REPO, 'transcend-flesh', planJob({ stem: 'ornament', background: 'transparent', ref: 'src/assets/battle/maelia.png' }), REPO).prompt).toContain('A crown of stitched flesh');
  });
});

describe('numbering raw options', () => {
  it('starts at 01 in an empty folder and continues after the highest option', () => {
    expect(nextNames('maelia', [], 2)).toEqual(['maelia-01', 'maelia-02']);
    expect(nextNames('maelia', ['maelia-01.png', 'maelia-02.png', 'maelia-02.prompt.txt'], 3)).toEqual(['maelia-03', 'maelia-04', 'maelia-05']);
    expect(nextNames('maelia', ['maelia-07.png', 'maelia-03.png'], 1)).toEqual(['maelia-08']);
    expect(nextNames('maelia', ['maelia-99.png'], 1)).toEqual(['maelia-100']);
    expect(nextNames('maelia', ['notes.txt', 'maelia.png', 'maelia-01.prompt.txt'], 1)).toEqual(['maelia-01']);
  });
});

describe('the .prompt.txt beside an option', () => {
  it('writes the same header and prompt for a Codex run', () => {
    const text = promptFile('PROMPT.\n', {
      background: 'transparent',
      reference: { path: 'src/assets/battle/maelia.png', kind: 'likeness' },
      source: { kind: 'codex', thread: 'thread-1' },
    });
    expect(text).toBe('Background: transparent\nReference (likeness): src/assets/battle/maelia.png\nCodex thread: thread-1\n\nPROMPT.\n');
  });

  it('names an external import in place of a Codex thread', () => {
    const text = promptFile('PROMPT.\n', { background: undefined, reference: undefined, source: { kind: 'import', file: 'option-a.png' } });
    expect(text).toBe('Background: scene\nExternal import: option-a.png\n\nPROMPT.\n');
    expect(text).not.toContain('Codex thread');
  });
});

describe('imported image checks', () => {
  it('spots a PNG by its signature', () => {
    expect(isPng(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]))).toBe(true);
    expect(isPng(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46]))).toBe(false);
    expect(isPng(new Uint8Array([]))).toBe(false);
  });

  it('accepts images shaped and oriented for their stem, without demanding an exact ratio', () => {
    expect(shapeProblem('sprite', 1024, 1024)).toBeUndefined();
    expect(shapeProblem('sprite', 800, 1200)).toBeUndefined();
    expect(shapeProblem('sprite', 1500, 500)).toBeUndefined();
    expect(shapeProblem('landscape', 1536, 1024)).toBeUndefined();
    expect(shapeProblem('landscape', 1920, 1080)).toBeUndefined();
    expect(shapeProblem('square', 1024, 1024)).toBeUndefined();
    expect(shapeProblem('square', 1000, 1200)).toBeUndefined();
    expect(shapeProblem('square', 1024, 768)).toBeUndefined();
  });

  it('rejects tiny images, upright images on landscape stems, and extreme shapes', () => {
    expect(shapeProblem('sprite', 32, 32)).toContain('too small');
    expect(shapeProblem('sprite', MIN_IMPORT_SIDE, MIN_IMPORT_SIDE)).toBeUndefined();
    expect(shapeProblem('landscape', 1024, 1024)).toContain('wider-than-tall');
    expect(shapeProblem('landscape', 1024, 1536)).toContain('wider-than-tall');
    expect(shapeProblem('square', 1920, 1080)).toContain('between 2:3 and 3:2');
    expect(shapeProblem('square', 900, 1600)).toContain('between 2:3 and 3:2');
    expect(shapeProblem('sprite', 4000, 1000)).toContain('3:1');
    expect(shapeProblem('sprite', 1000, 4000)).toContain('1:3');
  });
});

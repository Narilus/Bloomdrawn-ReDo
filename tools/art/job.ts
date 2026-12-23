// Shared job planning, brief lookup, prompt validation, option numbering and .prompt.txt
// formatting for `gen` (Codex), `prompt` (print only) and `import` (externally generated PNGs).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { composePrompt, promptProblems, stemFrom, type Background } from './prompt.ts';

/** The DESIGN.md stem each `--stem` names. */
export const STEMS = {
  battle: 'Battle sprite stem',
  enemy: 'Enemy sprite stem',
  icon: 'Weapon icon stem',
  scene: 'Prompt stem',
  portrait: 'Prompt stem',
  ornament: 'Ornament stem',
  card: 'Card art stem',
  floor: 'Map floor stem',
  mapicon: 'Map icon stem',
  overlay: 'Map overlay stem',
  appicon: 'App icon stem',
  title: 'Title scene stem',
  flourish: 'Title flourish stem',
  banner: 'Banner scene stem',
} as const;

export type Stem = keyof typeof STEMS;
export type Shape = 'sprite' | 'landscape' | 'square';
export type ReferenceKind = 'style' | 'likeness' | 'set';

export interface Reference {
  path: string;
  kind: ReferenceKind;
}

export interface PromptJob {
  stem: Stem;
  label: string;
  shape: Shape;
  /** Absent for a scene: opaque and wide. */
  background: Background | undefined;
  reference: Reference | undefined;
}

export const BACKGROUNDS: readonly Background[] = ['transparent', 'blue', 'green'];
const LANDSCAPE: readonly Stem[] = ['scene', 'card', 'title', 'flourish', 'banner'];
const SQUARE: readonly Stem[] = ['portrait', 'ornament', 'floor', 'overlay', 'appicon'];
// Ornament is a kit of pieces cut apart by their transparency, an overlay lies over a floor, a
// flourish over the backdrop and an app icon over any desktop, so all four are always transparent.
const ALWAYS_TRANSPARENT: readonly Stem[] = ['ornament', 'overlay', 'flourish', 'appicon'];

export function shapeOf(stem: Stem): Shape {
  return LANDSCAPE.includes(stem) ? 'landscape' : SQUARE.includes(stem) ? 'square' : 'sprite';
}

/** A list of options for an error message: "a, b or c". */
function choices(options: readonly string[]): string {
  return `${options.slice(0, -1).join(', ')} or ${options[options.length - 1]}`;
}

export interface JobArgs {
  stem: string;
  background: string;
  ref?: string | undefined;
  like?: string | undefined;
}

/** Validates `--bg`, `--stem` and `--ref`/`--like`, and works out the stem, shape, kept background and reference. */
export function planJob(args: JobArgs): PromptJob {
  const background = args.background as Background;
  if (!BACKGROUNDS.includes(background)) throw new Error('--bg must be transparent, blue or green');
  const stem = args.stem as Stem;
  if (!Object.hasOwn(STEMS, stem)) throw new Error(`--stem must be ${choices(Object.keys(STEMS))}`);
  if (args.ref && args.like) throw new Error('--ref and --like are different references; give one');
  const shape = shapeOf(stem);
  const kept = shape === 'sprite' ? background : ALWAYS_TRANSPARENT.includes(stem) ? 'transparent' : undefined;
  // With the ornament stem, an attached image is the frame kit a new piece joins.
  const reference: Reference | undefined = args.like
    ? { path: args.like, kind: 'likeness' }
    : args.ref
      ? { path: args.ref, kind: stem === 'ornament' ? 'set' : 'style' }
      : undefined;
  return { stem, label: STEMS[stem], shape, background: kept, reference };
}

/** `--n`: how many options. */
export function parseCount(raw: string): number {
  const count = Number(raw);
  if (!Number.isInteger(count) || count < 1 || count > 4) throw new Error('--n must be 1 to 4');
  return count;
}

export interface PreparedPrompt {
  prompt: string;
  /** Absolute path of the attached reference image, if any. */
  referencePath: string | undefined;
}

/**
 * Builds and checks one brief's prompt for `gen`, `prompt` and `import` alike: the DESIGN.md stem,
 * the brief (with its shared frame or Transcend layout), the background and reference notes, the
 * prompt rules, and the reference image on disk.
 */
export function preparePrompt(root: string, name: string, job: PromptJob, cwd: string): PreparedPrompt {
  const stem = stemFrom(readFileSync(join(root, 'docs/DESIGN.md'), 'utf8'), job.label);
  // A frame kit's brief gives its materials and the layout of its three pieces is shared; so is the
  // shape of a Transcend crest (`transcend-<frame>`), the one piece added to a picked frame.
  const shared = job.label !== 'Ornament stem' ? undefined : name.startsWith('frame-') ? 'frame-layout' : name.startsWith('transcend-') ? 'transcend-layout' : undefined;
  const layout = shared ? `\n\n${readFileSync(join(root, 'art/briefs', `${shared}.txt`), 'utf8')}` : '';
  const briefPath = join(root, 'art/briefs', `${name}.txt`);
  if (!existsSync(briefPath)) throw new Error(`No brief at art/briefs/${name}.txt`);
  const brief = readFileSync(briefPath, 'utf8') + layout;
  const prompt = composePrompt({ stem, brief, background: job.background, reference: job.reference?.kind });
  const problems = promptProblems(prompt, job.background);
  if (problems.length > 0) throw new Error(`Prompt refused:\n- ${problems.join('\n- ')}`);
  const referencePath = job.reference ? join(cwd, job.reference.path) : undefined;
  if (referencePath && !existsSync(referencePath)) throw new Error(`No reference image at ${job.reference?.path}`);
  return { prompt, referencePath };
}

/** The next free option names (`<name>-NN`) for a raw folder, after the highest sequence number it already has. */
export function nextNames(name: string, existing: readonly string[], count: number): string[] {
  const taken = existing.map((f) => Number(/-(\d+)\.png$/.exec(f)?.[1] ?? 0));
  const first = Math.max(0, ...taken) + 1;
  return Array.from({ length: count }, (_, i) => `${name}-${String(first + i).padStart(2, '0')}`);
}

export interface PromptFileMeta {
  background: Background | undefined;
  reference: Reference | undefined;
  /** Where the image came from: a Codex thread, or an external import named by its file. */
  source: { kind: 'codex'; thread: string } | { kind: 'import'; file: string };
}

/** The `.prompt.txt` beside a raw option: its settings, its source, a blank line, then the exact prompt. */
export function promptFile(prompt: string, meta: PromptFileMeta): string {
  const lines = [`Background: ${meta.background ?? 'scene'}`];
  if (meta.reference) lines.push(`Reference (${meta.reference.kind}): ${meta.reference.path}`);
  lines.push(meta.source.kind === 'codex' ? `Codex thread: ${meta.source.thread}` : `External import: ${meta.source.file}`);
  return `${lines.join('\n')}\n\n${prompt}`;
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] as const;

/** True if `bytes` starts with the PNG signature. */
export function isPng(bytes: Uint8Array): boolean {
  return bytes.length >= PNG_SIGNATURE.length && PNG_SIGNATURE.every((byte, i) => bytes[i] === byte);
}

/** An imported image smaller than this on either side is too small to be a real option. */
export const MIN_IMPORT_SIDE = 64;

/** Why an imported image's shape or orientation does not suit its stem, or undefined if it is fine. */
export function shapeProblem(shape: Shape, width: number, height: number): string | undefined {
  const size = `${width}×${height}`;
  if (width < MIN_IMPORT_SIDE || height < MIN_IMPORT_SIDE) return `${size} is too small (at least ${MIN_IMPORT_SIDE}px each side)`;
  if (shape === 'landscape' && width <= height) return `a landscape stem needs a wider-than-tall image, got ${size}`;
  if (shape === 'square' && (width * 3 < height * 2 || height * 3 < width * 2)) return `a square stem needs an image between 2:3 and 3:2, got ${size}`;
  if (shape === 'sprite' && (width > height * 3 || height > width * 3)) return `a sprite stem needs an image no wider than 3:1 or taller than 1:3, got ${size}`;
  return undefined;
}

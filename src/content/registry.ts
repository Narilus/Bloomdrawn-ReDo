import type { Registry } from '../engine/index.ts';
import { buildRegistry } from './validate.ts';

export { buildRegistry, validateContent } from './validate.ts';

/** A dev server started with `VITE_UPCOMING=1` adds the kits staged in `upcoming/` (no art yet), so they can be played. */
const UPCOMING = import.meta.env.DEV && import.meta.env['VITE_UPCOMING'] === '1';

/** The game's content registry, built from every content file (the folders in CONTENT_FOLDERS). */
export const registry: Registry = buildRegistry({
  ...import.meta.glob(
    ['./characters/**/*.ts', './symptoms/**/*.ts', './enemies/**/*.ts', './statuses/**/*.ts', './relics/**/*.ts', './domains/**/*.ts', './encounters/**/*.ts', './motifs/**/*.ts', './events/**/*.ts', './weapons/**/*.ts', '!**/*.test.ts'],
    { eager: true },
  ),
  ...(UPCOMING ? import.meta.glob(['./upcoming/**/*.ts', '!**/*.test.ts'], { eager: true }) : {}),
});

import type { Registry } from '../../engine/index.ts';
import { buildRegistry } from '../validate.ts';

// Kits wait in `src/content/upcoming/` until they have art; then they move into `characters/` and
// join the game (the Flesh battery, 17 Dec; the quartet kits, 20 Dec; Sabina, docs/notes/sabina-kit.md). Until then they are tested,
// validated and measured with this registry: the game's content plus theirs.
export const upcomingRegistry: Registry = buildRegistry(
  import.meta.glob(
    ['../characters/**/*.ts', '../symptoms/**/*.ts', '../enemies/**/*.ts', '../statuses/**/*.ts', '../relics/**/*.ts', '../domains/**/*.ts', '../encounters/**/*.ts', '../motifs/**/*.ts', '../events/**/*.ts', '../weapons/**/*.ts', '../upcoming/**/*.ts', '!**/*.test.ts'],
    { eager: true },
  ),
);

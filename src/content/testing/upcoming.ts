import type { Registry } from '../../engine/index.ts';
import { buildRegistry } from '../validate.ts';

// The survival kits (owner, 9 Dec; docs/notes/survival-kits.md) wait in `src/content/upcoming/` until
// they have art and signature weapons; then they move into `characters/` and join the game. Until
// then they are tested, validated and measured with this registry: the game's content plus theirs.
export const upcomingRegistry: Registry = buildRegistry(
  import.meta.glob(
    ['../characters/**/*.ts', '../symptoms/**/*.ts', '../enemies/**/*.ts', '../statuses/**/*.ts', '../relics/**/*.ts', '../domains/**/*.ts', '../encounters/**/*.ts', '../motifs/**/*.ts', '../events/**/*.ts', '../weapons/**/*.ts', '../upcoming/**/*.ts', '!**/*.test.ts'],
    { eager: true },
  ),
);

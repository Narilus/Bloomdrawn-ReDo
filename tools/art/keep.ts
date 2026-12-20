import { spawnSync } from 'node:child_process';
import { relative, resolve, sep } from 'node:path';

// Raw options (art/raw/**/*.png) are ignored by git: only the owner's picks are kept, with every
// option's prompt (owner, 20 Dec). A pick is force-added, past the ignore rule, so the next commit
// carries it; unpicked options stay on this machine.

/** The repo-relative path of a raw option to keep, or undefined if the picked file isn't one. */
export function keptRaw(file: string, root: string): string | undefined {
  const path = relative(root, resolve(file)).split(sep).join('/');
  return path.startsWith('art/raw/') && path.endsWith('.png') ? path : undefined;
}

/** Stages a picked raw option, the one file, so it is committed with the pick. */
export function keepPick(file: string, root: string): void {
  const path = keptRaw(file, root);
  if (!path) return;
  const staged = spawnSync('git', ['add', '-f', '--', path], { cwd: root, encoding: 'utf8' });
  if (staged.status === 0) console.log(`Staged the picked raw ${path} (raw options are otherwise not committed).`);
  else console.warn(`Couldn't stage the picked raw ${path}; commit it with git add -f. ${staged.stderr ?? ''}`.trim());
}

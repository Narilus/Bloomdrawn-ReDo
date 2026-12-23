// Finds the Codex CLI executable: CODEX_BIN, then `codex` on PATH, then the Windows app's default install.
import { accessSync, constants, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { posix, win32 } from 'node:path';

/** Where the Codex desktop app installs its CLI on Windows; it is not always on PATH there. */
export function defaultCodexPath(env: NodeJS.ProcessEnv, platform: NodeJS.Platform, home = homedir()): string | undefined {
  if (platform !== 'win32') return undefined;
  const local = env.LOCALAPPDATA || win32.join(home, 'AppData', 'Local');
  return win32.join(local, 'Programs', 'OpenAI', 'Codex', 'bin', 'codex.exe');
}

/** `name`'s executable on PATH, or undefined. Windows runs only `.exe` files without a shell. */
export function findOnPath(name: string, env: NodeJS.ProcessEnv, platform: NodeJS.Platform, exists: (path: string) => boolean): string | undefined {
  const path = platform === 'win32' ? win32 : posix;
  const file = platform === 'win32' ? `${name}.exe` : name;
  const separator = platform === 'win32' ? ';' : ':';
  const dirs = (env.PATH ?? env.Path ?? '')
    .split(separator)
    .map((dir) => dir.trim().replace(/^"(.*)"$/, '$1'))
    .filter((dir) => dir.length > 0);
  for (const dir of dirs) {
    const candidate = path.join(dir, file);
    if (exists(candidate)) return candidate;
  }
  return undefined;
}

export interface CodexResolverOptions {
  env?: NodeJS.ProcessEnv;
  platform?: NodeJS.Platform;
  home?: string;
  /** Defaults to an executable check on the real filesystem; tests pass their own. */
  exists?: (path: string) => boolean;
}

function executable(path: string, platform: NodeJS.Platform): boolean {
  try {
    if (!existsSync(path)) return false;
    if (platform !== 'win32') accessSync(path, constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

/**
 * The full path of the Codex CLI to spawn. Tries CODEX_BIN, then `codex` on PATH, then Windows's
 * default install path; fails with the misses and how to fix them when none is found.
 */
export function resolveCodexBinary(options: CodexResolverOptions = {}): string {
  const env = options.env ?? process.env;
  const platform = options.platform ?? process.platform;
  const home = options.home ?? homedir();
  const exists = options.exists ?? ((path: string) => executable(path, platform));
  const misses: string[] = [];

  const configured = env.CODEX_BIN?.trim();
  if (configured) {
    if (exists(configured)) return configured;
    misses.push(`CODEX_BIN (${configured}): no executable there`);
  } else misses.push('CODEX_BIN: not set');

  const fileName = platform === 'win32' ? 'codex.exe' : 'codex';
  const onPath = findOnPath('codex', env, platform, exists);
  if (onPath) return onPath;
  misses.push(`${fileName} on PATH: not found`);

  const installed = defaultCodexPath(env, platform, home);
  if (installed) {
    if (exists(installed)) return installed;
    misses.push(`${installed}: not found`);
  }

  throw new Error(
    [
      'Cannot find the Codex CLI.',
      ...misses.map((line) => `- ${line}`),
      installed
        ? `Set CODEX_BIN to the full path of a codex executable, put \`${fileName}\` on PATH, or install the Codex app (${installed}).`
        : `Set CODEX_BIN to the full path of a codex executable or put \`${fileName}\` on PATH.`,
      '`npm run art -- prompt <name>` and `npm run art -- import <name> <png...>` work without Codex.',
    ].join('\n'),
  );
}

import { describe, expect, it } from 'vitest';
import { defaultCodexPath, findOnPath, resolveCodexBinary } from './codex.ts';

const onDisk = (...paths: string[]) => (path: string) => paths.includes(path);

describe('finding the Codex CLI', () => {
  it('uses CODEX_BIN when it names an executable', () => {
    const bin = String.raw`C:\Tools\codex.exe`;
    expect(resolveCodexBinary({ env: { CODEX_BIN: bin, PATH: '' }, platform: 'win32', exists: onDisk(bin) })).toBe(bin);
  });

  it('trims CODEX_BIN and ignores an empty one', () => {
    expect(resolveCodexBinary({ env: { CODEX_BIN: '  /opt/codex/bin/codex  ', PATH: '' }, platform: 'linux', exists: onDisk('/opt/codex/bin/codex') })).toBe('/opt/codex/bin/codex');
    expect(resolveCodexBinary({ env: { CODEX_BIN: '   ', PATH: '/usr/bin' }, platform: 'linux', exists: onDisk('/usr/bin/codex') })).toBe('/usr/bin/codex');
  });

  it('falls through a stale CODEX_BIN to codex on PATH', () => {
    const resolved = resolveCodexBinary({ env: { CODEX_BIN: '/gone/codex', PATH: '/usr/bin:/usr/local/bin' }, platform: 'linux', exists: onDisk('/usr/local/bin/codex') });
    expect(resolved).toBe('/usr/local/bin/codex');
  });

  it('finds codex on PATH on Linux and macOS', () => {
    expect(findOnPath('codex', { PATH: '/usr/bin:/opt/codex/bin' }, 'linux', onDisk('/opt/codex/bin/codex'))).toBe('/opt/codex/bin/codex');
    expect(findOnPath('codex', { PATH: '/usr/bin:/opt/homebrew/bin' }, 'darwin', onDisk('/opt/homebrew/bin/codex'))).toBe('/opt/homebrew/bin/codex');
    expect(findOnPath('codex', { PATH: '/usr/bin' }, 'linux', onDisk('/usr/bin/codex-other'))).toBeUndefined();
  });

  it('finds codex.exe on Windows PATH, including quoted folders and Path', () => {
    const bin = String.raw`C:\Tools\bin\codex.exe`;
    const quoted = String.raw`"C:\Program Files\Codex";C:\Tools\bin`;
    expect(findOnPath('codex', { PATH: quoted }, 'win32', onDisk(bin))).toBe(bin);
    expect(findOnPath('codex', { Path: String.raw`C:\Tools\bin` }, 'win32', onDisk(bin))).toBe(bin);
    expect(findOnPath('codex', { PATH: String.raw`C:\Tools\bin` }, 'win32', onDisk(String.raw`C:\Tools\bin\codex`))).toBeUndefined();
  });

  it('falls back to the Windows default install path when Codex is not on PATH', () => {
    const env = { LOCALAPPDATA: String.raw`C:\Users\me\AppData\Local`, PATH: String.raw`C:\Windows\System32` };
    const expected = String.raw`C:\Users\me\AppData\Local\Programs\OpenAI\Codex\bin\codex.exe`;
    expect(defaultCodexPath(env, 'win32')).toBe(expected);
    expect(resolveCodexBinary({ env, platform: 'win32', exists: onDisk(expected) })).toBe(expected);
  });

  it('uses the home folder for the Windows default path when LOCALAPPDATA is unset', () => {
    const expected = String.raw`D:\Users\me\AppData\Local\Programs\OpenAI\Codex\bin\codex.exe`;
    expect(defaultCodexPath({}, 'win32', String.raw`D:\Users\me`)).toBe(expected);
    expect(resolveCodexBinary({ env: { PATH: '' }, platform: 'win32', home: String.raw`D:\Users\me`, exists: onDisk(expected) })).toBe(expected);
  });

  it('never looks at the Windows default path on Linux or macOS', () => {
    expect(defaultCodexPath({ LOCALAPPDATA: '/whatever' }, 'linux')).toBeUndefined();
    expect(() => resolveCodexBinary({ env: { PATH: '' }, platform: 'linux', exists: () => true })).toThrow(/Cannot find the Codex CLI/);
  });

  it('fails with every option it tried and how to fix it', () => {
    const windowsPath = String.raw`C:\Users\me\AppData\Local\Programs\OpenAI\Codex\bin\codex.exe`;
    let message = '';
    try {
      resolveCodexBinary({ env: { PATH: '' }, platform: 'win32', home: String.raw`C:\Users\me`, exists: () => false });
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toContain('Cannot find the Codex CLI.');
    expect(message).toContain('CODEX_BIN: not set');
    expect(message).toContain('codex.exe on PATH: not found');
    expect(message).toContain(`${windowsPath}: not found`);
    expect(message).toContain(`Set CODEX_BIN to the full path of a codex executable, put \`codex.exe\` on PATH, or install the Codex app (${windowsPath}).`);
    expect(message).toContain('npm run art -- prompt <name>');

    let unixMessage = '';
    try {
      resolveCodexBinary({ env: { PATH: '/usr/bin' }, platform: 'linux', exists: () => false });
    } catch (error) {
      unixMessage = (error as Error).message;
    }
    expect(unixMessage).toContain('CODEX_BIN: not set');
    expect(unixMessage).toContain('codex on PATH: not found');
    expect(unixMessage).not.toContain('Programs\\OpenAI');
  });

  it('names a stale CODEX_BIN among the misses', () => {
    expect(() => resolveCodexBinary({ env: { CODEX_BIN: '/gone/codex', PATH: '' }, platform: 'linux', exists: () => false })).toThrow(/CODEX_BIN \(\/gone\/codex\): no executable there/);
  });
});

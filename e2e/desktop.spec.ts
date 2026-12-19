import { _electron as electron, expect, test, type ElectronApplication } from '@playwright/test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

// The desktop build (`npm run e2e:desktop`, after `npm run desktop:build`): the game boots to its
// main menu from the app's fixed origin, and a run saved in one launch is there to continue in
// the next. Kept out of `npm run e2e`, which runs the game in a browser. With BLOOMDRAWN_APP set
// to a packaged app's executable (release/linux-unpacked/bloomdrawn), it tests that instead.

const packaged = process.env['BLOOMDRAWN_APP'];
const apps: ElectronApplication[] = [];
async function launch(userData: string) {
  const app = await electron.launch({
    ...(packaged ? { executablePath: path.resolve(packaged), args: [] } : { args: [path.resolve('desktop')] }),
    env: { ...process.env, BLOOMDRAWN_USER_DATA: userData },
  });
  apps.push(app);
  return app;
}

test('boots to the main menu, and a run saved in one launch continues in the next', async () => {
  test.setTimeout(90_000);
  const userData = mkdtempSync(path.join(tmpdir(), 'bloomdrawn-desktop-'));
  try {
    const first = await launch(userData);
    const page = await first.firstWindow();
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await expect(page.getByRole('button', { name: 'Expedition' })).toBeVisible();
    expect(page.url()).toMatch(/^app:\/\/bloomdrawn\//);
    await page.getByRole('button', { name: 'Expedition' }).click();
    await page.getByRole('button', { name: 'Start expedition' }).click();
    await expect(page.locator('[data-tile]').first()).toBeVisible();
    expect(errors).toEqual([]);
    await first.close();

    const second = await launch(userData);
    const again = await second.firstWindow();
    // With a run saved, the menu opens on Continue.
    await expect(again.getByRole('button', { name: 'Continue' })).toBeVisible();
    await second.close();
  } finally {
    // A failed run leaves an app open; it would write its profile back after the folder went.
    for (const app of apps) await app.close().catch(() => {});
    rmSync(userData, { recursive: true, force: true });
  }
});

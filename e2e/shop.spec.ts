import { expect, test } from '@playwright/test';
import { importSave, saveFile } from './menu.ts';

// The Profile Shop (M6.9; owner, 31 Oct): character dupes for 100 Pollen, the starters' included,
// and (owner, 24 Dec) Memories and Domain ascension materials for Ducats, each purchase confirmed first.

test('the shop sells a dupe for 100 Pollen after a confirm, and refuses past what the Pollen buys (M6.9)', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  const data = { pulls: 0, runs: 1, owned: ['virelle'], items: { pollen: 150 } };
  const backup = JSON.stringify({ format: 'bloomdrawn-backup', saves: { profile: { format: 'bloomdrawn-save', kind: 'profile', schemaVersion: 12, contentVersion: 1, data } } });
  await page.goto('/');
  await importSave(page, saveFile(backup));
  await page.getByRole('button', { name: 'Shop' }).click();
  // The four starters, with Potential levels of their own, and Virelle.
  await expect(page.locator('.shop-tile')).toHaveCount(5);
  await expect(page.getByRole('button', { name: 'Agathe, P0' })).toBeVisible();
  const purse = page.locator('.currency-pollen strong');
  await expect(page.locator('.currency-pollen')).toHaveAttribute('data-tip', 'Pollen');
  await expect(purse).toHaveText('150');

  await page.getByRole('button', { name: 'Virelle, P0' }).click();
  const detail = page.getByRole('complementary', { name: 'Character dupe' });
  await expect(detail.locator('h3')).toHaveText('Virelle');
  await expect(detail).toContainText('P1 for 100 Pollen');
  await page.screenshot({ path: 'test-results/screenshots/shop.png' });
  await detail.getByRole('button', { name: 'Buy' }).click();
  const confirm = page.getByRole('alertdialog', { name: 'Confirm purchase' });
  await expect(confirm).toContainText("Buy Virelle's P1 for 100 Pollen?");
  await confirm.getByRole('button', { name: 'Cancel' }).click();
  await expect(purse).toHaveText('150');
  await detail.getByRole('button', { name: 'Buy' }).first().click();
  await confirm.getByRole('button', { name: 'Buy' }).click();
  await expect(detail.getByRole('status')).toHaveText('Virelle is now P1.');
  await expect(purse).toHaveText('50');
  await expect(page.getByRole('button', { name: 'Virelle, P1' })).toBeVisible();
  // 50 Pollen left buys nothing.
  await expect(detail.getByRole('button', { name: 'Buy' })).toBeDisabled();

  // Kept: the roster shows her at P1.
  await page.getByRole('button', { name: 'Back' }).click();
  await page.getByRole('button', { name: 'Roster' }).click();
  await expect(page.getByRole('button', { name: 'Virelle' })).toContainText('P1');
  expect(errors).toEqual([]);
});

test('the EXP and Materials tabs sell Memories and ascension materials for Ducats after a confirm (owner, 24 Dec)', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  const data = { pulls: 0, runs: 1, owned: ['virelle'], items: { money: 900 } };
  const backup = JSON.stringify({ format: 'bloomdrawn-backup', saves: { profile: { format: 'bloomdrawn-save', kind: 'profile', schemaVersion: 16, contentVersion: 1, data } } });
  await page.goto('/');
  await importSave(page, saveFile(backup));
  await page.getByRole('button', { name: 'Shop' }).click();
  // The dupe tab stays the default.
  await expect(page.getByRole('tab', { name: 'Character dupes' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('.shop-tile')).toHaveCount(5);
  const ducats = page.locator('.currency-ducat strong');
  await expect(ducats).toHaveText('900');

  // EXP: the three Memories, Clear Memory at 200 Ducats.
  await page.getByRole('tab', { name: 'EXP' }).click();
  await expect(page.getByRole('button', { name: 'Faint Memory: 0' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Clear Memory: 0' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Vivid Memory: 0' })).toBeVisible();
  const detail = page.getByRole('complementary', { name: 'Ware' });
  await expect(detail.locator('h3')).toHaveText('Faint Memory');
  await expect(detail).toContainText('40 Ducats');
  await page.getByRole('button', { name: 'Clear Memory: 0' }).click();
  await expect(detail.locator('h3')).toHaveText('Clear Memory');
  await expect(detail.locator('.inventory-held')).toHaveText('Held: 0');
  await expect(detail).toContainText('500 EXP toward a character');
  await expect(detail).toContainText('200 Ducats');
  await detail.getByRole('button', { name: 'Buy' }).click();
  const confirm = page.getByRole('alertdialog', { name: 'Confirm purchase' });
  await expect(confirm).toContainText('Buy Clear Memory for 200 Ducats?');
  await confirm.getByRole('button', { name: 'Buy' }).click();
  await expect(detail.getByRole('status')).toHaveText('Bought Clear Memory. Held: 1.');
  await expect(detail.locator('.inventory-held')).toHaveText('Held: 1');
  await expect(ducats).toHaveText('700');
  await expect(page.getByRole('button', { name: 'Clear Memory: 1' })).toBeVisible();

  // Materials: the four Domains' materials, Flesh Sac at 500 Ducats.
  await page.getByRole('tab', { name: 'Materials' }).click();
  await expect(page.getByRole('button', { name: 'Flesh Sac: 0' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Rapture Tendril: 0' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Spirit Shard: 0' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Unbound Badge: 0' })).toBeVisible();
  await expect(detail.locator('h3')).toHaveText('Flesh Sac');
  await expect(detail).toContainText('500 Ducats');
  await detail.getByRole('button', { name: 'Buy' }).click();
  await expect(confirm).toContainText('Buy Flesh Sac for 500 Ducats?');
  await confirm.getByRole('button', { name: 'Buy' }).click();
  await expect(detail.getByRole('status')).toHaveText('Bought Flesh Sac. Held: 1.');
  await expect(detail.locator('.inventory-held')).toHaveText('Held: 1');
  await expect(ducats).toHaveText('200');
  await expect(page.getByRole('button', { name: 'Flesh Sac: 1' })).toBeVisible();

  // 200 Ducats left cannot buy a Vivid Memory; the game says why and Buy is disabled.
  await page.getByRole('tab', { name: 'EXP' }).click();
  await page.getByRole('button', { name: 'Vivid Memory: 0' }).click();
  await expect(detail.getByRole('status')).toHaveText('It costs 800 Ducats; you have 200.');
  await expect(detail.getByRole('button', { name: 'Buy' })).toBeDisabled();
  await page.screenshot({ path: 'test-results/screenshots/shop-wares.png' });
  expect(errors).toEqual([]);
});

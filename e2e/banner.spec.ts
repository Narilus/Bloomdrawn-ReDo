import { expect, test, type Page } from '@playwright/test';
import { blooms, importSave, openBanner, saveFile } from './menu.ts';

// The banner (M5.3; owner, 28 and 29 Oct): the Focus is chosen with Switch, Pull 1 and Pull 10
// spend Purified Blooms and show their results, and History holds every pull, with pity, losses
// and Blooms before and after, under the 50/50 status. Rules hold the odds. A Focus at P5 is warned of.

const backup = (data: object) =>
  JSON.stringify({ format: 'bloomdrawn-backup', saves: { profile: { format: 'bloomdrawn-save', kind: 'profile', schemaVersion: 6, contentVersion: 1, data } } });
// A profile with 11 Blooms: one single pull and one ten-pull.
const profile = backup({ pulls: 11, runs: 0, owned: [] });

const load = (page: Page, text: string) => importSave(page, saveFile(text));
const dialog = (page: Page, name: string) => page.getByRole('dialog', { name });
const close = (page: Page, name: string) => dialog(page, name).getByRole('button', { name: 'Close' }).click();

test('chooses a Focus, pulls once and ten times, and sees the results and the history', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto('/');
  await load(page, profile);
  await expect(blooms(page)).toHaveText('11');

  await openBanner(page);
  // No Focus yet: no pulling.
  await expect(page.locator('.banner-no-focus')).toContainText('Choose a Focus');
  await expect(page.getByRole('button', { name: /Pull 1\b/ })).toBeDisabled();
  await expect(page.locator('.currency-bloom strong')).toHaveText('11');
  await expect(page.locator('.currency-bloom')).toHaveAttribute('data-tip', 'Purified Blooms');
  await expect(page.locator('.banner-pity')).toContainText('SSR guaranteed within 30 pulls');

  await page.getByRole('button', { name: 'Switch' }).click();
  // The banner four, the survival kits (13 Dec), the Flesh battery (19 Dec) and the quartet kits (20 Dec).
  await expect(dialog(page, 'Choose a Focus').locator('.roster-tile')).toHaveCount(14);
  await page.screenshot({ path: 'test-results/screenshots/banner-switch.png' });
  await page.getByRole('button', { name: 'Kibane', exact: true }).click();
  await expect(dialog(page, 'Choose a Focus')).toHaveCount(0);
  await expect(page.locator('.banner-focus-info h3')).toHaveText('Kibane');
  await page.screenshot({ path: 'test-results/screenshots/banner.png' });

  await page.getByRole('button', { name: 'Rules' }).click();
  await expect(dialog(page, 'Rules').locator('.banner-odds')).toContainText('3%');
  await page.screenshot({ path: 'test-results/screenshots/banner-rules.png' });
  await close(page, 'Rules');

  await page.getByRole('button', { name: 'History' }).click();
  await expect(dialog(page, 'History').locator('.banner-focus')).toContainText('50/50s lost in a row: 0 of 2');
  await expect(dialog(page, 'History').locator('.banner-empty')).toHaveText('No pulls yet.');
  await close(page, 'History');

  await page.getByRole('button', { name: /Pull 1\b/ }).click();
  await expect(dialog(page, 'Results').locator('.banner-result')).toHaveCount(1);
  await close(page, 'Results');
  await expect(page.locator('.currency-bloom strong')).toHaveText('10');

  await page.getByRole('button', { name: /Pull 10\b/ }).click();
  await expect(dialog(page, 'Results').locator('.banner-result')).toHaveCount(10);
  await page.screenshot({ path: 'test-results/screenshots/banner-results.png' });
  await close(page, 'Results');
  await expect(page.locator('.currency-bloom strong')).toHaveText('0');
  await expect(page.getByRole('button', { name: /Pull 1\b/ })).toBeDisabled();
  await expect(page.getByRole('button', { name: /Pull 10\b/ })).toBeDisabled();

  await page.getByRole('button', { name: 'History' }).click();
  const rows = dialog(page, 'History').locator('.banner-history tbody tr');
  await expect(rows).toHaveCount(11);
  // The newest pull is first.
  await expect(rows.first()).toContainText('1 → 0');
  await expect(rows.last()).toContainText('11 → 10');
  await page.screenshot({ path: 'test-results/screenshots/banner-history.png' });

  // The pulls and the Focus are kept.
  await page.reload();
  await expect(blooms(page)).toHaveText('0');
  await openBanner(page);
  await expect(page.locator('.banner-focus-info h3')).toHaveText('Kibane');
  await page.getByRole('button', { name: 'History' }).click();
  await expect(rows).toHaveCount(11);
  expect(errors).toEqual([]);
});

test('a Focus at P5 is warned of, and two losses show the guarantee, kept through a Switch', async ({ page }) => {
  await page.goto('/');
  const data = { pulls: 3, runs: 0, owned: ['kibane'], dupes: { kibane: 5 }, focus: 'kibane', gacha: { stream: 1, pity: { character: 4 }, losses: { character: 2 }, history: [] } };
  await load(page, backup(data));
  await openBanner(page);
  await expect(page.locator('.banner-warning')).toHaveText('Kibane is at P5: any further copy becomes 40 Pollen.');
  await expect(page.locator('.banner-pity')).toContainText('SSR guaranteed within 26 pulls');
  await page.screenshot({ path: 'test-results/screenshots/banner-c5.png' });
  await page.getByRole('button', { name: 'History' }).click();
  await expect(dialog(page, 'History').locator('.banner-focus')).toHaveText('Your next SSR is guaranteed to be Kibane.');
  await close(page, 'History');
  // Another Focus drops the warning and keeps the guarantee.
  await page.getByRole('button', { name: 'Switch' }).click();
  await page.getByRole('button', { name: 'Hester', exact: true }).click();
  await expect(page.locator('.banner-warning')).toHaveCount(0);
  await page.getByRole('button', { name: 'History' }).click();
  await expect(dialog(page, 'History').locator('.banner-focus')).toHaveText('Your next SSR is guaranteed to be Hester.');
});

test('the Focus menu narrows by Domain, and a character is inspected before she becomes the Focus', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto('/');
  await load(page, profile);
  await openBanner(page);
  await page.getByRole('button', { name: 'Switch' }).click();
  const menu = dialog(page, 'Choose a Focus');
  const domains = menu.getByRole('group', { name: 'Domain' });
  await domains.getByRole('button', { name: 'Spirit' }).click();
  // The pool's Spirit four (Aranea joined 22 Dec): the starters never enter it.
  await expect(menu.locator('.roster-tile')).toHaveCount(4);
  await expect(menu.getByRole('button', { name: 'Kibane', exact: true })).toBeVisible();
  await expect(menu.getByRole('button', { name: 'Virelle', exact: true })).toHaveCount(0);
  await page.screenshot({ path: 'test-results/screenshots/banner-switch-spirit.png' });

  // Inspect opens her page with nothing to spend, at level 1 while not owned.
  await menu.getByRole('button', { name: 'Inspect Lian' }).click();
  const lian = page.locator('.character-page');
  await expect(lian.locator('.character-header h2')).toContainText('Lian');
  await expect(lian.locator('.character-domain')).toContainText('Not owned');
  await expect(lian.locator('.character-growth')).toHaveCount(0);
  await lian.getByRole('tab', { name: 'Kit' }).click();
  await expect(lian.locator('.character-cards .card').first()).toBeVisible();
  await page.screenshot({ path: 'test-results/screenshots/banner-inspect-kit.png' });
  // Her Kit is the same as the Roster's: selecting a card opens its formula, and Close dismisses it.
  await lian.locator('.character-card').first().click();
  const detail = page.getByRole('dialog', { name: / formula$/ });
  await expect(detail).toBeVisible();
  await expect(detail.locator('.card')).toBeVisible();
  await detail.getByRole('button', { name: 'Close' }).click();
  await expect(detail).toHaveCount(0);
  await lian.getByRole('tab', { name: 'Potential' }).click();
  await expect(lian.getByRole('list', { name: 'Potential' }).locator('li')).toHaveCount(5);
  // The arrows step through the narrowed pool only, round from its last to its first, and Back returns to the menu as it was.
  await lian.getByRole('button', { name: 'Next character' }).click();
  await expect(lian.locator('.character-header h2')).toContainText('Aranea');
  await lian.getByRole('button', { name: 'Next character' }).click();
  await expect(lian.locator('.character-header h2')).toContainText('Kibane');
  await lian.getByRole('button', { name: 'Back' }).click();
  await expect(menu.locator('.roster-tile')).toHaveCount(4);

  // A right-click inspects too, and Make Focus chooses her.
  await menu.getByRole('button', { name: 'Yue', exact: true }).click({ button: 'right' });
  await page.getByRole('button', { name: 'Make Focus' }).click();
  await expect(menu).toHaveCount(0);
  await expect(page.locator('.banner-focus-info h3')).toHaveText('Yue');
  await page.getByRole('button', { name: 'Switch' }).click();
  await menu.getByRole('button', { name: 'Inspect Yue' }).click();
  await expect(page.getByRole('button', { name: 'Your Focus' })).toBeDisabled();
  expect(errors).toEqual([]);
});

test('on the weapon banner, Inspect shows the signature weapon first, then its wielder\'s kit', async ({ page }) => {
  await page.goto('/');
  await load(page, profile);
  await page.getByRole('button', { name: 'Banners' }).click();
  await page.getByRole('button', { name: 'Weapon banner' }).click();
  await page.getByRole('button', { name: 'Switch' }).click();
  const menu = dialog(page, 'Choose a Focus');
  await menu.getByRole('group', { name: 'Domain' }).getByRole('button', { name: 'Spirit' }).click();
  // Every Spirit signature, the starter's included.
  await expect(menu.locator('.weapon-tile')).toHaveCount(5);
  await menu.getByRole('button', { name: "Inspect Lian's Foundation Stele and Lian" }).click();
  await expect(page.getByRole('tab', { name: 'Weapon' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('.character-panel .weapon-card h3')).toContainText("Lian's Foundation Stele");
  await page.screenshot({ path: 'test-results/screenshots/weapon-banner-inspect.png' });
  await page.getByRole('button', { name: 'Make Focus' }).click();
  await expect(page.locator('.banner-focus-info .weapon-card h3')).toContainText("Lian's Foundation Stele");
});

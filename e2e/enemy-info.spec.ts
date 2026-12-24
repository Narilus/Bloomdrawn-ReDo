import { expect, test } from '@playwright/test';

// The enemy inspection window (owner, 24 Dec): clicking an enemy's plate or its body opens a
// window with its description and moveset, with live numbers; a Boss lists each HP bar, its
// later phases under their names with the Rouse. Escape, Close and a click outside dismiss it,
// and the fight waits while it is open.
const PAIR = '/?enemies=enemy.bloom-rib-hound,enemy.censer-acolyte&party=maelia,agathe,anthe,leonora';
const BOSS = '/?enemies=enemy.hollow-abbess&party=maelia,agathe,anthe,leonora';
const AIM = '/?enemies=enemy.bloom-rib-hound,enemy.censer-acolyte&party=beatrix,maelia,agathe,anthe&gauges=100';

test('clicking an enemy opens its description and moveset; clicking another switches; Escape, Close and an outside click dismiss it', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto(PAIR);
  await expect(page.locator('.hand-card')).toHaveCount(5);
  const hound = page.locator('.enemy-plate').first();
  const acolyte = page.locator('.enemy-plate').nth(1);

  // Clicking the plate opens the window with the enemy's name, description and every move it can use.
  await hound.click();
  const dialog = page.getByRole('dialog', { name: 'Bloom-Rib Hound' });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('.enemy-info-desc')).toContainText('grey hound');
  const moves = dialog.locator('.enemy-info-move');
  await expect(moves).toHaveCount(3);
  await expect(moves.nth(0)).toContainText('Bite');
  await expect(moves.nth(0)).toContainText('31 damage');
  await expect(moves.nth(1)).toContainText('Bristle');
  await expect(moves.nth(1)).toContainText('7 Shield');
  await expect(moves.nth(1)).toContainText('16 damage');
  await expect(moves.nth(2)).toContainText('Maul');
  await expect(moves.nth(2)).toContainText('47 damage');

  // The hand waits while it is open, and gameplay keys do nothing behind it.
  await expect(page.locator('.hand-card')).toHaveCount(0);
  await page.keyboard.press('e');
  await expect(page.locator('.turn')).toContainText('Turn 1');
  await page.keyboard.press('1');
  await expect(page.locator('.hand-card .card.highlight')).toHaveCount(0);
  await page.screenshot({ path: 'test-results/screenshots/enemy-info.png' });

  // Clicking another enemy while it is open switches to it.
  await acolyte.click();
  const second = page.getByRole('dialog', { name: 'Censer Acolyte' });
  await expect(second).toBeVisible();
  await expect(second.locator('.enemy-info-move').nth(0)).toContainText('Smoke');
  await expect(second.locator('.enemy-info-move').nth(0)).toContainText('2 Weak');
  await expect(dialog).toHaveCount(0);

  // Escape closes it and the hand comes back.
  await page.keyboard.press('Escape');
  await expect(second).toHaveCount(0);
  await expect(page.locator('.hand-card')).toHaveCount(5);

  // Its Close button does too.
  await hound.click();
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Close enemy details' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('.hand-card')).toHaveCount(5);

  // A click on the enemy's body on the stage opens it as well.
  const box = (await hound.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y - 150);
  await expect(dialog).toBeVisible();
  // A click outside dismisses it without ending the turn or playing a card behind it.
  await page.mouse.click(120, 420);
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('.turn')).toContainText('Turn 1');
  await expect(page.locator('.hand-card')).toHaveCount(5);
  expect(errors).toEqual([]);
});

test('a Boss window lists each HP bar, its later phase under its name with the Rouse first', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto(BOSS);
  const plate = page.locator('.enemy-plate').first();
  await expect(plate).toBeVisible();

  // The enemy's name is a button: keyboard activation opens the window.
  const name = plate.getByRole('button', { name: 'The Hollow Abbess' });
  await name.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'The Hollow Abbess' });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('.enemy-info-desc')).toContainText('root-tree');
  const groups = dialog.locator('.enemy-info-group');
  await expect(groups).toHaveCount(2);
  await expect(groups.nth(0).locator('.enemy-info-move')).toHaveCount(3);
  await expect(groups.nth(0).locator('.enemy-info-move').nth(1)).toContainText('Crozier Blow');
  await expect(groups.nth(0).locator('.enemy-info-move').nth(1)).toContainText('46 damage');
  await expect(groups.nth(1).locator('h5')).toHaveText('Rooted');
  const rooted = groups.nth(1).locator('.enemy-info-move');
  await expect(rooted).toHaveCount(4);
  await expect(rooted.nth(0)).toContainText('Taking Root');
  await expect(rooted.nth(0)).toContainText('Rouse');
  await expect(rooted.nth(0)).toContainText('clears its statuses');
  await expect(rooted.nth(1)).toContainText('Root Lash');
  await expect(rooted.nth(1)).toContainText('22 damage');
  await expect(rooted.nth(3)).toContainText('Bloom Burst');
  await expect(rooted.nth(3)).toContainText('77 damage');
  await page.screenshot({ path: 'test-results/screenshots/enemy-info-boss.png' });

  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('.hand-card')).toHaveCount(5);
  expect(errors).toEqual([]);
});

test('aiming an ultimate keeps its clicks: an enemy press picks the target and opens no inspection window', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto(AIM);
  const plates = page.locator('.enemy-plate');
  await expect(plates).toHaveCount(2);
  await page.keyboard.press('Shift+Digit1');
  const panel = page.getByRole('dialog', { name: "Beatrix's ultimate" });
  await expect(panel).toBeVisible();
  const targets = panel.getByRole('radio');
  await expect(targets).toHaveText(['Bloom-Rib Hound', 'Censer Acolyte']);
  await expect(targets.nth(0)).toHaveAttribute('aria-checked', 'true');

  await plates.nth(1).click();
  await expect(targets.nth(1)).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('.enemy-info')).toHaveCount(0);
  const box = (await plates.nth(0).boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y - 150);
  await expect(targets.nth(0)).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('.enemy-info')).toHaveCount(0);
  await expect(panel).toBeVisible();

  // With the ultimate closed, a press on a plate opens the inspection window again.
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await plates.nth(1).click();
  await expect(page.getByRole('dialog', { name: 'Censer Acolyte' })).toBeVisible();
  expect(errors).toEqual([]);
});

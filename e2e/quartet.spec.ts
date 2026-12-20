import { expect, test } from '@playwright/test';

// The quartet kits, staged in content/upcoming/ (20 Dec; docs/notes/quartet-kits.md), on the dev
// server that loads them. Beatrix's Last Word is the first ultimate aimed at an enemy: its panel
// lists the living enemies, the arrows or a click on an enemy or its plate choose one, and Enter
// fires at it.
test.use({ baseURL: 'http://localhost:5175' });

const FIGHT = '/?enemies=enemy.training-dummy,enemy.training-dummy&party=beatrix,lian,faustina,hester&gauges=100';

test('Last Word is aimed in its panel and hits only the enemy chosen', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto(FIGHT);
  const plates = page.locator('.enemy-plate');
  await expect(plates).toHaveCount(2);
  const hp = (i: number) => plates.nth(i).locator('.bar-label strong');
  const full = await hp(0).textContent();

  await page.keyboard.press('Shift+Digit1');
  const panel = page.getByRole('dialog', { name: "Beatrix's ultimate" });
  await expect(panel).toBeVisible();
  const targets = panel.getByRole('radio');
  await expect(targets).toHaveText(['Training Dummy 1', 'Training Dummy 2']);
  await expect(targets.nth(0)).toHaveAttribute('aria-checked', 'true');
  await expect(plates.nth(0)).toHaveClass(/aimed/);
  await page.keyboard.press('ArrowRight');
  await expect(targets.nth(1)).toHaveAttribute('aria-checked', 'true');
  await expect(plates.nth(1)).toHaveClass(/aimed/);
  // A click on an enemy's body, standing above its plate, picks it; so does a click on a plate.
  const box = (await plates.nth(0).boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y - 150);
  await expect(targets.nth(0)).toHaveAttribute('aria-checked', 'true');
  await plates.nth(1).click();
  await expect(targets.nth(1)).toHaveAttribute('aria-checked', 'true');
  await expect(panel).toBeVisible();
  await page.screenshot({ path: 'test-results/screenshots/quartet-last-word-aim.png' });
  await page.keyboard.press('Enter');
  await expect(panel).toBeHidden();
  await expect(hp(1)).not.toHaveText(full!);
  await expect(hp(0)).toHaveText(full!);
  expect(errors).toEqual([]);
});

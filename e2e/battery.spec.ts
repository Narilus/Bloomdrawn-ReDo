import { expect, test } from '@playwright/test';

// The Flesh battery (staged in content/upcoming/, on the dev server started with VITE_UPCOMING=1):
// cards aimed at a party member draw a blue arrow, and her ultimate opens a card picker that Cancel
// backs out of.
test.use({ baseURL: 'http://localhost:5175' });
const FIGHT = '/?enemies=enemy.training-dummy&party=naftita,maelia,virelle,ottilie&weapons=weapon.horn-of-plenty&gauges=100';

test('Blessing of Plenty aims at a party member in blue; Abundance picks a card, or cancels', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto(FIGHT);
  const hand = page.locator('.hand-card');
  // Seed 1 deals her Horn's sixth card, and Blessing of Plenty fourth.
  await expect(hand).toHaveCount(6);
  await expect(hand.nth(3)).toHaveAttribute('data-card', 'naftita.blessing-of-plenty');

  await page.keyboard.press('4');
  await expect(page.locator('.aim-arrow.ally path.locked')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await page.screenshot({ path: 'test-results/screenshots/battery-ally-aim.png' });
  await page.keyboard.press('Enter');
  // Mana refilled after paying 4, and a Libation made.
  await expect(page.locator('.mana strong')).toHaveText('6');
  await expect(page.locator('.hand-card[data-card="naftita.libation"]')).toHaveCount(1);

  // Abundance: the picker opens (the hand waits underneath); Cancel backs out and the ultimate stays ready.
  // Blessing gone (once its exit has played), a Libation in.
  await expect(hand).toHaveCount(6);
  const before = 6;
  await page.keyboard.press('Shift+Digit1');
  await page.keyboard.press('Enter');
  const picker = page.locator('.picker');
  await expect(picker).toBeVisible();
  await expect(picker.locator('.picker-card').first()).toBeVisible();
  await page.screenshot({ path: 'test-results/screenshots/battery-picker.png' });
  await page.keyboard.press('Escape');
  await expect(picker).toBeHidden();
  await expect(hand).toHaveCount(before);
  await page.keyboard.press('Shift+Digit1');
  await page.keyboard.press('Enter');
  await picker.locator('.picker-card').first().click();
  await expect(picker).toBeHidden();
  await expect(hand).toHaveCount(before + 1);
  expect(errors).toEqual([]);
});

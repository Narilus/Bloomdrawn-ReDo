import { expect, test } from '@playwright/test';

// The Labyrinth: walk to the start gate's fight, win it against training dummies, and come back to
// the map with that tile cleared. The Bloom clock starts one tick short of Fruiting, so the Boss
// marker shows and the win reaches Fruiting; the Victory panel gives Flowering's Obols and a card,
// and the Bloom's pollen falls over the map and the fight, thicker at Fruiting.
test('walks into a fight and back to the map', async ({ page }) => {
  test.setTimeout(60_000);
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto('/?encounters=encounter.training&clock=11');
  await page.getByRole('button', { name: 'Expedition' }).click();
  await page.getByRole('button', { name: 'Start expedition' }).click();
  await expect(page.locator('.bloom-clock')).toContainText('Flowering');
  await expect(page.locator('[data-boss-marker]')).toBeVisible();
  // Flowering's pollen falls over the map (owner, 4 Dec).
  await expect(page.locator('.map-pollen')).toHaveAttribute('data-motes', '42');
  // The start gate is drawn "E o F X": its fight is two steps east of the entrance on every board.
  const fight = page.locator('[data-tile="2,0"]');
  await expect(fight).toHaveAttribute('data-kind', 'fight');
  await fight.hover();
  await expect(page.locator('.hex.on-route')).toHaveCount(2);
  await page.screenshot({ path: 'test-results/screenshots/labyrinth-route.png' });
  await fight.click();

  const mana = page.locator('.mana strong');
  await expect(mana).toBeVisible();
  // Flowering's pollen falls over the fight (owner, 27 Nov).
  await expect.poll(() => page.evaluate(() => (window as unknown as { __bloomdrawn: { pollen: () => number | null } }).__bloomdrawn.pollen())).toBe(42);
  const map = page.locator('.labyrinth-map');
  while (!(await map.isVisible())) {
    const before = await mana.textContent();
    await page.keyboard.press('1');
    await page.keyboard.press('Enter');
    if ((await mana.textContent()) === before && !(await map.isVisible())) {
      await page.keyboard.press('e');
      await page.waitForTimeout(300);
    }
  }
  const victory = page.getByRole('dialog', { name: 'Victory' });
  await expect(victory).toContainText('+27 Obols');
  // A normal fight offers three cards, each for the member it would go to; take the first.
  const offers = victory.locator('.card-offer');
  await expect(offers).toHaveCount(3);
  await page.screenshot({ path: 'test-results/screenshots/labyrinth-victory.png' });
  const taken = (await offers.first().locator('.card-name').textContent())!;
  await offers.first().click();
  await expect(page.locator('.map-deck')).toContainText(taken);
  await expect(page.locator('.map-obols')).toContainText('27');
  await expect(fight).toHaveAttribute('data-kind', 'path');
  await expect(page.locator('.bloom-clock')).toContainText('Fruiting');
  await expect(page.locator('.map-pollen')).toHaveAttribute('data-motes', '60');
  await page.screenshot({ path: 'test-results/screenshots/labyrinth-after-fight.png' });
  expect(errors).toEqual([]);
});

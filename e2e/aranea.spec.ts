import { expect, test } from '@playwright/test';

// Aranea (joined 22 Dec): Threads show under the party's bar even at 0, and a readied card lights the
// crosshair on the enemy its Pursuit will reach (docs/DESIGN.md, "Readability hooks").
const HOUND = 'enemy.bloom-rib-hound';
const FIGHT = `/?enemies=${HOUND},${HOUND},${HOUND}&party=aranea,anthe,kibane,lian&weapons=weapon.spindle&gauges=100`;

test('Threads and the Pursuit target are shown, and follow the readied card', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto(FIGHT);
  await expect(page.locator('.hand-card')).toHaveCount(5);
  /** Selects one of Aranea's cards by its place in the hand. */
  const ready = async (name: string) => {
    const texts = await page.locator('.hand-card').allTextContents();
    const at = texts.findIndex((t) => t.includes('Aranea') && t.includes(name));
    expect(at, `${name} in hand`).toBeGreaterThanOrEqual(0);
    await page.keyboard.press(String(at + 1));
  };
  const threads = page.locator('.status-badge.gauge');
  const mark = page.locator('.seek-mark');
  await expect(threads).toHaveAttribute('aria-label', /^Threads 0 of 3\./);
  await expect(mark).toHaveCount(1);
  await expect(mark).not.toHaveClass(/lit/);

  // Her first Defense with the Spindle performs a Pursuit.
  await ready('Defense');
  await expect(mark).toHaveClass(/lit/);
  await expect(mark).toHaveAttribute('aria-label', /\+\d+ Final Verdict/);
  await page.screenshot({ path: 'test-results/screenshots/aranea-pursuit.png' });
  await page.keyboard.press('Escape');
  await expect(mark).not.toHaveClass(/lit/);

  await ready('The Loom Is Set');
  await page.keyboard.press('Enter');
  await expect(page.locator('.hand-card')).toHaveCount(6); // two Guiding Strands for the card played
  await ready('Guiding Strand');
  await expect(threads).toHaveAttribute('aria-label', /^Threads 0 of 3, 1 after this\./);
  await page.keyboard.press('Enter');
  await expect(threads).toHaveAttribute('aria-label', /^Threads 1 of 3\. Final Verdict \+10%/);
  expect(errors).toEqual([]);
});

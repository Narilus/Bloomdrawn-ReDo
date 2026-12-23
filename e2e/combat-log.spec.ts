import { expect, test } from '@playwright/test';

// The combat log (docs/DESIGN.md): collapsed by default, opened from the HUD, filterable and closed
// again. The panel is an overlay, so the same fight plays and its keys still reach the hand.
const FIGHT = '/?enemies=enemy.bloom-rib-hound&party=maelia,agathe,anthe,leonora';

test('the combat log starts collapsed, records a card play and a turn, filters and closes', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto(FIGHT);
  await expect(page.locator('.hand-card')).toHaveCount(5);

  const toggle = page.getByRole('button', { name: 'Combat log', exact: true });
  const panel = page.getByRole('dialog', { name: 'Combat log' });
  await expect(toggle).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(panel).toHaveCount(0);

  // Opening shows the fight's opening events; the Enemies chip is empty before anyone acts.
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(panel).toBeVisible();
  await expect(panel.locator('.log-entry').first()).toHaveText('Combat begins.');
  await expect(panel.getByText('Turn 1', { exact: true })).toBeVisible();
  const enemies = panel.getByRole('button', { name: 'Enemies' });
  await expect(enemies).toHaveAttribute('aria-pressed', 'false');
  await enemies.click();
  await expect(enemies).toHaveAttribute('aria-pressed', 'true');
  await expect(panel.locator('.log-empty')).toHaveText('No entries match this filter.');
  await panel.getByRole('button', { name: 'All' }).click();
  await expect(panel.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
  await expect(panel.getByText('Turn 1', { exact: true })).toBeVisible();

  // Escape closes the log only while it is open; with it shut the hand still cancels a readied card with Escape.
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('1');
  await expect(page.locator('.hand-card .card.highlight')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(page.locator('.hand-card .card.highlight')).toHaveCount(0);

  // Play the first playable card, then end the turn.
  const mana = page.locator('.mana strong');
  const before = Number(await mana.textContent());
  const key = await page
    .locator('.hand-card')
    .evaluateAll((cards) => cards.findIndex((card) => !card.querySelector('.card.unplayable')));
  expect(key, 'a card in the opening hand is playable').toBeGreaterThanOrEqual(0);
  await page.keyboard.press(String(key + 1));
  await page.keyboard.press('Enter');
  await expect.poll(async () => Number(await mana.textContent())).toBeLessThan(before);
  await expect(page.getByRole('button', { name: /End Turn/ })).toBeEnabled();
  await page.keyboard.press('e');
  await expect(page.locator('.turn')).toContainText('Turn 2', { timeout: 15_000 });
  await expect(page.getByRole('button', { name: /End Turn/ })).toBeEnabled({ timeout: 15_000 });

  // The log now holds the play, the end of turn, the enemy's action and the next turn.
  await toggle.click();
  await expect(panel).toBeVisible();
  const all = await panel.locator('.log-entry').allTextContents();
  expect(all.some((line) => line.includes(' plays '))).toBe(true);
  expect(all).toContain('End of turn.');
  expect(all).toContain('Enemy phase.');
  expect(all).toContain('Bloom-Rib Hound uses Bite.');
  expect(all).toContain('Turn 2');
  await page.screenshot({ path: 'test-results/screenshots/combat-log.png' });

  // Damage keeps only damage lines; Enemies keeps the enemy phase and action; Cards keeps the play.
  await panel.getByRole('button', { name: 'Damage' }).click();
  const damageChip = panel.getByRole('button', { name: 'Damage' });
  await expect(damageChip).toHaveAttribute('aria-pressed', 'true');
  await expect(panel.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'false');
  const damage = await panel.locator('.log-entry').allTextContents();
  expect(damage.length).toBeGreaterThan(0);
  expect(damage.some((line) => line.includes('Bloom-Rib Hound hits the party for 31 damage'))).toBe(true);
  expect(damage.some((line) => line.includes(' plays '))).toBe(false);
  expect(damage).not.toContain('Turn 2');

  await enemies.click();
  await expect(enemies).toHaveAttribute('aria-pressed', 'true');
  await expect(damageChip).toHaveAttribute('aria-pressed', 'false');
  const enemy = await panel.locator('.log-entry').allTextContents();
  expect(enemy).toEqual(expect.arrayContaining(['Enemy phase.', 'Bloom-Rib Hound uses Bite.']));

  await panel.getByRole('button', { name: 'Cards' }).click();
  const cards = await panel.locator('.log-entry').allTextContents();
  expect(cards.some((line) => line.includes(' plays '))).toBe(true);

  // The toggle closes it again.
  await toggle.click();
  await expect(panel).toHaveCount(0);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(errors).toEqual([]);
});

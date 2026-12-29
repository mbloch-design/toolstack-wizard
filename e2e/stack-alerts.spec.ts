import { test, expect, draft, state, saved, login, dismissConsent } from './fixtures/accounts';

const dated = () => {
  const value = state(['notion', 'figma']);
  value.billing = { paid: ['notion'], reviewed: ['notion'], choices: { notion: { source: 'custom', amount: 12, currency: 'EUR', period: 'monthly' } } };
  value.renewals = { notion: { date: new Date(Date.now() + 5 * 86_400_000).toISOString().slice(0, 10), repeat: 'yearly' } };
  return value;
};

test('e-mail alerts: offered with an account, never ticked in advance, kept and stopped', async ({ page }) => {
  await draft(page, dated()); await page.goto('/fr/ma-stack'); await login(page, 'fr', 'alerts@example.invalid'); await saved(page, 'fr');
  const box = page.locator('[data-card="upcoming"]').getByRole('checkbox', { name: /Me prévenir par e-mail/ });
  await expect(box).toBeEnabled(); await expect(box).not.toBeChecked();
  await box.click(); await expect(box).toBeChecked();
  if (process.env.SHOTS) for (const width of [1280, 390]) { await page.setViewportSize({ width, height: 900 }); await page.locator('[data-card="upcoming"]').scrollIntoViewIfNeeded(); await page.waitForTimeout(900); await page.locator('[data-card="upcoming"]').screenshot({ path: `${process.env.SHOTS}/alerte-${width}.png` }); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); }
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/fr/compte/parametres#ac-data-section'); await dismissConsent(page);
  const setting = page.getByRole('checkbox', { name: /Me prévenir par e-mail/ });
  await expect(setting).toBeChecked();
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/alerte-compte.png` });
  await setting.click(); await expect(setting).not.toBeChecked();
  await page.reload(); await expect(setting).toBeEnabled(); await expect(setting).not.toBeChecked();
});

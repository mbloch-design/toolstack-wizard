import { expect, test as base, type APIRequestContext, type BrowserContext, type Page } from '@playwright/test';
import { normalizePersonalStack, type PersonalStackV4 } from '../../src/lib/personalStack';

export const stamp = '2026-10-19T12:00:00.000Z';
export function state(slugs: string[] = ['notion']): PersonalStackV4 {
  return normalizePersonalStack({ version: 4, selection: { version: 3, needs: [], pinnedToolSlugs: slugs,
    toolEntries: slugs.map(toolSlug => ({ toolSlug, needIds: [], intent: 'stack', assignmentMode: 'pending', addedAt: stamp })) },
    billing: { paid: [], reviewed: [], choices: {} }, decisions: {} });
}
export async function control(request: APIRequestContext, path: string, data: object = {}) {
  const response = await request.post(`/__accounts-test/${path}`, { data });
  expect(response.ok()).toBe(true); return response.json();
}
export async function isolate(context: BrowserContext) {
  // Match the exact fixture origin, including port; localhost and other loopback services are blocked too.
  const origin = new URL(process.env.PLAYWRIGHT_BASE_URL!).origin;
  await context.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  // Every isolated context starts with a dated refusal that CookieConsent migrates.
  await context.addInitScript(() => {
    if (!document.cookie.split(';').some(cookie => cookie.trim().startsWith('tooltrim_consent='))) {
      localStorage.setItem('tooltrim-analytics-consent', JSON.stringify({version:1,choice:'refused',decidedAt:Date.now(),expiresAt:Date.now()+3600000}));
    }
  });

}
export async function draft(page: Page, value: PersonalStackV4) {
  await page.addInitScript(value => {
    if (sessionStorage.getItem('accounts-draft-seeded')) return;
    sessionStorage.setItem('accounts-draft-seeded', '1');
    localStorage.setItem('tooltrim-personal-stack-v4:anonymous', JSON.stringify(value));
    localStorage.setItem('tooltrim-personal-stack-v4:anonymous-migrated', '1');
  }, value);
}
export async function dismissConsent(page: Page) {
  const reject = page.locator('#cc-main').getByRole('button', { name: /^(Refuser|Refuse|Reject)$/ });
  // Await migration or the actual asynchronous banner, rather than checking before it mounts.
  await expect.poll(async () => await page.evaluate(() => document.cookie.split(';').some(cookie => cookie.trim().startsWith('tooltrim_consent='))) || await reject.isVisible()).toBe(true);
  if (await reject.isVisible()) await reject.click();
  await expect(reject).toBeHidden();
}
/** The shell's sign-in (11/11/2026): in the settings menu on a computer, in the tab bar's menu on a phone. */
export async function openShellSignIn(page: Page, lang: 'fr' | 'en') {
  const phone = (page.viewportSize()?.width ?? 1280) <= 640;
  if (phone) await openPhoneMenu(page);
  else await page.locator('[data-shell-topbar]').getByRole('button', { name: lang === 'fr' ? 'Réglages' : 'Settings', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: lang === 'fr' ? 'Se connecter' : 'Sign in', exact: true }).click();
}
export async function login(page: Page, lang: 'fr' | 'en', email: string, password = 'fixture-password', expectedVisibleName = email) {
  const accounts = await control(page.request, 'state');
  if (!accounts.accounts.some((user: { email: string }) => user.email === email)) await control(page.request, 'seed', { email });
  await dismissConsent(page);
  const welcomeSignIn = page.getByRole('button', { name: lang === 'fr' ? 'J’ai déjà un compte' : 'I already have an account', exact: true });
  if (await welcomeSignIn.isVisible()) await welcomeSignIn.click();
  else await openShellSignIn(page, lang);
  await page.getByRole('button', { name: lang === 'fr' ? 'Continuer avec l’e-mail' : 'Continue with email', exact: true }).click();
  await page.getByLabel(lang === 'fr' ? 'Adresse e-mail' : 'Email address', { exact: true }).fill(email);
  await page.getByLabel(lang === 'fr' ? 'Mot de passe' : 'Password', { exact: true }).fill(password);
  await page.getByRole('dialog').getByRole('button', { name: lang === 'fr' ? 'Se connecter' : 'Sign in', exact: true }).click();
  // On a phone the account lives in the tab bar's menu: the signed-in trigger exists on a computer only.
  if ((page.viewportSize()?.width ?? 1280) > 640) await expect(page.locator('[data-account-trigger]')).toHaveAttribute('aria-label', `${lang === 'fr' ? 'Compte : ' : 'Account: '}${expectedVisibleName}`);
  else await expect(page.getByRole('dialog')).toHaveCount(0);
}
export async function saved(page: Page, lang: 'fr' | 'en' = 'en') {
  // An empty account has synchronized, but must not claim a saved stack.
  await expect(page.locator('[data-notice="account"] [role=status], [data-status-line], [data-status-mark]')).toHaveText(lang === 'fr'
    ? /^(Stack enregistrée|Vos ajouts seront enregistrés automatiquement\.)$/
    : /^(Stack saved|Your additions will be saved automatically\.)$/);
}
export async function signOut(page: Page, lang: 'fr' | 'en' = 'en') {
  await page.evaluate(() => { window.scrollTo(0, 0); document.querySelector('.asv2-content')?.scrollTo(0, 0); });
  if ((page.viewportSize()?.width ?? 1280) <= 640) await openPhoneMenu(page, 'settings');
  else await page.locator('[data-account-trigger]').click();
  await page.getByRole('dialog').getByRole('button', { name: lang === 'fr' ? 'Me déconnecter' : 'Sign out', exact: true }).click();
  const dialog = page.getByRole('dialog', {name: lang === 'fr' ? 'Vous déconnecter ?' : 'Sign out?', exact: true});
  await dialog.getByRole('button', { name: lang === 'fr' ? 'Me déconnecter' : 'Sign out', exact: true }).click();
  await expect(page.locator('[data-account-trigger][data-signed-in]')).toHaveCount(0);
  await expect(dialog).toHaveCount(0);
}
export async function snapshot(page: Page) {
  return page.evaluate(async () => {
    const path = '/src/lib/personalStackStore.ts';
    const store = await import(/* @vite-ignore */ path);
    return store.readPersonalStack();
  });
}
export async function change(page: Page, value: PersonalStackV4) {
  await page.evaluate(async value => {
    const path = '/src/lib/personalStackStore.ts';
    const store = await import(/* @vite-ignore */ path); store.replacePersonalStack(value);
  }, value);
}
export const test = base.extend({
  context: async ({ context }, runFixture) => { await isolate(context); await runFixture(context); },
  page: async ({ page, request }, runFixture) => {
    await control(request, 'reset'); const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await runFixture(page); expect(errors).toEqual([]);
  },
});
export { expect };

/** The phone menu: the tab bar slides away while the page scrolls down, so a click can find it off screen.
 *  Focus brings it back (focus-within), then Enter opens it, as a keyboard user would (14/11/2026). */
export async function openPhoneMenu(page: Page, screen: 'places' | 'settings' = 'places') {
  const menu = page.locator('[data-shell-tabbar]').getByRole('button', { name: /^(Plus|More)$/ });
  await menu.focus(); await page.keyboard.press('Enter');
  if (screen === 'settings') await page.getByRole('dialog').getByRole('button', { name: /^(Réglages|Settings|.+(Compte et réglages|Account and settings))/ }).click();
}

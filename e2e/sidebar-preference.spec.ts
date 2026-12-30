import {test,expect} from '@playwright/test';

test('sidebar defaults expanded and preserves explicit desktop choices across navigation and responsive rail',async({page,context})=>{
 await page.setViewportSize({width:1440,height:1000});
 const origin=new URL(String(test.info().project.use.baseURL)).origin;
 await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
 await page.goto('/en');
 const toggle=page.locator('[data-shell-sidebar] button[aria-expanded]');
 await expect(toggle).toHaveAttribute('aria-expanded','true');
 await toggle.click();await expect(toggle).toHaveAttribute('aria-expanded','false');
 await page.locator('[data-shell-sidebar] nav a').filter({hasText:/^Tools$/}).click();
 await expect(toggle).toHaveAttribute('aria-expanded','false');
 await page.reload();await expect(toggle).toHaveAttribute('aria-expanded','false');
 await toggle.click();await expect(toggle).toHaveAttribute('aria-expanded','true');
 await page.reload();await expect(toggle).toHaveAttribute('aria-expanded','true');
 await toggle.click();await expect(toggle).toHaveAttribute('aria-expanded','false');
 await page.setViewportSize({width:1000,height:1000});
 await expect(toggle).toHaveAttribute('aria-expanded','false');
 await toggle.click();await expect(toggle).toHaveAttribute('aria-expanded','true');
 await page.locator('[data-shell-sidebar] nav a').filter({hasText:'Home'}).click();
 await expect(toggle).toHaveAttribute('aria-expanded','false');
 await page.setViewportSize({width:1440,height:1000});
 await expect(toggle).toHaveAttribute('aria-expanded','false');
});

for (const lang of ['fr', 'en']) for (const width of [390, 1440]) {
 test(`homepage ${lang} ${width}: one header search opens the shared dialog`, async ({page, context}) => {
  await page.setViewportSize({width,height:900});
  const origin=new URL(String(test.info().project.use.baseURL)).origin;
  await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
  await page.goto(`/${lang}`);
  const triggers=page.locator('[data-shell-topbar] button[aria-keyshortcuts]:visible');
  await expect(triggers).toHaveCount(1);
  // Ma stack: the bar's pill on a computer, the tab bar on a phone.
  await expect(page.locator('[data-shell-topbar] [data-stack-target]:visible, [data-shell-tabbar] [data-stack-target]:visible')).toHaveCount(1);
  await triggers.click();
  await expect(page.getByRole('dialog',{name:lang==='fr'?'Recherche globale':'Global search',exact:true})).toBeVisible();
 });
}

// Ma stack has one place per screen: the pill at the top right, or the phone's tab. Never the sidebar (Michael, 29/12/2026).
for (const lang of ['fr', 'en']) test(`Ma stack ${lang}: one way in at every width, sidebar open or folded`, async ({page, context}) => {
 const origin=new URL(String(test.info().project.use.baseURL)).origin;
 await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
 for (const width of [320, 390, 640, 641, 768, 1024, 1180, 1181, 1440]) {
  await page.setViewportSize({width,height:900});
  await page.goto(`/${lang}`);
  // The home page's greeting (« Bonjour ») also leads there: the way in is the link named « Ma stack ».
  const way=page.locator(width<=640?'[data-shell-tabbar]':'[data-shell-topbar]').getByRole('link',{name:lang==='fr'?/^Ma stack/:/^My stack/});
  const check=async()=>{
   await expect(way).toBeVisible();await expect(way).toBeInViewport({ratio:1});
   await expect(page.locator('[data-shell-sidebar] a[href$="/ma-stack"]')).toHaveCount(0);
  };
  await check();
  if(width>640){await page.locator('[data-shell-sidebar] button[aria-expanded]').click();await check();}
 }
});

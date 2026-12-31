import { expect, test } from "@playwright/test";

const draft = { toolName: "Sample", toolUrl: "https://example.com/", email: "ada@example.com", name: "Ada", submitterRole: "founder", message: "A useful tool", badgeUrl: "", verificationToken: "", paymentReference: "7ec2090a-9157-43c9-9238-f8931667420d", checkoutId: "" };

const browserErrors = new WeakMap<object,string[]>();
const foreignSubmissionRequests = new WeakMap<object,string[]>();
test.afterEach(async ({page}) => {
  expect(browserErrors.get(page)).toEqual([]);
  expect(foreignSubmissionRequests.get(page), "Every submission API, including recovery and overridden mocks, must stay on the preview origin").toEqual([]);
});
test.beforeEach(async ({ page, baseURL }) => {
  const errors: string[] = []; browserErrors.set(page, errors);
  const foreignRequests: string[] = []; foreignSubmissionRequests.set(page, foreignRequests);
  page.on("request", request => {
    const url = new URL(request.url());
    if (/^\/api\/(contact|submission-progress|verify-payment|verify-badge)$/.test(url.pathname) && url.origin !== new URL(baseURL!).origin) foreignRequests.push(`${request.method()} ${url.origin}${url.pathname}`);
  });
  page.on("pageerror", error => errors.push(error.message));
  // No payment, email, analytics or backend write can leave this browser.
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (/^\/api\/(contact|submission-progress|verify-payment|verify-badge)$/.test(url.pathname)) {
      expect(url.origin, "Submission APIs must stay on the preview origin").toBe(new URL(baseURL!).origin);
      return route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({success:true,verified:true})});
    }
    if (url.origin === new URL(baseURL!).origin) return route.continue();
    return route.abort();
  });
});

for (const lang of ["fr", "en"] as const) {
  test(`verified return keeps its draft until final send (${lang})`, async ({ page }) => {
    await page.addInitScript(value => localStorage.setItem("tt_submit_draft", JSON.stringify(value)), draft);
    await page.goto(`/${lang}/submit?checkout_id=ch_local123`);
    await expect(page.getByText(lang === "fr" ? "Paiement confirmé : fiche prioritaire" : "Payment confirmed: priority review")).toBeVisible();
    expect(await page.evaluate(()=>localStorage.getItem("tt_submit_draft"))).not.toBeNull();
    await page.getByRole("button",{name:lang === "fr" ? "Envoyer pour revue →" : "Submit for review →"}).click();
    await expect(page.getByRole("heading",{name:lang === "fr" ? "Votre fiche prioritaire est lancée." : "Your priority review is underway."})).toBeVisible();
    expect(await page.evaluate(()=>localStorage.getItem("tt_submit_draft"))).toBeNull();
    expect(page.url()).not.toContain("checkout_id");
  });
}

test("unavailable verification retains draft through reload and allows retry without payment", async ({ page }) => {
  let available = false;
  await page.route("**/api/verify-payment",route=>route.fulfill({status:available?200:503,contentType:"application/json",body:JSON.stringify(available?{verified:true}:{error:"payment_verification_unavailable"})}));
  await page.addInitScript(value=>{if(!localStorage.getItem("tt_submit_draft"))localStorage.setItem("tt_submit_draft",JSON.stringify(value));},draft);
  await page.goto("/fr/submit?paid=1&checkout_id=ch_local123");
  await expect(page.getByRole("alert")).toContainText("Ne payez pas une seconde fois");
  expect(await page.evaluate(()=>localStorage.getItem("tt_submit_draft"))).not.toBeNull();
  await page.reload(); await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.locator("[data-creem-checkout]")).toHaveCount(0);
  available = true; await page.getByRole("button",{name:"Réessayer la vérification"}).click();
  await expect(page.getByText("Paiement confirmé : fiche prioritaire")).toBeVisible();
});

test("paid hint alone stays in recovery and never confirms payment", async ({ page }) => {
  await page.addInitScript(value=>localStorage.setItem("tt_submit_draft",JSON.stringify(value)),draft);
  await page.goto("/fr/submit?paid=1");
  await expect(page.getByRole("alert")).toContainText("Ne payez pas une seconde fois");
  await expect(page.getByText("Paiement confirmé : fiche prioritaire")).toHaveCount(0);
  await expect(page.locator("[data-creem-checkout]")).toHaveCount(0);
});

test("existing checkout link has bound metadata and a draft before navigation", async ({ page }) => {
  await page.goto("/fr/submit");
  await page.getByRole("button",{name:"Faire découvrir mon outil · 29 $"}).first().click();
  await page.getByLabel("Site officiel").fill("example.com");
  await page.getByLabel("Nom de l'outil").fill("Sample");
  await page.getByLabel("Email",{exact:true}).fill("ada@example.com");
  await page.getByRole("button",{name:"Continuer vers le paiement →"}).click();
  const link=page.locator("[data-creem-checkout]");await expect(link).toBeVisible();
  const url=new URL((await link.getAttribute("href"))!);
  expect(url.origin+url.pathname).toBe("https://www.creem.io/payment/prod_2LMoN4zyRhNAb53r3rWpwX");
  expect(url.searchParams.get("metadata[tooltrim_tool_url]")).toBe("https://example.com/");
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("tt_submit_draft")!));
  expect(url.searchParams.get("metadata[tooltrim_submission_id]")).toBe(saved.paymentReference);
  expect(saved.paymentReference).toMatch(/^[a-f0-9-]{36}$/);
});

for(const lang of ['fr','en'] as const){
 test(`storage failure keeps a stable draft through retry (${lang})`,async({page})=>{
  const bodies:Record<string,unknown>[]=[];
  await page.route('**/api/contact',route=>{bodies.push(route.request().postDataJSON());return route.fulfill({status:bodies.length===1?503:200,contentType:'application/json',body:JSON.stringify(bodies.length===1?{error:'submission_store_unavailable'}:{success:true})});});
  await page.addInitScript(value=>localStorage.setItem('tt_submit_draft',JSON.stringify(value)),draft);
  await page.goto(`/${lang}/submit?checkout_id=ch_local123`);
  const send=page.getByRole('button',{name:lang==='fr'?'Envoyer pour revue →':'Submit for review →'});
  await send.click();await expect(page.getByRole('alert')).toBeVisible();
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('tt_submit_draft')!));expect(saved.submissionId).toBe(draft.paymentReference);
  await send.click();await expect(page.getByRole('heading',{name:lang==='fr'?'Votre fiche prioritaire est lancée.':'Your priority review is underway.'})).toBeVisible();
  expect(bodies).toHaveLength(2);expect(bodies[0]).toEqual(bodies[1]);expect(await page.evaluate(()=>localStorage.getItem('tt_submit_draft'))).toBeNull();
 });
 test(`payment conflict preserves the draft (${lang})`,async({page})=>{
  await page.route('**/api/contact',route=>route.fulfill({status:409,contentType:'application/json',body:JSON.stringify({error:'submission_conflict'})}));
  await page.addInitScript(value=>localStorage.setItem('tt_submit_draft',JSON.stringify(value)),draft);
  await page.goto(`/${lang}/submit?checkout_id=ch_local123`);
  await page.getByRole('button',{name:lang==='fr'?'Envoyer pour revue →':'Submit for review →'}).click();await expect(page.getByRole('alert')).toBeVisible();
  expect(await page.evaluate(()=>localStorage.getItem('tt_submit_draft'))).not.toBeNull();expect(page.url()).toContain('checkout_id');
 });
 test(`intermediate email outage does not block checkout (${lang})`,async({page})=>{
  await page.route('**/api/submission-progress',route=>route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:'down'})}));
  await page.goto(`/${lang}/submit`);
  await page.getByRole('button',{name:lang==='fr'?'Faire découvrir mon outil · 29 $':'Get my tool found · $29'}).first().click();
  await page.getByLabel(lang==='fr'?'Site officiel':'Official website').fill('example.com');await page.getByLabel(lang==='fr'?"Nom de l'outil":'Tool name').fill('Sample');await page.getByLabel('Email',{exact:true}).fill('ada@example.com');
  await page.getByRole('button',{name:lang==='fr'?'Continuer vers le paiement →':'Continue to payment →'}).click();await expect(page.locator('[data-creem-checkout]')).toBeVisible();
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('tt_submit_draft')!));expect(saved.submissionId).toMatch(/^[a-f0-9-]{36}$/);
 });
}

for(const lang of ['fr','en'] as const){
 test(`accepted paid request survives a lost reply and Creem outage on reload (${lang})`,async({page})=>{
  let accepted=false;let creemCallsAfterAcceptance=0;
  await page.route('**/api/verify-payment',route=>{if(accepted)creemCallsAfterAcceptance++;return route.fulfill({status:accepted?503:200,contentType:'application/json',body:JSON.stringify(accepted?{error:'payment_verification_unavailable'}:{verified:true})});});
  await page.route('**/api/contact',route=>{const body=route.request().postDataJSON();if(body.replayOnly===true)return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({success:true})});accepted=true;return route.abort('failed');});
  await page.addInitScript(value=>{if(!localStorage.getItem('tt_submit_draft'))localStorage.setItem('tt_submit_draft',JSON.stringify(value));},draft);
  await page.goto(`/${lang}/submit?checkout_id=ch_local123`);await page.getByRole('button',{name:lang==='fr'?'Envoyer pour revue →':'Submit for review →'}).click();await expect(page.getByRole('alert')).toBeVisible();
  await page.reload();await expect(page.getByRole('heading',{name:lang==='fr'?'Votre fiche prioritaire est lancée.':'Your priority review is underway.'})).toBeVisible();expect(creemCallsAfterAcceptance).toBe(0);
 });
}
test('free badge notification outage and lost accepted reply preserve recovery',async({page})=>{
 let accepted=false;let badgeCallsAfterAcceptance=0;
 await page.route('**/api/submission-progress',route=>route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:'down'})}));
 await page.route('**/api/verify-badge',route=>{if(accepted)badgeCallsAfterAcceptance++;return route.fulfill({status:accepted?503:200,contentType:'application/json',body:JSON.stringify(accepted?{error:'page_unreachable'}:{token:'recipe-only-badge-proof'})});});
 await page.route('**/api/contact',route=>{const body=route.request().postDataJSON();if(body.replayOnly===true)return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({success:true})});accepted=true;return route.abort('failed');});
 await page.goto('/fr/submit');await page.getByRole('button',{name:'Soumettre gratuitement'}).click();await page.getByLabel('Site officiel').fill('example.com');await page.getByLabel("Nom de l'outil").fill('Sample');await page.getByLabel('Email',{exact:true}).fill('ada@example.com');await page.getByRole('button',{name:'Continuer vers le badge →'}).click();await page.getByRole('button',{name:'Vérifier le badge et continuer →'}).click();await expect(page.getByText('Badge vérifié : revue standard')).toBeVisible();
 await page.getByLabel("Votre lien avec l'outil").selectOption('founder');await page.getByLabel('Votre nom').fill('Ada');await page.getByLabel('Ce que nous devons comprendre').fill('Complete free details');await page.getByRole('button',{name:'Envoyer pour revue →'}).click();await expect(page.getByRole('alert')).toBeVisible();
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('tt_submit_draft')!));expect(saved.message).toBe('Complete free details');
 await page.reload();await expect(page.getByRole('heading',{name:/est dans la file d’attente\./})).toBeVisible();expect(badgeCallsAfterAcceptance).toBe(0);
});

for (const lang of ['fr', 'en'] as const) {
 test(`local HTML fallback cannot verify a badge (${lang})`, async ({page}) => {
  await page.route('**/api/verify-badge', route => route.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>Local preview</title>'}));
  await page.goto(`/${lang}/submit`);
  await page.getByRole('button',{name:lang==='fr'?'Soumettre gratuitement':'Submit for free'}).click();
  await page.getByLabel(lang==='fr'?'Site officiel':'Official website').fill('https://example.com');
  await page.getByLabel(lang==='fr'?"Nom de l'outil":'Tool name').fill('Sample');
  await page.getByLabel('Email',{exact:true}).fill('ada@example.com');
  await page.getByRole('button',{name:lang==='fr'?'Continuer vers le badge →':'Continue to the badge →'}).click();
  await page.getByRole('button',{name:lang==='fr'?'Vérifier le badge et continuer →':'Check the badge and continue →'}).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByRole('button',{name:lang==='fr'?'Envoyer pour revue →':'Submit for review →'})).toHaveCount(0);
 });
}

// The fast track, sold once a free request is recorded. Creem is a stand-in page that comes back to the product's return address.
const FAST_TRACK = 'prod_6Yb9oo1gHOY72T3fW8dfkS';
for (const [lang, width] of [['fr', 1280], ['en', 1280], ['fr', 390], ['en', 390]] as const) {
 const t = (fr: string, en: string) => lang === 'fr' ? fr : en;
 test(`fast track: free request, simulated Creem, answer date (${lang} ${width})`, async ({page}) => {
  await page.setViewportSize({width, height: 844});
  let checkout: URL | undefined; const verified: unknown[] = []; let free: Record<string, unknown> = {};
  const steps: unknown[] = [];
  page.on('request', request => { if (new URL(request.url()).pathname === '/api/submission-progress') steps.push(request.postDataJSON().progressStep); });
  await page.route('**/api/verify-badge', route => route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({token:'recipe-only-badge-proof'})}));
  await page.route('**/api/contact', route => { free = route.request().postDataJSON(); return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({success:true})}); });
  await page.route('**/api/verify-payment', route => {
   verified.push(route.request().postDataJSON());
   // Creem unreachable the first time: the person must be able to retry, never to pay again.
   return verified.length === 1 ? route.fulfill({status:503,contentType:'application/json',body:'{"error":"down"}'})
    : route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({verified:true,toolName:'Sample',dueOn:'2027-01-13',lang,duplicate:false})});
  });
  await page.route('https://www.creem.io/payment/**', (route, request) => {
   checkout = new URL(request.url());
   return route.fulfill({status:200,contentType:'text/html',body:`<!doctype html><title>Simulated</title><a href="${new URL(page.url()).origin}/submit?fast_track=1&checkout_id=ch_simulated1&product_id=${FAST_TRACK}">Pay</a>`});
  });
  await page.goto(`/${lang}/submit`);
  await page.getByRole('button',{name:t('Soumettre gratuitement','Submit for free')}).click();
  await page.getByLabel(t('Site officiel','Official website')).fill('https://example.com');
  await page.getByLabel(t("Nom de l'outil",'Tool name')).fill('Sample');
  await page.getByLabel('Email',{exact:true}).fill('ada@example.com');
  await page.getByRole('button',{name:t('Continuer vers le badge →','Continue to the badge →')}).click();
  await page.getByRole('button',{name:t('Vérifier le badge et continuer →','Check the badge and continue →')}).click();
  await page.locator('select').first().selectOption('founder');
  await page.getByLabel(t('Votre nom','Your name')).fill('Ada');
  await page.locator('textarea').first().fill('A useful tool');
  await page.getByRole('button',{name:t('Envoyer pour revue →','Submit for review →')}).click();
  const pay = page.getByRole('link',{name:t('Accélérer l’examen de ma fiche · 9 $','Speed up my review · $9')});
  await expect(pay).toBeVisible();
  // The team hears about the start and the finished form, not about the badge.
  expect(steps).toEqual([1]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await pay.click();
  await page.getByRole('link',{name:'Pay'}).click();
  expect(checkout!.pathname).toBe(`/payment/${FAST_TRACK}`);
  expect(checkout!.searchParams.get('metadata[tooltrim_submission_id]')).toBe(free.submissionId);
  // The server matches the payment by the request's id; the address is only there to read.
  expect(checkout!.searchParams.get('metadata[tooltrim_tool_url]')).toBe('https://example.com');
  await expect(page.getByRole('alert')).toContainText(t('Ne payez pas une seconde fois','Do not pay again'));
  await page.getByRole('button',{name:t('Réessayer la vérification','Retry verification')}).click();
  await expect(page.getByRole('heading',{name:t('Votre demande passe devant.','Your request moves to the front.')})).toBeVisible();
  await expect(page.getByText(t('13 janvier 2027','13 January 2027'))).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`/${lang}/submit\\?`));
  expect(verified.length).toBeGreaterThan(1);
  for (const body of verified) expect(body).toEqual({kind:'fast_track',checkoutId:'ch_simulated1'});
  // The dofollow review, offered once the fast track is paid: the form opens on it, tool filled in.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button',{name:t('Choisir la fiche · 14,50 $','Get the review · $14.50')}).click();
  await expect(page.getByLabel(t("Nom de l'outil",'Tool name'))).toHaveValue('Sample');
  await expect(page.getByLabel(t('Site officiel','Official website'))).toHaveValue('https://example.com');
  await expect(page).toHaveURL(new RegExp(`/${lang}/submit$`));
  // Half price for this person only: the code travels to Creem, and goes away with another offer.
  await page.getByLabel('Email',{exact:true}).fill('ada@example.com');
  await page.getByRole('button',{name:t('Continuer vers le paiement →','Continue to payment →')}).click();
  const half = page.getByRole('link',{name:t('Payer 14,50 $ et lancer ma fiche','Pay $14.50 and start my review')});
  expect(new URL((await half.getAttribute('href'))!).searchParams.get('discount_code')).toBe('T6OVH6I6B5');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.reload();
  await page.getByRole('button',{name:t('Publier sans badge · 29 $','Publish, no badge · $29')}).click();
  await expect(page.locator('.sp-selected-plan')).toContainText(t('29 $','$29'));
 });
}

for (const width of [1280, 390]) {
  test(`back to the offers brings them into view and keeps what was typed (${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/fr/submit");
    const title = page.locator("#submit-plans-title");
    for (const offer of ["Soumettre gratuitement", "Publier sans badge"]) {
      await page.locator("[data-offers]").getByRole("button", { name: offer }).click();
      const name = page.getByLabel("Nom de l'outil");
      if (offer === "Soumettre gratuitement") await name.fill("Sample");
      await expect(name).toHaveValue("Sample");
      await page.getByRole("button", { name: "← Revoir les offres" }).click();
      await expect(name).toHaveCount(0);
      await expect(title).toBeFocused();
      await expect.poll(async () => { const y = (await title.boundingBox())!.y; return y >= 0 && y < 400; }).toBe(true);
    }
  });
}

test("the fast-track email opens the priority review, filled in and at half price", async ({ page }) => {
  await page.goto("/fr/submit?from=fast-track-email&product=Sample&url=https%3A%2F%2Fexample.com");
  await expect(page.getByLabel("Nom de l'outil")).toHaveValue("Sample");
  await expect(page.getByLabel("Site officiel")).toHaveValue("https://example.com");
  await expect(page).toHaveURL(/\/fr\/submit$/);
  await page.getByLabel("Email", { exact: true }).fill("ada@example.com");
  await page.getByRole("button", { name: "Continuer vers le paiement →" }).click();
  const pay = page.getByRole("link", { name: "Payer 14,50 $ et lancer ma fiche" });
  expect(new URL((await pay.getAttribute("href"))!).searchParams.get("discount_code")).toBe("T6OVH6I6B5");
});

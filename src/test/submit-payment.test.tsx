import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, cleanup, render, screen, waitFor, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import SubmitToolPage from "../pages/SubmitToolPage";
import { trackEvent } from "@/lib/analytics";
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));

const draft = { toolName: "Sample", toolUrl: "https://example.com/", email: "ada@example.com", name: "Ada", submitterRole: "founder", message: "A useful tool", badgeUrl: "", verificationToken: "", paymentReference: "7ec2090a-9157-43c9-9238-f8931667420d" };
const request = vi.fn<typeof fetch>();
beforeEach(() => {
  vi.mocked(trackEvent).mockClear();
  const values = new Map<string,string>();
  vi.stubGlobal("localStorage", { getItem:(key:string)=>values.get(key) ?? null, setItem:(key:string,value:string)=>values.set(key,value), removeItem:(key:string)=>values.delete(key), clear:()=>values.clear(), key:(index:number)=>Array.from(values.keys())[index] ?? null, get length(){return values.size;} });
  window.localStorage.clear(); window.localStorage.setItem("tt_submit_draft", JSON.stringify(draft));
  request.mockReset().mockImplementation(async () => new Response(JSON.stringify({error:"payment_verification_unavailable"}), {status:503}));
  vi.stubGlobal("fetch", request);
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => { cleanup(); window.localStorage.clear(); vi.unstubAllGlobals(); });
function mount(url = "/fr/submit?paid=1&checkout_id=ch_local123") {
  return render(<MemoryRouter initialEntries={[url]}><HelmetProvider><SubmitToolPage /></HelmetProvider></MemoryRouter>);
}
it("keeps the draft and does not confirm an unverifiable payment return", async () => {
  mount();
  await waitFor(() => expect(screen.queryByText("Paiement confirmé : fiche prioritaire")).not.toBeInTheDocument());
  expect(window.localStorage.getItem("tt_submit_draft")).not.toBeNull();
});
it("verifies a return without paid=1 and removes the draft only after a successful final send", async () => {
  request.mockImplementation(async url => new Response(JSON.stringify({success:true,verified:true})));
  mount("/fr/submit?checkout_id=ch_local123");
  await screen.findByText("Paiement confirmé : fiche prioritaire");
  expect(window.localStorage.getItem("tt_submit_draft")).not.toBeNull();
  fireEvent.click(screen.getByRole("button",{name:"Envoyer pour revue →"}));
  await screen.findByText("Votre fiche prioritaire est lancée.");
  expect(window.localStorage.getItem("tt_submit_draft")).toBeNull();
  const sent = JSON.parse(String(request.mock.calls.find(([url])=>String(url).endsWith("/api/contact"))?.[1]?.body));
  expect(sent.checkoutId).toBe("ch_local123"); expect(sent.paymentReference).toBe("7ec2090a-9157-43c9-9238-f8931667420d"); expect(sent.paid).toBe(true);
});
it("retries verification without starting another checkout", async () => {
 mount(); await screen.findByRole("button",{name:"Réessayer la vérification"});
 expect(screen.queryByRole("link",{name:/Payer/})).not.toBeInTheDocument();
 request.mockResolvedValue(new Response(JSON.stringify({verified:true})));
 fireEvent.click(screen.getByRole("button",{name:"Réessayer la vérification"}));
 await screen.findByText("Paiement confirmé : fiche prioritaire");
});
it("keeps all final details after an unsuccessful final send and restores them on reload", async () => {
 request.mockImplementation(async (url,options)=>{const replay=JSON.parse(String(options?.body||"{}"))?.replayOnly;return new Response(JSON.stringify(replay?{error:"submission_not_found"}:String(url).endsWith("/api/contact")?{error:"payment_verification_unavailable"}:{verified:true}),{status:replay?404:String(url).endsWith("/api/contact")?503:200});});
 const view=mount(); await screen.findByText("Paiement confirmé : fiche prioritaire");
 fireEvent.change(screen.getByLabelText("Ce que nous devons comprendre"),{target:{value:"Updated description"}});
 fireEvent.click(screen.getByRole("button",{name:"Envoyer pour revue →"}));
 await screen.findByRole("alert");
 expect(JSON.parse(window.localStorage.getItem("tt_submit_draft")!).message).toBe("Updated description");
 view.unmount(); mount("/fr/submit");
 await screen.findByText("Paiement confirmé : fiche prioritaire");
 expect(screen.getByLabelText("Ce que nous devons comprendre")).toHaveValue("Updated description");
});
it("does not trust paid=1 with a legacy draft lacking proof", async () => {
 const {paymentReference,...legacy}=draft; window.localStorage.setItem("tt_submit_draft",JSON.stringify(legacy));
 mount("/fr/submit?paid=1");
 await screen.findByRole("alert"); expect(request).not.toHaveBeenCalled();
 expect(window.localStorage.getItem("tt_submit_draft")).not.toBeNull();
 expect(screen.queryByText("Paiement confirmé : fiche prioritaire")).not.toBeInTheDocument();
});

it("attaches a recoverable reference and tool URL to the existing checkout link", async () => {
 request.mockImplementation(async()=>new Response(JSON.stringify({success:true})));
 mount("/fr/submit");
 fireEvent.click(screen.getAllByRole("button",{name:"Faire découvrir mon outil · 29 $"})[0]);
 fireEvent.change(screen.getByLabelText("Site officiel"),{target:{value:"example.com"}});
 fireEvent.change(screen.getByLabelText("Nom de l'outil"),{target:{value:"Sample"}});
 fireEvent.change(screen.getByLabelText("Email"),{target:{value:"ada@example.com"}});
 fireEvent.click(screen.getByRole("button",{name:"Continuer vers le paiement →"}));
 const link=await screen.findByRole("link",{name:"Payer 29 $ et lancer ma fiche"});
 const url=new URL(link.getAttribute("href")!);
 expect(url.origin+url.pathname).toBe("https://www.creem.io/payment/prod_2LMoN4zyRhNAb53r3rWpwX");
 expect(url.searchParams.get("metadata[tooltrim_tool_url]")).toBe("https://example.com/");
 const reference=url.searchParams.get("metadata[tooltrim_submission_id]"); expect(reference).toMatch(/^[a-f0-9-]{36}$/);
 expect(JSON.parse(window.localStorage.getItem("tt_submit_draft")!).paymentReference).toBe(reference);
 // Prevent actual navigation; the draft must already exist when Creem opens.
 link.addEventListener("click",event=>event.preventDefault()); fireEvent.click(link);
 expect(JSON.parse(window.localStorage.getItem("tt_submit_draft")!).paymentReference).toBe(reference);
});
it("never confirms payment from a malformed verification success response",async()=>{
 request.mockResolvedValue(new Response(JSON.stringify({success:true})));
 mount(); await screen.findByRole("alert");expect(screen.queryByText("Paiement confirmé : fiche prioritaire")).not.toBeInTheDocument();
});
it("keeps the accepted success screen even if clearing storage fails",async()=>{
 request.mockImplementation(async()=>new Response(JSON.stringify({verified:true,success:true})));
 mount(); await screen.findByText("Paiement confirmé : fiche prioritaire");
 window.localStorage.removeItem=()=>{throw new DOMException("blocked","SecurityError");};
 fireEvent.click(screen.getByRole("button",{name:"Envoyer pour revue →"}));
 await screen.findByText("Votre fiche prioritaire est lancée.");
 await act(async()=>{await new Promise(resolve=>setTimeout(resolve,30));});
 expect(screen.getByText("Votre fiche prioritaire est lancée.")).toBeInTheDocument();
});
it("binds payments started from a free-plan upgrade",async()=>{
 request.mockImplementation(async()=>new Response(JSON.stringify({success:true})));
 mount("/fr/submit");fireEvent.click(screen.getByRole("button",{name:"Soumettre gratuitement"}));
 fireEvent.change(screen.getByLabelText("Site officiel"),{target:{value:"https://example.com/"}});
 fireEvent.change(screen.getByLabelText("Nom de l'outil"),{target:{value:"Sample"}});
 fireEvent.change(screen.getByLabelText("Email"),{target:{value:"ada@example.com"}});
 fireEvent.click(screen.getByRole("button",{name:"Continuer vers le badge →"}));
 fireEvent.click(await screen.findByRole("button",{name:/^Continuer sans badge ·\s29\s\$/}));
 const link=await screen.findByRole("link",{name:"Payer 29 $ et lancer ma fiche"});
 expect(new URL(link.getAttribute("href")!).searchParams.get("metadata[tooltrim_submission_id]")).toMatch(/^[a-f0-9-]{36}$/);
});

it("recovers an earlier checkout after another draft has been started",async()=>{
 const earlier={...draft,paymentReference:"be43674d-33c4-41d0-9490-82b9695b7c7a",toolName:"Earlier",toolUrl:"https://earlier.example/"};
 window.localStorage.setItem("tt_submit_draft:"+earlier.paymentReference,JSON.stringify(earlier));
 request.mockImplementation(async (_url,options)=>new Response(JSON.stringify(JSON.parse(String(options?.body)).paymentReference===earlier.paymentReference?{verified:true}:{error:"payment_verification_required"}),{status:JSON.parse(String(options?.body)).paymentReference===earlier.paymentReference?200:400}));
 mount(); await screen.findByText("Paiement confirmé : fiche prioritaire");
 expect(JSON.parse(window.localStorage.getItem("tt_submit_draft")!).toolName).toBe("Earlier");
});
it("blocks checkout exposure when saving the recovery draft is impossible",async()=>{
 request.mockImplementation(async()=>new Response(JSON.stringify({success:true})));
 mount("/fr/submit");fireEvent.click(screen.getAllByRole("button",{name:"Faire découvrir mon outil · 29 $"})[0]);
 fireEvent.change(screen.getByLabelText("Site officiel"),{target:{value:"example.com"}});
 fireEvent.change(screen.getByLabelText("Nom de l'outil"),{target:{value:"Sample"}});
 fireEvent.change(screen.getByLabelText("Email"),{target:{value:"ada@example.com"}});
 window.localStorage.setItem=()=>{throw new DOMException("blocked","SecurityError");};
 fireEvent.click(screen.getByRole("button",{name:"Continuer vers le paiement →"}));
 await screen.findByRole("alert");expect(screen.queryByRole("link",{name:/Payer/})).not.toBeInTheDocument();
});
it("does not crash or trust malformed saved fields",async()=>{
 window.localStorage.setItem("tt_submit_draft",JSON.stringify({...draft,email:{invalid:true}}));
 mount();await screen.findByRole("alert");expect(request).not.toHaveBeenCalled();
});

it('legacy_paid_reference_preserved_as_stable_submission_id',async()=>{
 request.mockImplementation(async()=>new Response(JSON.stringify({verified:true,success:true})));
 mount();await screen.findByText('Paiement confirmé : fiche prioritaire');
 fireEvent.click(screen.getByRole('button',{name:'Envoyer pour revue →'}));await screen.findByText('Votre fiche prioritaire est lancée.');
 const sent=request.mock.calls.find(([url])=>String(url).endsWith('/api/contact'));
 expect(JSON.parse(String(sent?.[1]?.body)).submissionId).toBe(draft.paymentReference);
});
it('free_draft_id_survives_reload_and_retry',async()=>{
 window.localStorage.clear();request.mockImplementation(async()=>new Response(JSON.stringify({success:true})));
 const page=mount('/fr/submit');fireEvent.click(screen.getAllByRole('button',{name:/^Soumettre gratuitement/})[0]);
 fireEvent.change(screen.getByLabelText('Site officiel'),{target:{value:'example.com'}});fireEvent.change(screen.getByLabelText("Nom de l'outil"),{target:{value:'Sample'}});fireEvent.change(screen.getByLabelText('Email'),{target:{value:'ada@example.com'}});
 fireEvent.click(screen.getByRole('button',{name:/Continuer/}));
 await waitFor(()=>expect(JSON.parse(window.localStorage.getItem('tt_submit_draft')||'{}').submissionId).toMatch(/^[a-f0-9-]{36}$/));
 const id=JSON.parse(window.localStorage.getItem('tt_submit_draft')!).submissionId;
 page.unmount();mount('/fr/submit');fireEvent.click(screen.getAllByRole('button',{name:/^Soumettre gratuitement/})[0]);
 expect(screen.getByLabelText('Email')).toHaveValue('ada@example.com');
 fireEvent.click(screen.getByRole('button',{name:/Continuer/}));
 await waitFor(()=>expect(JSON.parse(window.localStorage.getItem('tt_submit_draft')!).submissionId).toBe(id));
});
it('notification_failure_does_not_block_the_saved_draft_or_checkout',async()=>{
 window.localStorage.clear();request.mockImplementation(async()=>new Response(JSON.stringify({error:'email down'}),{status:503}));
 mount('/fr/submit');fireEvent.click(screen.getAllByRole('button',{name:'Faire découvrir mon outil · 29 $'})[0]);
 fireEvent.change(screen.getByLabelText('Site officiel'),{target:{value:'example.com'}});fireEvent.change(screen.getByLabelText("Nom de l'outil"),{target:{value:'Sample'}});fireEvent.change(screen.getByLabelText('Email'),{target:{value:'ada@example.com'}});
 fireEvent.click(screen.getByRole('button',{name:'Continuer vers le paiement →'}));
 await screen.findByRole('link',{name:'Payer 29 $ et lancer ma fiche'});expect(window.localStorage.getItem('tt_submit_draft')).not.toBeNull();
});
async function completeFreeBadge(){
 fireEvent.click(screen.getByRole('button',{name:'Soumettre gratuitement'}));
 fireEvent.change(screen.getByLabelText('Site officiel'),{target:{value:'example.com'}});fireEvent.change(screen.getByLabelText("Nom de l'outil"),{target:{value:'Sample'}});fireEvent.change(screen.getByLabelText('Email'),{target:{value:'ada@example.com'}});
 fireEvent.click(screen.getByRole('button',{name:'Continuer vers le badge →'}));
 await screen.findByText('Collez ce code sur example.com');
 fireEvent.click(screen.getByRole('button',{name:'Vérifier le badge et continuer →'}));
}
it('badge_step_checks_the_submitted_site_without_asking_for_it_again',async()=>{
 window.localStorage.clear();request.mockImplementation(async()=>new Response('{}'));mount('/fr/submit');
 fireEvent.click(screen.getByRole('button',{name:'Soumettre gratuitement'}));
 fireEvent.change(screen.getByLabelText('Site officiel'),{target:{value:'example.com'}});fireEvent.change(screen.getByLabelText("Nom de l'outil"),{target:{value:'Sample'}});fireEvent.change(screen.getByLabelText('Email'),{target:{value:'ada@example.com'}});
 fireEvent.click(screen.getByRole('button',{name:'Continuer vers le badge →'}));
 expect(await screen.findByText('Collez ce code sur example.com')).toBeInTheDocument();expect(screen.queryByRole('textbox')).toBeNull();
 expect(screen.getByRole('button',{name:'Vérifier le badge et continuer →'})).toBeEnabled();expect(screen.queryByRole('checkbox')).toBeNull();
 fireEvent.click(screen.getByRole('button',{name:'Vérifier le badge et continuer →'}));
 expect(await screen.findByRole('alert')).toBeInTheDocument();
 const sent=request.mock.calls.find(([url])=>String(url).includes('verify-badge'));expect(JSON.parse(String(sent?.[1]?.body))).toEqual({badgeUrl:'https://example.com',toolUrl:'https://example.com'});
});
it('successful_free_badge_is_not_blocked_by_progress_email_failure',async()=>{
 window.localStorage.clear();request.mockImplementation(async url=>new Response(JSON.stringify(String(url).endsWith('/verify-badge')?{token:'badge-proof'}:{error:'email down'}),{status:String(url).endsWith('/verify-badge')?200:503}));
 mount('/fr/submit');await completeFreeBadge();await screen.findByText('Badge vérifié : revue standard');expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});
it('complete_free_details_survive_failed_submission_and_reload',async()=>{
 window.localStorage.clear();request.mockImplementation(async url=>new Response(JSON.stringify(String(url).endsWith('/verify-badge')?{token:'badge-proof'}:String(url).endsWith('/contact')?{error:'submission_store_unavailable'}:{success:true}),{status:String(url).endsWith('/contact')?503:200}));
 const view=mount('/fr/submit');await completeFreeBadge();await screen.findByText('Badge vérifié : revue standard');
 fireEvent.change(screen.getByLabelText("Votre lien avec l'outil"),{target:{value:'founder'}});fireEvent.change(screen.getByLabelText('Votre nom'),{target:{value:'Ada'}});fireEvent.change(screen.getByLabelText('Ce que nous devons comprendre'),{target:{value:'Complete description'}});
 fireEvent.click(screen.getByRole('button',{name:'Envoyer pour revue →'}));await screen.findByRole('alert');
 const saved=JSON.parse(window.localStorage.getItem('tt_submit_draft')!);expect(saved).toMatchObject({name:'Ada',submitterRole:'founder',message:'Complete description',badgeUrl:'https://example.com',verificationToken:'badge-proof'});
 view.unmount();mount('/fr/submit');await completeFreeBadge();await screen.findByText('Badge vérifié : revue standard');expect(screen.getByLabelText('Ce que nous devons comprendre')).toHaveValue('Complete description');
});
it('lost_accepted_paid_reply_recovers_on_reload_when_creem_is_down',async()=>{
 request.mockImplementation(async url=>{if(String(url).endsWith('/contact'))throw new TypeError('response lost');return new Response(JSON.stringify({verified:true}));});
 const view=mount();await screen.findByText('Paiement confirmé : fiche prioritaire');fireEvent.click(screen.getByRole('button',{name:'Envoyer pour revue →'}));await screen.findByRole('alert');
 view.unmount();request.mockClear();request.mockImplementation(async url=>new Response(JSON.stringify(String(url).endsWith('/contact')?{success:true}:{error:'payment_verification_unavailable'}),{status:String(url).endsWith('/contact')?200:503}));
 mount();await screen.findByText('Votre fiche prioritaire est lancée.');expect(request.mock.calls.some(([url])=>String(url).endsWith('/verify-payment'))).toBe(false);expect(JSON.parse(String(request.mock.calls[0][1]?.body)).replayOnly).toBe(true);
});

it('earlier_accepted_attempt_recovers_before_trying_newer_unaccepted_drafts',async()=>{
 request.mockImplementation(async url=>{if(String(url).endsWith('/contact'))throw new TypeError('lost');return new Response(JSON.stringify({verified:true}));});
 const view=mount();await screen.findByText('Paiement confirmé : fiche prioritaire');fireEvent.click(screen.getByRole('button',{name:'Envoyer pour revue →'}));await screen.findByRole('alert');view.unmount();
 const attempted=JSON.parse(window.localStorage.getItem('tt_submit_draft')!);window.localStorage.setItem('tt_submit_draft:'+draft.paymentReference,JSON.stringify(attempted));
 window.localStorage.setItem('tt_submit_draft',JSON.stringify({...draft,paymentReference:'be43674d-33c4-41d0-9490-82b9695b7c7a',toolName:'Newer'}));
 request.mockClear();request.mockImplementation(async url=>new Response(JSON.stringify(String(url).endsWith('/contact')?{success:true}:{error:'payment_verification_unavailable'}),{status:String(url).endsWith('/contact')?200:503}));
 mount();await screen.findByText('Votre fiche prioritaire est lancée.');expect(request.mock.calls.some(([url])=>String(url).endsWith('/verify-payment'))).toBe(false);
 expect(JSON.parse(window.localStorage.getItem('tt_submit_draft')!).toolName).toBe('Newer');
});

it('malformed_final_success_keeps_the_complete_recovery_draft',async()=>{
 request.mockImplementation(async url=>new Response(JSON.stringify(String(url).endsWith('/contact')?{}:{verified:true})));
 mount();await screen.findByText('Paiement confirmé : fiche prioritaire');fireEvent.click(screen.getByRole('button',{name:'Envoyer pour revue →'}));await screen.findByRole('alert');
 expect(window.localStorage.getItem('tt_submit_draft')).not.toBeNull();expect(screen.queryByText('Votre fiche prioritaire est lancée.')).not.toBeInTheDocument();
});
it('lost_accepted_free_reply_recovers_without_rechecking_an_unavailable_badge_page',async()=>{
 window.localStorage.clear();request.mockImplementation(async url=>{if(String(url).endsWith('/contact'))throw new TypeError('lost reply');return new Response(JSON.stringify(String(url).endsWith('/verify-badge')?{token:'badge-proof'}:{success:true}));});
 const view=mount('/fr/submit');await completeFreeBadge();await screen.findByText('Badge vérifié : revue standard');fireEvent.change(screen.getByLabelText("Votre lien avec l'outil"),{target:{value:'founder'}});fireEvent.change(screen.getByLabelText('Votre nom'),{target:{value:'Ada'}});fireEvent.change(screen.getByLabelText('Ce que nous devons comprendre'),{target:{value:'Full free details'}});fireEvent.click(screen.getByRole('button',{name:'Envoyer pour revue →'}));await screen.findByRole('alert');view.unmount();
 request.mockClear();request.mockImplementation(async url=>new Response(JSON.stringify(String(url).endsWith('/contact')?{success:true}:{error:'page_unreachable'}),{status:String(url).endsWith('/contact')?200:503}));
 mount('/fr/submit');await screen.findByText(/est dans la file d’attente\./);expect(JSON.parse(String(request.mock.calls[0][1]?.body)).replayOnly).toBe(true);expect(request.mock.calls.some(([url])=>String(url).endsWith('/verify-badge'))).toBe(false);
});

it.each(['<!doctype html><title>Vite</title>', '{}', '{"token":""}', '{"token":7}'])('missing local badge API never confirms a badge: %s', async body => {
 window.localStorage.clear();
 request.mockImplementation(async url => new Response(String(url).endsWith('/verify-badge') ? body : '{"success":true}', {status:200}));
 mount('/fr/submit'); await completeFreeBadge();
 await screen.findByRole('alert');
 expect(screen.queryByText('Badge vérifié : revue standard')).not.toBeInTheDocument();
 expect(window.localStorage.getItem('tt_submit_draft')).not.toBeNull();
 expect(request.mock.calls.some(([url]) => String(url).endsWith('/contact'))).toBe(false);
});

it("counts a freshly saved application once and omits untrusted form fields from analytics", async()=>{
 window.localStorage.clear();request.mockImplementation(async url=>new Response(JSON.stringify(String(url).endsWith('/verify-badge')?{token:'badge-proof'}:{success:true})));
 const view=mount('/fr/submit');await completeFreeBadge();await screen.findByText('Badge vérifié : revue standard');
 expect(trackEvent).toHaveBeenCalledWith('submit_start',{plan:'free'});
 expect(vi.mocked(trackEvent).mock.calls.filter(([name])=>name==='submit_start')).toHaveLength(1);
 view.unmount();mount('/fr/submit');await completeFreeBadge();await screen.findByText('Badge vérifié : revue standard');
 expect(vi.mocked(trackEvent).mock.calls.filter(([name])=>name==='submit_start')).toHaveLength(1);
 fireEvent.change(screen.getByLabelText("Votre lien avec l'outil"),{target:{value:'founder'}});fireEvent.change(screen.getByLabelText('Votre nom'),{target:{value:'Ada'}});fireEvent.change(screen.getByLabelText('Ce que nous devons comprendre'),{target:{value:'Full description'}});
 fireEvent.click(screen.getByRole('button',{name:'Envoyer pour revue →'}));await screen.findByText(/est dans la file d’attente\./);
 expect(trackEvent).toHaveBeenCalledWith('submit_tool',{submitter_role:'founder',plan:'free'});
 expect(vi.mocked(trackEvent).mock.calls.filter(([name])=>name==='submit_tool')).toHaveLength(1);
 expect(JSON.stringify(vi.mocked(trackEvent).mock.calls)).not.toMatch(/Sample|Ada|example.com|badge-proof/);
});

// Content contract of the three offers (29/12/2026): no picture, no fast track, a visible way to the terms.
it('the three offers carry their terms, without picture or fast track', () => {
 window.localStorage.clear(); mount('/fr/submit');
 const offers = document.querySelector('[data-offers]')!;
 const cards = [...offers.querySelectorAll(':scope > ul > li')].map(card => card.textContent ?? '');
 expect(cards).toHaveLength(3);
 expect(offers.querySelector('img')).toBeNull();
 for (const card of cards) expect(card).not.toMatch(/coupe-file|option payante|(^|\D)9\s\$/i);
 expect(cards[0]).toContain('nofollow'); expect(cards[1]).toContain('Lien dofollow');
 expect(offers.querySelector('a[href="/fr/terms"]')).not.toBeNull();
});

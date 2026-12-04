import { AGENT_NAV, currentAgentEntry, inAgentSection } from "@/lib/agentNav";
import { useLocation, useNavigate } from "react-router-dom";
import { Link } from "@/lib/routerLinks";
import { Boxes, ChevronLeft, ChevronRight, CirclePlus, Info, Lightbulb, LogOut, Mail, Plug, Settings2, ShieldCheck } from "@/lib/icons";
import Button from "@/ds/Button/Button";
import Segmented from "@/ds/Segmented/Segmented";
import { forwardRef, useEffect, useRef, useState } from "react";
import { MenuAccount, MenuButton, MenuFoot, MenuGroup, MenuIdentity, MenuLink, MenuSetting, MenuSettings, MenuSubNav, ShellMenu, type ShellLink, type ShellLinkProps } from "@/ds/Shell/Shell";
import { UserRound } from "@/lib/icons";
import AccountAvatar from "@/components/account/AccountAvatar";
import { useLang } from "@/hooks/useLang";
import { useCurrency, type Currency } from "@/hooks/useCurrency";
import { useTheme } from "@/hooks/useTheme";
import { useStackAccount } from "@/hooks/useStackAccount";
import { useAccountExperience } from "@/components/account/AccountExperienceProvider";
import { accountPath } from "@/lib/accountPaths";
import { trackEvent } from "@/lib/analytics";

/** The router's link, for the system's shell (src/ds/Shell is router-free). */
export const RouterLink: ShellLink = forwardRef<HTMLAnchorElement, ShellLinkProps>(function RouterLink({ to, children, ...rest }, ref) { return <Link ref={ref} to={to} {...rest}>{children}</Link>; });

/** Who is there: nobody to ask (no accounts), still loading, a visitor, or a signed-in person. */
export function useShellAccount() {
  const account = useStackAccount();
  const experience = useAccountExperience();
  const { t } = useLang();
  if (!account.enabled) return { kind: "off" as const };
  if (!account.authInitialized) return { kind: "loading" as const };
  if (!account.user || account.syncStatus === "session-expired") return { kind: "guest" as const, expired: account.syncStatus === "session-expired" };
  const profile = experience.profile?.userId === account.user.id ? experience.profile : null;
  const name = profile?.displayName || account.user.email || t("Mon compte", "My account");
  return { kind: "user" as const, id: account.user.id, name, email: account.user.email ?? undefined, avatarUrl: profile?.avatarUrl ?? null, backoffice: !!profile?.canAccessBackoffice, busy: account.authBusy };
}

/**
 * The menu on the right (11/11/2026): who you are or how to sign in, then the site's settings with their state
 * written out. On a phone it also carries the places the tab bar leaves out.
 */
export default function ShellMenuBody({ languageHref, places = false, onDone, view: heldView, onViewChange }: { languageHref: string; places?: boolean; onDone: () => void;
  /** Phone: the screen shown, held by the drawer so its title follows (« Plus », then « Réglages »). */
  view?: "main" | "settings"; onViewChange?: (next: "main" | "settings") => void }) {
  const { t, lang, prefix } = useLang();
  const { currency, setCurrency } = useCurrency();
  const { theme, toggle: toggleTheme } = useTheme();
  const navigate = useNavigate();
  const experience = useAccountExperience();
  const who = useShellAccount();
  // Phone: the menu's two screens, the main one and the account and settings behind one row (04/12/2026).
  const [ownView, setOwnView] = useState<"main" | "settings">("main");
  const view = heldView ?? ownView;
  const setView = (next: "main" | "settings") => { setOwnView(next); onViewChange?.(next); };
  const backRef = useRef<HTMLButtonElement>(null);
  const rowRef = useRef<HTMLButtonElement>(null);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    (view === "settings" ? backRef : rowRef).current?.focus();
  }, [view]);
  const location = useLocation();
  // Where the visitor is, relative to /:lang: the phone menu marks the place open now (04/12/2026).
  const relPath = (location.pathname.startsWith(prefix) ? location.pathname.slice(prefix.length) : location.pathname).replace(/\/$/, "");
  const agentEntry = currentAgentEntry(relPath);
  const on = (path: string) => relPath === path || relPath.startsWith(`${path}/`);
  const settings = <>
    <MenuSetting name={t("Langue", "Language")}>
      <Segmented label={t("Langue", "Language")} value={lang === "en" ? "en" : "fr"} onChange={(next) => { if (next !== lang) { onDone(); navigate(languageHref); } }}
        options={[{ value: "fr" as const, label: "FR", ariaLabel: "Français" }, { value: "en" as const, label: "EN", ariaLabel: "English" }]} />
    </MenuSetting>
    <MenuSetting name={t("Devise", "Currency")}>
      <Segmented label={t("Devise", "Currency")} value={currency} onChange={(next: Currency) => { if (next !== currency) trackEvent("currency_switch", { from: currency, to: next }); setCurrency(next); }}
        options={[{ value: "EUR" as const, label: "€", ariaLabel: "Euro" }, { value: "USD" as const, label: "$", ariaLabel: t("Dollar américain", "US dollar") }, { value: "GBP" as const, label: "£", ariaLabel: t("Livre sterling", "Pound sterling") }]} />
    </MenuSetting>
    <MenuSetting name={t("Thème", "Theme")}>
      <Segmented label={t("Thème", "Theme")} value={theme === "dark" ? "dark" : "light"} onChange={(next) => { if (next !== theme) toggleTheme(); }}
        options={[{ value: "light" as const, label: t("Clair", "Light") }, { value: "dark" as const, label: t("Sombre", "Dark") }]} />
    </MenuSetting>
  </>;
  const settingsSummary = [lang === "en" ? "English" : "Français", currency === "USD" ? "$" : currency === "GBP" ? "£" : "€", theme === "dark" ? t("Sombre", "Dark") : t("Clair", "Light")].join(" · ");
  // Phone (04/12/2026, v3) : inspiré de la refonte mobile de ChatGPT du 19/11/2026 (son onglet « More »). Pas de doublon
  // avec la barre du bas (Accueil, Outils, Comparatifs, Ma stack) ni avec la loupe du haut. Explorer d'abord, puis le
  // compte et les réglages derrière une seule ligne qui ouvre un second écran ; au pied, en petit, ce qu'on fait rarement.
  if (places && view === "settings") return <>
    <MenuButton icon={<ChevronLeft />} onClick={() => setView("main")} focusRef={backRef}>{t("Plus", "More")}</MenuButton>
    {who.kind === "user" && <MenuGroup><MenuIdentity name={who.name} detail={who.email !== who.name ? who.email : undefined} /></MenuGroup>}
    <MenuSettings>{settings}</MenuSettings>
    {who.kind === "user" && <MenuGroup dense>
      <MenuLink link={RouterLink} to={accountPath(lang, "settings")} icon={<Settings2 />} onClick={onDone}>{t("Paramètres du compte", "Account settings")}</MenuLink>
      {who.backoffice && <MenuLink link={RouterLink} to={`${prefix}/back-office`} icon={<ShieldCheck />} onClick={onDone}>{t("Back-office", "Back office")}</MenuLink>}
      <MenuButton icon={<LogOut />} disabled={who.busy} onClick={() => { onDone(); experience.requestSignOut(); }}>{t("Me déconnecter", "Sign out")}</MenuButton>
    </MenuGroup>}
  </>;
  if (places) return <>
    <MenuGroup dense label={t("Explorer", "Explore")}>
      <MenuLink link={RouterLink} to={`${prefix}/agents`} icon={<Plug />} onClick={onDone}>{t("Outils pour l'IA", "Tools for AI")}</MenuLink>
      <MenuSubNav link={RouterLink} label={t("Outils pour l'IA", "Tools for AI")} onClick={onDone}
        items={AGENT_NAV.map((entry) => ({ id: entry.id, label: t(entry.fr, entry.en), to: `${prefix}${entry.path}`, current: inAgentSection(relPath) && agentEntry === entry.id }))} />
      <MenuLink link={RouterLink} to={`${prefix}/stacks`} icon={<Boxes />} onClick={onDone} current={on("/stacks")}>{t("Stacks", "Stacks")}</MenuLink>
      <MenuLink link={RouterLink} to={`${prefix}/guides`} icon={<Lightbulb />} onClick={onDone} current={on("/guides") || on("/guide")}>{t("Guides", "Guides")}</MenuLink>
    </MenuGroup>
    <MenuGroup dense>
      {who.kind === "guest" && <Button variant="primary" onClick={() => { onDone(); experience.openAuth("signin", `${prefix}/ma-stack`); }}>{who.expired ? t("Me reconnecter", "Sign in again") : t("Se connecter", "Sign in")}</Button>}
      {who.kind === "user"
        ? <MenuAccount avatar={<AccountAvatar ownerId={who.id} label={who.name} avatarUrl={who.avatarUrl} />} name={who.name}
            detail={t("Compte et réglages", "Account and settings")} trail={<ChevronRight />} onClick={() => setView("settings")} focusRef={rowRef} />
        : <MenuAccount avatar={<Settings2 />} name={t("Réglages", "Settings")} detail={settingsSummary} trail={<ChevronRight />} onClick={() => setView("settings")} focusRef={rowRef} />}
    </MenuGroup>
    <MenuFoot>
      <MenuLink link={RouterLink} to={`${prefix}/submit`} icon={<CirclePlus />} onClick={onDone} current={on("/submit")}>{t("Soumettre un outil", "Submit a tool")}</MenuLink>
      <MenuLink link={RouterLink} to={`${prefix}/about`} icon={<Info />} onClick={onDone} current={on("/about")}>{t("À propos", "About")}</MenuLink>
      <MenuLink link={RouterLink} to={`${prefix}/contact`} icon={<Mail />} onClick={onDone} current={on("/contact")}>{t("Contact", "Contact")}</MenuLink>
    </MenuFoot>
  </>;
  return <>
    {who.kind === "user" && <MenuGroup><MenuIdentity name={who.name} detail={who.email !== who.name ? who.email : undefined} /></MenuGroup>}
    {who.kind === "guest" && <MenuGroup>
      <Button variant="primary" onClick={() => { onDone(); experience.openAuth("signin", `${prefix}/ma-stack`); }}>{who.expired ? t("Me reconnecter", "Sign in again") : t("Se connecter", "Sign in")}</Button>
    </MenuGroup>}
    <MenuGroup label={t("Réglages", "Settings")}>
      {settings}
    </MenuGroup>
    {who.kind === "user" && <MenuGroup>
      <MenuLink link={RouterLink} to={accountPath(lang, "settings")} icon={<Settings2 />} onClick={onDone}>{t("Paramètres du compte", "Account settings")}</MenuLink>
      {who.backoffice && <MenuLink link={RouterLink} to={`${prefix}/back-office`} icon={<ShieldCheck />} onClick={onDone}>{t("Back-office", "Back office")}</MenuLink>}
      <MenuButton icon={<LogOut />} disabled={who.busy} onClick={() => { onDone(); experience.requestSignOut(); }}>{t("Me déconnecter", "Sign out")}</MenuButton>
    </MenuGroup>}
  </>;
}

/** The round menu at the top right on a computer: the avatar (or a person), then the menu's body. */
export function ShellAccountMenu({ languageHref }: { languageHref: string }) {
  const { t } = useLang();
  const who = useShellAccount();
  const [open, setOpen] = useState(false);
  if (who.kind === "loading") return null;
  return (
    <ShellMenu label={who.kind === "user" ? t(`Compte : ${who.name}`, `Account: ${who.name}`) : t("Réglages", "Settings")}
      open={open} onOpenChange={setOpen} signedIn={who.kind === "user"} account={who.kind !== "off"}
      trigger={who.kind === "user" ? <AccountAvatar ownerId={who.id} label={who.name} avatarUrl={who.avatarUrl} /> : <UserRound />}>
      <ShellMenuBody languageHref={languageHref} onDone={() => setOpen(false)} />
    </ShellMenu>
  );
}

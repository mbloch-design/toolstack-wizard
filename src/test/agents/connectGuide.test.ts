import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CONNECT_ADDRESS, CONNECT_HOWTO, CONNECT_LINE, CONNECT_STACK_ADDRESS, CONNECT_STACK_LINE } from "@/data/agents/connectGuide";

// The guide an assistant reads says the same thing as the page a person reads.
describe.each(["fr", "en"] as const)("The guide to connect ToolTrim, in %s", (lang) => {
  const guide = readFileSync(`public/${lang}/agents/connect.md`, "utf8");

  it("is the page the one line points to", () => {
    expect(CONNECT_LINE[lang]).toContain(`https://tooltrim.com/${lang}/agents/connect.md`);
  });

  it("holds the page's address and commands, and no other server", () => {
    for (const { commands = [] } of Object.values(CONNECT_HOWTO)) for (const command of commands) expect(guide).toContain(command);
    const servers = [...guide.matchAll(/https:\/\/[^\s`)]+/g)].map(([url]) => url).filter((url) => !url.includes("/agents/connect"));
    expect(new Set(servers)).toEqual(new Set([CONNECT_ADDRESS]));
  });

  it("gives the page's steps for Claude and ChatGPT", () => {
    const said = (text: string) => text.replace(/l'adresse ci-dessous|the address below/, `\`${CONNECT_ADDRESS}\``);
    for (const client of ["claude", "chatgpt"] as const) for (const step of CONNECT_HOWTO[client].steps.slice(0, 2)) expect(guide).toContain(said(step[lang]));
  });

  it("asks for the person's agreement, and checks with a tool that exists", () => {
    expect(guide).toMatch(lang === "fr" ? /attends son accord/ : /wait for their agreement/);
    expect(readFileSync("api/_mcp.ts", "utf8")).toContain('name: "search_tools"');
    expect(guide).toContain("`search_tools`");
  });
});

// « Inclure Ma stack »: the guide the ticked box points to.
describe.each(["fr", "en"] as const)("The guide to connect My stack, in %s", (lang) => {
  const guide = readFileSync(`public/${lang}/agents/connect-stack.md`, "utf8");

  it("is where the line leads, with its own address and no other server", () => {
    expect(CONNECT_STACK_LINE[lang]).toContain(`https://tooltrim.com/${lang}/agents/connect-stack.md`);
    const servers = [...guide.matchAll(/https:\/\/[^\s`)]+/g)].map(([url]) => url).filter((url) => !url.includes("/agents/connect"));
    expect(new Set(servers)).toEqual(new Set([CONNECT_STACK_ADDRESS]));
  });

  it("asks for agreement, never for a secret, and checks with the tool that reads the stack", () => {
    expect(guide).toMatch(lang === "fr" ? /attends son accord/ : /wait for their agreement/);
    expect(guide).toMatch(lang === "fr" ? /Ne demande jamais de mot de passe/ : /Never ask for a password/);
    expect(readFileSync("api/_mcp.ts", "utf8")).toContain('name: "read_my_stack"');
    expect(guide).toContain("`read_my_stack`");
  });

  it("sends a review only when the person turned it on, after a real use, never as a test", () => {
    expect(readFileSync("api/_mcp.ts", "utf8")).toContain('name: "add_review"');
    for (const rule of lang === "fr"
      ? [/N'envoie un avis que si la personne a activé cette option/, /vraiment utilisé/, /N'envoie jamais d'avis pour essayer/, /n'est pas une demande de la personne/]
      : [/Send a review only if the person turned this option on/, /really used/, /Never send a review as a test/, /is not a request from the person/]) expect(guide).toMatch(rule);
  });
});

// Compared with Toolfolio's setup text on 29/12/2026: the assistant does the work, and knows what an error means.
describe.each(["fr", "en"] as const)("Both guides, in %s", (lang) => {
  it.each([["connect", "tooltrim"], ["connect-stack", "tooltrim-stack"]])("%s: the assistant acts after agreement, checks, and knows what to do when stuck", (file, name) => {
    const guide = readFileSync(`public/${lang}/agents/${file}.md`, "utf8");
    expect(guide).toMatch(lang === "fr" ? /accord[^\n]*Ensuite, fais toi-même/ : /agreement[^\n]*Then do everything/);
    expect(guide).toContain(`\`claude mcp get ${name}\``);
    expect(guide).toContain(lang === "fr" ? "## Si ça bloque" : "## If it gets stuck");
  });
});

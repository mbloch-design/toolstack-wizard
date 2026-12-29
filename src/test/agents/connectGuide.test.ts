import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CONNECT_ADDRESS, CONNECT_HOWTO, CONNECT_LINE } from "@/data/agents/connectGuide";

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

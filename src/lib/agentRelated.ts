import { shownSkills, type McpCard, type SkillCard } from "./agents";

/*
 * « D'autres serveurs MCP » and « D'autres skills », the three cards at the foot of a sheet (26/12/2026). Before, a sheet
 * without neighbours in its category offered the same first picks as every other: Notion, Slack and Stripe had 72 links
 * each while 29 skills had none. Now the closest first, each list turning from the sheet itself, so that every sheet is
 * offered by the ones before it. Pure, and the same on the server and in the browser.
 */
const FIRST_SERVERS = ["notion-mcp", "stripe-mcp", "slack-mcp", "canva-mcp", "hubspot-mcp", "google-analytics-mcp"];

/** The items after `slug`, then the ones before it: a ring, so the last leads back to the first. */
export function ringAfter<T extends { slug: string }>(items: T[], slug: string): T[] {
  const at = items.findIndex((item) => item.slug === slug);
  return at < 0 ? items : [...items.slice(at + 1), ...items.slice(0, at)];
}

const firstThree = <T extends { slug: string }>(pool: T[], slug: string) =>
  [...new Map(pool.filter((item) => item.slug !== slug).map((item) => [item.slug, item])).values()].slice(0, 3);

const picks = (servers: McpCard[]) => FIRST_SERVERS.map((slug) => servers.find((server) => server.slug === slug)).filter((server): server is McpCard => !!server);

/** Under a server: its category, then the usual first picks. */
export const serversNearServer = (servers: McpCard[], server: { slug: string; category: string | null }) =>
  firstThree([...ringAfter(servers.filter((other) => other.category === server.category), server.slug), ...picks(servers)], server.slug);

/** Under a skill: the servers of its own tool, those of its category, then the usual first picks. */
export const serversNearSkill = (servers: McpCard[], skill: { host_tool: string; category: string | null }) =>
  firstThree([...servers.filter((server) => server.host_tool === skill.host_tool), ...servers.filter((server) => server.category === skill.category), ...picks(servers)], "");

/** Under a server: only skills anyone can use (step 5, 17/11), its own tool's first, then its category's. */
export function skillsNearServer(skills: SkillCard[], server: { host_tool: string; category: string | null }) {
  const shown = shownSkills(skills);
  return firstThree([...shown.filter((skill) => skill.host_tool === server.host_tool), ...shown.filter((skill) => skill.category === server.category), ...shown], "");
}

/** Under a skill: the same tool's skills for the same readers (everyone, or developers), its category's, then the first picks. */
export function skillsNearSkill(skills: SkillCard[], skill: SkillCard) {
  const audience = (other: SkillCard) => (other as { listed?: boolean }).listed !== false;
  const own = skills.filter((other) => other.host_tool === skill.host_tool && audience(other) === audience(skill));
  const shown = shownSkills(skills);
  return firstThree([
    ...ringAfter(own.filter((other) => other.category === skill.category), skill.slug),
    ...ringAfter(own, skill.slug),
    ...shown.filter((other) => other.category === skill.category), ...shown,
  ], skill.slug);
}

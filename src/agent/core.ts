// The site's agent tools. One implementation behind two doors: WebMCP in the browser (webmcp.ts) and the
// MCP endpoint at /mcp (src/server/mcp.ts). Every answer comes from /agent-index.json and the Markdown copy
// of each page, both written from the built pages by scripts/generate-agent-files.mjs.
export interface AgentPage {
  path: string;
  title: string;
  type: string;
  summary: string;
  updated: string | null;
  headings: string[];
}
export interface AgentPublisher {
  owner: string;
  version: string;
  downloads: number;
  license: string | null;
  clawhubReview: string | null;
  requires: string[];
  caveats: string[];
}
export interface AgentSkill {
  slug: string;
  name: string;
  path: string;
  checked: string;
  publishers: AgentPublisher[];
}
export interface AgentIndex {
  site: string;
  release: { fetched: string; stable: { version: string; date: string }; beta?: { version: string; date: string } | null };
  pages: AgentPage[];
  skills: AgentSkill[];
}
export interface AgentSource {
  index(): Promise<AgentIndex>;
  /** Markdown of a page; `path` is always one listed in the index. */
  page(path: string): Promise<string>;
}

/** A problem with the arguments that the calling agent can fix; the message is written for it. */
export class ToolInputError extends Error {}

const STOP = new Set("a after an and any are be before best can do does for from how i in is it my of on or own should some the this to use what when which with you your openclaw skill skills".split(" "));
const words = (s: string) => s.toLowerCase().match(/[a-z0-9]+/g) ?? [];
const stem = (w: string) => (w.length > 3 ? w.replace(/(ing|ers|er|ed|es|s|e)$/, "") : w);
/** Different words readers use for the same job; each maps to one key. */
const SAME = [["check", "audit", "verify", "vet", "review", "inspect"], ["safe", "security", "secure", "risk", "malicious"], ["create", "build", "write", "make"], ["version", "release", "update", "latest"], ["difference", "vs", "versus", "compare", "comparison"]];
const KEY = new Map(SAME.flatMap((group) => group.map((w) => [stem(w), stem(group[0])] as const)));
const keys = (s: string) => new Set(words(s).map((w) => KEY.get(stem(w)) ?? stem(w)));

const text = (args: Record<string, unknown>, key: string, example: string) => {
  const value = args[key];
  if (typeof value !== "string" || !value.trim()) throw new ToolInputError(`"${key}" must be a non-empty string, for example: ${example}`);
  return value.trim().slice(0, 300);
};

export function searchPages(pages: AgentPage[], query: string, limit = 5) {
  const all = words(query);
  const pairs = all.slice(1).map((w, i) => ` ${all[i]} ${w} `);
  const useful = all.filter((w) => !STOP.has(w));
  const terms = [...keys((useful.length ? useful : all).join(" "))];
  const docs = pages.map((page) => ({
    page,
    title: keys(`${page.title} ${page.path}`),
    phrase: ` ${words(page.path).join(" ")} | ${words(page.title).join(" ")} `,
    summary: keys(page.summary),
    headings: keys(page.headings.join(" ")),
  }));
  // A word that few pages use says more about what the reader wants than one that most pages use.
  const weight = new Map(terms.map((t) => {
    const n = docs.filter((d) => d.title.has(t) || d.summary.has(t) || d.headings.has(t)).length;
    return [t, Math.log(1 + docs.length / (1 + n))];
  }));
  return docs
    .map(({ page, title, phrase, summary, headings }) => {
      // Words standing together as the reader typed them ("skill md", "what is") mark the page about exactly that.
      let score = pairs.filter((pair) => phrase.includes(pair)).length * 3;
      for (const t of terms) score += weight.get(t)! * ((title.has(t) ? 5 : 0) + (summary.has(t) ? 2 : 0) + (headings.has(t) ? 1 : 0));
      // The question is answered by a guide; our paid product and the homepage only come first when nothing else fits.
      return { page, score: page.type === "product" || page.path === "/" ? score / 3 : score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.page.path.localeCompare(b.page.path))
    .slice(0, limit)
    .map((r) => r.page);
}

const pathOf = (value: string, site: string) => {
  let path: string;
  try {
    const url = new URL(value, site);
    if (url.origin !== new URL(site).origin) throw new Error();
    path = url.pathname;
  } catch {
    throw new ToolInputError(`"path" must be a page of ${site}`);
  }
  path = path.replace(/index\.(md|html)$/, "");
  return path.endsWith("/") ? path : `${path}/`;
};

export async function runTool(name: string, args: Record<string, unknown>, source: AgentSource): Promise<Record<string, unknown>> {
  const index = await source.index();
  const url = (path: string) => `${index.site}${path}`;

  switch (name) {
    case "search_openclaw_guides": {
      const query = text(args, "query", "audit a SKILL.md");
      const limit = args.limit ?? 5;
      if (!Number.isInteger(limit) || (limit as number) < 1 || (limit as number) > 10) throw new ToolInputError('"limit" must be a whole number from 1 to 10');
      const results = searchPages(index.pages, query, limit as number).map((p) => ({
        title: p.title, url: url(p.path), type: p.type, summary: p.summary, updated: p.updated,
      }));
      return results.length ? { results } : { results, note: "No page matches. Try fewer or more general words." };
    }
    case "read_openclaw_guide": {
      const path = pathOf(text(args, "path", "/articles/how-to-audit-skill-md/"), index.site);
      const page = index.pages.find((p) => p.path === path);
      if (!page) throw new ToolInputError(`No page at ${path}. Find the right path with search_openclaw_guides.`);
      return { url: url(path), title: page.title, updated: page.updated, markdown: await source.page(path) };
    }
    case "check_openclaw_skill": {
      const input = text(args, "skill", "pdf-generator");
      const [, owner, rest] = input.match(/^@([^/\s]+)\/(.+)$/) ?? [null, null, input];
      const slug = rest!.toLowerCase().replace(/[\s_]+/g, "-").replace(/[^a-z0-9.-]/g, "");
      if (!slug) throw new ToolInputError('"skill" must be a skill name, for example: pdf-generator');
      const skill = index.skills.find((s) => s.slug === slug || s.name.toLowerCase().replace(/\s+/g, "-") === slug);
      const safeOwner = owner?.replace(/[^A-Za-z0-9._-]/g, "");
      if (!skill) {
        return {
          skill: slug,
          covered: false,
          note: "This site has not checked this skill, so it cannot say who publishes it or whether it is safe. Check it with the commands below.",
          commands: [`openclaw skills search "${slug}"`, `openclaw skills verify @${safeOwner || "owner"}/${slug}`],
          guide: url("/articles/how-to-audit-skill-md/"),
        };
      }
      const known = safeOwner ? skill.publishers.some((p) => p.owner.toLowerCase() === safeOwner.toLowerCase()) : true;
      return {
        skill: skill.slug,
        covered: true,
        url: url(skill.path),
        checked: skill.checked,
        note: [
          known ? "" : `@${safeOwner} is not among the publishers recorded for this name.`,
          skill.publishers.length > 1 ? `${skill.publishers.length} publishers share this name: always include the owner.` : "",
          "ClawHub registry data on the date shown. We have not run this skill; read its SKILL.md before installing.",
        ].filter(Boolean).join(" "),
        publishers: skill.publishers.map((p) => ({
          ...p,
          verify: `openclaw skills verify @${p.owner}/${skill.slug}`,
          install: `openclaw skills install @${p.owner}/${skill.slug}`,
        })),
      };
    }
    case "get_openclaw_version": {
      const { stable, beta, fetched } = index.release;
      return { stable, beta: beta ?? null, checked: fetched, history: url("/versions/"), source: "https://github.com/openclaw/openclaw/releases" };
    }
    default:
      throw new ToolInputError(`Unknown tool: ${name.slice(0, 80)}`);
  }
}

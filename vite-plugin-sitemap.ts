import type { Plugin } from "vite";
import { skills, categories } from "./src/data/skills";
import { articles } from "./src/data/articles";
import { tutorials } from "./src/data/tutorials";
import { glossaryEntries } from "./src/data/glossary";
import { GLOSSARY_UPDATED } from "./src/data/glossaryMeta";
import { liveIntentHubs as intentHubs } from "./src/data/intentHubs";
import categoryGuides from "./src/data/categoryGuides.json";
import latestRelease from "./src/data/latestRelease.json";
import installGuide from "./src/data/installGuide.json";
import about from "./src/data/about.json";
import checkPage from "./src/data/checkPage.json";

const BASE_URL = "https://openclaw-skillshub.com";

interface SitemapEntry {
  loc: string;
  lastmod?: string;
  changefreq: string;
  priority: number;
}

// Date each page's content last changed. Pages built from dated data use that data; the rest are
// set by hand here and must be bumped when their copy changes (never the build date: search
// engines and AI grounding use lastmod, and a date that always says "today" gets ignored).
const STATIC_LASTMOD: Record<string, string> = {
  "/check/": checkPage.updated,
  "/skills/compare/": "2026-12-22",
  "/privacy/": "2026-12-20",
  "/terms/": "2026-12-20",
  "/methodology/": "2026-12-20",
  "/pro-bundle/": "2026-12-22",
};
const GLOSSARY_LASTMOD = GLOSSARY_UPDATED; // shared with the visible date on glossary pages

const latest = (dates: (string | undefined)[]) => dates.filter(Boolean).sort().pop();

function buildEntries(): SitemapEntry[] {
  const entries: SitemapEntry[] = [
    { loc: "/", changefreq: "daily", priority: 1.0 },
    { loc: "/skills/", changefreq: "daily", priority: 0.9 },
    { loc: "/check/", changefreq: "weekly", priority: 0.9 },
    { loc: "/skills/compare/", changefreq: "weekly", priority: 0.7 },
    { loc: "/articles/", changefreq: "weekly", priority: 0.8 },
    { loc: "/tutorials/", changefreq: "weekly", priority: 0.8 },
    { loc: "/glossary/", changefreq: "weekly", priority: 0.8 },
    { loc: "/privacy/", changefreq: "monthly", priority: 0.3 },
    { loc: "/terms/", changefreq: "monthly", priority: 0.3 },
    { loc: "/install/", changefreq: "weekly", priority: 0.7 },
    { loc: "/versions/", changefreq: "weekly", priority: 0.6 },
    { loc: "/methodology/", changefreq: "monthly", priority: 0.5 },
    { loc: "/about/", changefreq: "monthly", priority: 0.4 },
    { loc: "/pro-bundle/", changefreq: "monthly", priority: 0.5 },
  ];

  categories.forEach((cat) => {
    entries.push({
      loc: `/skills/${cat.slug}/`,
      changefreq: "weekly",
      priority: 0.7,
    });
  });

  // S1 (2026-11): only skill pages rebuilt from ClawHub registry data are listed;
  // the rest stay noindex until rebuilt the same way.
  skills.filter((skill) => skill.registry).forEach((skill: (typeof skills)[number]) => {
    entries.push({
      loc: `/skills/${skill.categorySlug}/${skill.slug}/`,
      lastmod: skill.lastUpdated,
      changefreq: "weekly",
      priority: 0.8,
    });
  });

  intentHubs.forEach((hub) => {
    entries.push({
      loc: `/use-cases/${hub.slug}/`,
      changefreq: "weekly",
      priority: 0.8,
    });
  });

  articles.forEach((article) => {
    entries.push({
      loc: `/articles/${article.slug}/`,
      lastmod: article.updatedDate,
      changefreq: "monthly",
      priority: 0.7,
    });
  });

  tutorials.forEach((tutorial) => {
    entries.push({
      loc: `/tutorials/${tutorial.slug}/`,
      lastmod: tutorial.updatedDate,
      changefreq: "monthly",
      priority: 0.7,
    });
  });

  glossaryEntries.forEach((entry) => {
    entries.push({
      loc: `/glossary/${entry.slug}/`,
      lastmod: GLOSSARY_LASTMOD,
      changefreq: "monthly",
      priority: 0.7,
    });
  });

  const dateOf = (loc: string) => entries.find((e) => e.loc === loc)?.lastmod;
  const articleDates = articles.map((a) => a.updatedDate);
  const registryDates = skills.filter((s) => s.registry).map((s) => s.lastUpdated);
  const guideDate = (slug: string) => dateOf((categoryGuides as Record<string, { path: string }>)[slug]?.path ?? "");
  const derived: Record<string, string | undefined> = {
    ...STATIC_LASTMOD,
    "/install/": installGuide.checked,
    "/versions/": latestRelease.fetched,
    "/about/": about.updated,
    "/articles/": latest(articleDates),
    "/tutorials/": latest(tutorials.map((t) => t.updatedDate)),
    "/glossary/": GLOSSARY_LASTMOD,
  };
  categories.forEach((cat) => {
    derived[`/skills/${cat.slug}/`] = latest([guideDate(cat.slug), ...skills.filter((s) => s.registry && s.categorySlug === cat.slug).map((s) => s.lastUpdated)]);
  });
  derived["/skills/"] = latest([...registryDates, ...categories.map((c) => derived[`/skills/${c.slug}/`])]);
  derived["/"] = latest([...articleDates, derived["/skills/"], about.updated, STATIC_LASTMOD["/pro-bundle/"]]);
  for (const e of entries) e.lastmod ??= derived[e.loc];
  const missing = entries.filter((e) => !e.lastmod).map((e) => e.loc);
  if (missing.length) throw new Error(`[Sitemap] no lastmod for: ${missing.join(", ")}`);

  return entries;
}

function toXML(entries: SitemapEntry[]): string {
  const urls = entries
    .map(
      (e) =>
        `  <url>\n    <loc>${BASE_URL}${e.loc}</loc>${e.lastmod ? `\n    <lastmod>${e.lastmod}</lastmod>` : ""}\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
}

export default function sitemapPlugin(): Plugin {
  return {
    name: "vite-plugin-sitemap",
    apply: "build",
    generateBundle(_options: unknown, bundle: Record<string, unknown>) {
      const entries = buildEntries();
      const xml = toXML(entries);
      (bundle as Record<string, unknown>)["sitemap.xml"] = {
        type: "asset",
        fileName: "sitemap.xml",
        source: xml,
        name: undefined,
        needsCodeReference: false,
      };
      console.log(`[Sitemap] Generated sitemap.xml with ${entries.length} URLs`);
    },
  } as unknown as Plugin;
}

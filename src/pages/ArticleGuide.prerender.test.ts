import { it, expect } from "vitest";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

type Guide = { keyTakeaways?: string[] };
type Section = { heading: string; table?: { rows: string[][] } };
type Article = { slug: string; guide?: Guide; sections: Section[] };

// Guide articles (the December 2026 rewrites) must give crawlers the same answer blocks visitors see.
it("prerenders guide articles with takeaways, tables, FAQ questions and only resolvable internal links", () => {
  const fixture = mkdtempSync(join(tmpdir(), "openclaw-guide-prerender-"));
  try {
    for (const d of ["scripts", "dist", "src/data"]) mkdirSync(join(fixture, d), { recursive: true });
    copyFileSync("scripts/prerender.mjs", join(fixture, "scripts/prerender.mjs"));
    copyFileSync(".prerender-data.json", join(fixture, ".prerender-data.json"));
    copyFileSync("src/data/proBundleStats.json", join(fixture, "src/data/proBundleStats.json"));
    copyFileSync("src/data/homepage.json", join(fixture, "src/data/homepage.json"));
    copyFileSync("src/data/latestRelease.json", join(fixture, "src/data/latestRelease.json"));
    copyFileSync("src/data/installGuide.json", join(fixture, "src/data/installGuide.json"));
    copyFileSync("src/data/openclawReleases.json", join(fixture, "src/data/openclawReleases.json"));
    copyFileSync("src/data/versionsGuide.json", join(fixture, "src/data/versionsGuide.json"));
    copyFileSync("src/data/about.json", join(fixture, "src/data/about.json"));
    for (const f of ["checkPage", "comparePage"]) copyFileSync(`src/data/${f}.json`, join(fixture, `src/data/${f}.json`));
    copyFileSync("index.html", join(fixture, "dist/index.html"));
    execFileSync(process.execPath, [join(fixture, "scripts/prerender.mjs")], { cwd: fixture, timeout: 60000, env: { ...process.env, PRO_BUNDLE_LIVE: "" } });
    const guides = (JSON.parse(readFileSync(".prerender-data.json", "utf8")) as { articles: Article[] }).articles.filter(a => a.guide);
    expect(guides.length).toBeGreaterThanOrEqual(10);
    for (const a of guides) {
      const html = readFileSync(join(fixture, "dist/articles", a.slug, "index.html"), "utf8");
      const body = html.split('<div class="prerendered-content">')[1] ?? "";
      // Code blocks are verbatim (a SKILL.md template may contain backticks); check everything else.
      const text = body.replace(/<pre[\s\S]*?<\/pre>/g, " ").replace(/<[^>]+>/g, " ");
      if (a.guide?.keyTakeaways) expect(body, `${a.slug}: takeaways`).toContain('<ul class="tl-dr">');
      expect((body.match(/<table>/g) ?? []).length, `${a.slug}: tables`).toBe(a.sections.filter(s => s.table).length);
      expect(html, `${a.slug}: FAQPage schema`).toContain('"@type":"FAQPage"');
      expect(text, `${a.slug}: leaked markup`).not.toMatch(/\*\*|\[\[|`/);
      for (const [, href] of body.matchAll(/href="(\/[^"#?]*)"/g)) {
        expect(existsSync(join(fixture, "dist", href, "index.html")) || href === "/", `${a.slug}: dead link ${href}`).toBe(true);
      }
    }
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
}, 120000);

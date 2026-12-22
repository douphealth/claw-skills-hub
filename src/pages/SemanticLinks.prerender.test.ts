import { it, expect } from "vitest";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import semantic from "@/data/semanticLinks.json";
import merged from "@/data/mergedPages.json";

type Entry = { cluster: string; pillar: string; related: { path: string; title: string }[] };
const pages = semantic.pages as Record<string, Entry>;

// The "Related reading" links come from the MiniLM + BGE semantic audit (semantic-audit/scripts/06_links.py).
// Crawlers must see them, every target must exist, and every topic cluster must stay one connected piece:
// if a page, link or cluster breaks, this test says which.
it("prerenders semantic related links that keep every topic cluster connected", () => {
  const fixture = mkdtempSync(join(tmpdir(), "openclaw-semantic-prerender-"));
  try {
    for (const d of ["scripts", "dist", "src/data"]) mkdirSync(join(fixture, d), { recursive: true });
    copyFileSync("scripts/prerender.mjs", join(fixture, "scripts/prerender.mjs"));
    copyFileSync(".prerender-data.json", join(fixture, ".prerender-data.json"));
    for (const f of ["proBundleStats", "homepage", "latestRelease", "installGuide", "openclawReleases", "versionsGuide", "semanticLinks", "about", "checkPage", "comparePage"]) {
      copyFileSync(`src/data/${f}.json`, join(fixture, `src/data/${f}.json`));
    }
    copyFileSync("index.html", join(fixture, "dist/index.html"));
    execFileSync(process.execPath, [join(fixture, "scripts/prerender.mjs")], { cwd: fixture, timeout: 60000, env: { ...process.env, PRO_BUNDLE_LIVE: "" } });

    const file = (p: string) => join(fixture, "dist", p, "index.html");
    const body = (p: string) => readFileSync(file(p), "utf8").split('<div class="prerendered-content">')[1] ?? "";
    const links = new Map<string, Set<string>>();
    for (const [path, entry] of Object.entries(pages)) {
      expect(existsSync(file(path)), `${path}: page missing from the build`).toBe(true);
      const html = body(path);
      expect(html, `${path}: related block`).toContain('<section aria-label="Related reading">');
      const hrefs = new Set([...html.matchAll(/href="(\/[^"#?]*)"/g)].map(m => m[1]));
      links.set(path, hrefs);
      for (const r of entry.related) {
        expect(hrefs.has(r.path), `${path}: missing related link ${r.path}`).toBe(true);
        expect(existsSync(file(r.path)), `${path}: related link ${r.path} is not a built page`).toBe(true);
        expect(r.path in merged, `${path}: links to merged page ${r.path}`).toBe(false);
      }
    }
    // each cluster: undirected graph of body links between its members must be connected
    const clusters = new Map<string, string[]>();
    for (const [path, e] of Object.entries(pages)) clusters.set(e.cluster, [...(clusters.get(e.cluster) ?? []), path]);
    for (const [name, members] of clusters) {
      const set = new Set(members);
      const adj = new Map(members.map(m => [m, new Set<string>()]));
      for (const a of members) for (const b of links.get(a) ?? []) if (set.has(b)) { adj.get(a)!.add(b); adj.get(b)!.add(a); }
      const seen = new Set([members[0]]); const queue = [members[0]];
      while (queue.length) for (const n of adj.get(queue.pop()!)!) if (!seen.has(n)) { seen.add(n); queue.push(n); }
      expect(members.filter(m => !seen.has(m)), `cluster ${name} is broken; cut off`).toEqual([]);
    }
    // merged pages are gone from the build and 301 to their keeper
    const redirects = readFileSync("public/_redirects", "utf8");
    for (const [from, to] of Object.entries(merged as Record<string, string>)) {
      expect(existsSync(file(from)), `${from}: merged page still built`).toBe(false);
      expect(redirects, `${from}: 301`).toContain(`${from} ${to} 301`);
    }
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
}, 120000);

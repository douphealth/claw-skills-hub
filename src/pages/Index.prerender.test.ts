import { it, expect } from "vitest";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import homepage from "@/data/homepage.json";

const renderRoute = (route = "") => {
  const fixture = mkdtempSync(join(tmpdir(), "openclaw-home-prerender-"));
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
    execFileSync(process.execPath, [join(fixture, "scripts/prerender.mjs")], { cwd: fixture, timeout: 60000 });
    return readFileSync(join(fixture, "dist", route, "index.html"), "utf8");
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
};

it("prerenders an honest homepage with one set of site schema and links only to indexable skill pages", () => {
  const html = renderRoute();
  expect(html).toContain(`<title>${homepage.title}</title>`);
  expect(html).toContain('<link rel="canonical" href="https://openclaw-skillshub.com/"');

  const blocks = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap((m) => [JSON.parse(m[1])].flat())
    .flatMap((b) => b["@graph"] ?? [b]);
  const types = blocks.map((b) => b["@type"]);
  // One Organization and one WebSite for the whole site, declared with @id; page schema refers to them.
  expect(types.filter((t) => t === "WebSite")).toHaveLength(1);
  expect(types.filter((t) => t === "Organization")).toHaveLength(1);
  const org = blocks.find((b) => b["@type"] === "Organization");
  expect(org["@id"]).toBe("https://openclaw-skillshub.com/#organization");
  expect(org.name).toBe("OpenClaw Skills Hub");
  expect(html).not.toContain("SearchAction");
  expect(types).toContain("FAQPage");
  const faq = blocks.find((b) => b["@type"] === "FAQPage");
  expect(faq.mainEntity).toHaveLength(homepage.faqs.length);

  for (const claim of ["Trust Score", "5,705", "aggregateRating", "ratingValue", "Top verified", "foundingDate", "npx clawhub@latest install"]) {
    expect(html).not.toContain(claim);
  }
  // Every skill detail page linked from the homepage is one rebuilt from registry data (indexable).
  const skillLinks = [...html.matchAll(/href="\/skills\/[a-z-]+\/([a-z-]+)\/"/g)].map((m) => m[1]);
  expect(skillLinks.length).toBeGreaterThan(0);
  for (const slug of skillLinks) {
    expect(["pdf-generator", "github-manager", "deep-research", "knowledge-graph", "llm-router", "social-media-manager", "data-pipeline", "logseq-bridge", "vision-analyzer", "vercel-deploy"]).toContain(slug);
  }
  expect(html).toContain('href="/pro-bundle/"');
  expect(html).toContain("not affiliated with ClawHub");
}, 120000);

it("prerenders /methodology/ as sources-and-limits, with the Trust Score formula retired", () => {
  const html = renderRoute("methodology");
  expect(html).toContain("<title>How We Check OpenClaw Skills: Sources and Limits</title>");
  expect(html).toContain('<link rel="canonical" href="https://openclaw-skillshub.com/methodology/"');
  expect(html).toContain("The Trust Score has been retired");
  expect(html).toContain("openclaw skills install @owner/slug");
  for (const gone of ["normalised against a 60-point maximum", "Trust Score Methodology", "aggregateRating", "ratingValue", "5,705"]) {
    expect(html).not.toContain(gone);
  }
  const types = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap((m) => [JSON.parse(m[1])].flat()).map((b) => b["@type"]);
  expect(types).toContain("FAQPage");
  expect(types).not.toContain("Review");
}, 120000);

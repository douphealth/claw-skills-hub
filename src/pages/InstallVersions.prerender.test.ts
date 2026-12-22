import { it, expect } from "vitest";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import releases from "@/data/openclawReleases.json";

const DATA = ["proBundleStats", "homepage", "latestRelease", "installGuide", "openclawReleases", "versionsGuide", "about", "checkPage", "comparePage"];

/** Prerender into a scratch folder, then run the trailing-slash redirect step on it. */
const build = () => {
  const fixture = mkdtempSync(join(tmpdir(), "openclaw-install-prerender-"));
  for (const d of ["scripts", "dist", "src/data"]) mkdirSync(join(fixture, d), { recursive: true });
  copyFileSync("scripts/prerender.mjs", join(fixture, "scripts/prerender.mjs"));
  copyFileSync("scripts/generate-slash-redirects.mjs", join(fixture, "scripts/generate-slash-redirects.mjs"));
  copyFileSync(".prerender-data.json", join(fixture, ".prerender-data.json"));
  for (const n of DATA) copyFileSync(`src/data/${n}.json`, join(fixture, `src/data/${n}.json`));
  copyFileSync("index.html", join(fixture, "dist/index.html"));
  writeFileSync(join(fixture, "dist/_redirects"), "/pro /pro-bundle/ 301\n");
  execFileSync(process.execPath, [join(fixture, "scripts/prerender.mjs")], { cwd: fixture, timeout: 60000 });
  execFileSync(process.execPath, [join(fixture, "scripts/generate-slash-redirects.mjs")], { cwd: fixture, timeout: 60000 });
  const read = (p: string) => readFileSync(join(fixture, "dist", p), "utf8");
  return { fixture, read };
};

it("prerenders /install/ and /versions/ with official commands and real releases, and 301s slashless URLs", () => {
  const { fixture, read } = build();
  try {
    const install = read("install/index.html");
    // Official command and the safety steps are in the crawlable HTML.
    expect(install).toContain("openclaw skills install @owner/slug");
    expect(install).toContain("openclaw skills verify @owner/slug");
    expect(install).toContain("clawhub uninstall @owner/slug");
    // Commands that never existed must not come back.
    for (const gone of ["clawhub init", "npx clawhub@latest install", "5,705"]) expect(install).not.toContain(gone);
    expect(install).toMatch(/"@type":\s*"FAQPage"/);

    const versions = read("versions/index.html");
    const latest = releases.releases.find((r) => r.channel === "stable")!;
    expect(versions).toContain(latest.version);
    expect(versions).toContain(`https://github.com/openclaw/openclaw/releases/tag/v${latest.version}`);
    // The old page invented v0.25–v0.30 releases.
    expect(versions).not.toMatch(/v0\.(2[5-9]|30)\b/);
    expect(versions).toMatch(/"softwareVersion":\s*"\d{4}\.\d+\.\d+"/);

    for (const html of [install, versions]) {
      const title = html.match(/<title>([^<]*)<\/title>/)![1];
      expect(title.length).toBeLessThanOrEqual(62);
    }

    const redirects = read("_redirects");
    expect(redirects.startsWith("/pro /pro-bundle/ 301")).toBe(true); // hand-written rules keep priority
    expect(redirects).toContain("\n/install /install/ 301\n");
    expect(redirects).toContain("\n/versions /versions/ 301\n");
    expect(redirects).toContain("\n/index.html / 301\n");
    expect(existsSync(join(fixture, "dist/install/index.html"))).toBe(true);
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
}, 120000);

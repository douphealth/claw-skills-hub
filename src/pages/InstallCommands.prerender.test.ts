import { it, expect } from "vitest";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { skills } from "@/data/skills";
import { registryProfiles } from "@/data/skillRegistry";

// Every indexable page must teach the documented install command. The old pages recommended skills from an
// invented catalogue with `npx clawhub@latest install <slug>`; this test names any page where either comes back.
it("indexable pages use documented install commands and no invented skills", () => {
  const fixture = mkdtempSync(join(tmpdir(), "openclaw-install-commands-"));
  try {
    for (const d of ["scripts", "dist", "src/data"]) mkdirSync(join(fixture, d), { recursive: true });
    copyFileSync("scripts/prerender.mjs", join(fixture, "scripts/prerender.mjs"));
    copyFileSync(".prerender-data.json", join(fixture, ".prerender-data.json"));
    for (const f of ["proBundleStats", "homepage", "latestRelease", "installGuide", "openclawReleases", "versionsGuide", "semanticLinks", "about", "checkPage", "comparePage"]) {
      copyFileSync(`src/data/${f}.json`, join(fixture, `src/data/${f}.json`));
    }
    copyFileSync("index.html", join(fixture, "dist/index.html"));
    execFileSync(process.execPath, [join(fixture, "scripts/prerender.mjs")], { cwd: fixture, timeout: 60000, env: { ...process.env, PRO_BUNDLE_LIVE: "" } });

    const invented = new Set(skills.filter((s) => !registryProfiles[s.slug]).map((s) => s.slug));
    // The sitemap comes from the Vite plugin at build time, like .prerender-data.json above.
    const sitemap = readFileSync("dist/sitemap.xml", "utf8");
    const paths = [...sitemap.matchAll(/<loc>https:\/\/openclaw-skillshub\.com([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(paths.length).toBeGreaterThan(50);
    for (const path of paths) {
      const html = readFileSync(join(fixture, "dist", path, "index.html"), "utf8");
      const body = html.split('<div class="prerendered-content">')[1] ?? "";
      // Naming the old command as something to avoid is fine; teaching it with a slug is not.
      expect(body, `${path}: old install command`).not.toMatch(/npx clawhub@latest install @?[a-z0-9.]/);
      for (const m of body.matchAll(/(?:skills install|clawhub install) (@?[a-z0-9-]+\/)?([a-z0-9-]+)/g)) {
        if (!m[1]) expect(invented.has(m[2]), `${path}: installs invented skill "${m[2]}" without an owner`).toBe(false);
      }
    }
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
}, 120000);

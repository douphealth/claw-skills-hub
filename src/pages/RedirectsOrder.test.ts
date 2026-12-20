import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";

// Cloudflare Pages treats every rule after the first dynamic one (* or :name) as dynamic and honours
// only 100 of those, silently ignoring the rest. The build must write all static rules first.
it("writes every static redirect before the dynamic ones, keeping the dynamic rules' order", () => {
  const fixture = mkdtempSync(join(tmpdir(), "openclaw-redirects-order-"));
  try {
    for (const d of ["scripts", "dist/about", "dist/skills/ai-llms"]) mkdirSync(join(fixture, d), { recursive: true });
    copyFileSync("scripts/generate-slash-redirects.mjs", join(fixture, "scripts/generate-slash-redirects.mjs"));
    writeFileSync(join(fixture, "dist/about/index.html"), "<html></html>");
    writeFileSync(join(fixture, "dist/skills/ai-llms/index.html"), "<html></html>");
    writeFileSync(
      join(fixture, "dist/_redirects"),
      "/pro /pro-bundle/ 301\n/compare/* /skills/compare/ 301\n/skills/ai-llms/old /articles/best-ai-llm-skills-openclaw/ 301\n/skills/:category/:skill /skills/:category/:skill/ 301\n",
    );
    execFileSync(process.execPath, [join(fixture, "scripts/generate-slash-redirects.mjs")], { cwd: fixture, timeout: 60000 });

    const rules = readFileSync(join(fixture, "dist/_redirects"), "utf8")
      .split("\n")
      .filter((l) => l.trim() && !l.startsWith("#"))
      .map((l) => l.split(/\s+/)[0]);
    const firstDynamic = rules.findIndex((r) => /[*:]/.test(r));
    expect(rules.slice(firstDynamic).every((r) => /[*:]/.test(r))).toBe(true);
    expect(rules.slice(firstDynamic)).toEqual(["/compare/*", "/skills/:category/:skill"]);
    expect(rules[0]).toBe("/pro");
    expect(rules).toContain("/skills/ai-llms/old");
    expect(rules).toContain("/about");
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
});

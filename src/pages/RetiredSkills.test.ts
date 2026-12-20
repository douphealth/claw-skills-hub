import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import retiredSkills from "@/data/retiredSkills.json";
import { skills } from "@/data/skills";
import { articles } from "@/data/articles";
import { tutorials } from "@/data/tutorials";

// Skill profiles that were never on ClawHub were retired in the Dec 2026 audit. Each old URL must
// keep a one-hop 301 to a live guide, so links and search impressions are not lost to a 404.
it("301s every retired skill profile to a live guide, with and without the trailing slash", () => {
  const rules = new Map(
    readFileSync("public/_redirects", "utf8")
      .split("\n")
      .map((l) => l.trim().split(/\s+/))
      .filter((p) => p.length === 3 && p[2] === "301")
      .map(([from, to]) => [from, to] as const),
  );
  const live = new Set([...articles.map((a) => `/articles/${a.slug}/`), ...tutorials.map((t) => `/tutorials/${t.slug}/`)]);
  const retired = retiredSkills as Record<string, string>;
  expect(Object.keys(retired).length).toBeGreaterThan(0);

  for (const [slug, target] of Object.entries(retired)) {
    expect(live.has(target), `${slug} -> ${target} is not a live guide`).toBe(true);
    const skill = skills.find((s) => s.slug === slug);
    expect(skill?.registry, `${slug} has registry data and should not be retired`).toBeFalsy();
    if (!skill) continue;
    const from = `/skills/${skill.categorySlug}/${slug}`;
    expect(rules.get(from), `${from}`).toBe(target);
    expect(rules.get(`${from}/`), `${from}/`).toBe(target);
  }
});

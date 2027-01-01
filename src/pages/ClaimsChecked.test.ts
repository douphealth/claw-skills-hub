import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { articles } from "@/data/articles";
import { articleInfographics } from "@/data/articleImages";
import { glossaryEntries } from "@/data/glossary";
import { tutorials } from "@/data/tutorials";
import categoryGuides from "@/data/categoryGuides.json";

// Two kinds of claim must not come back: old counts without a date, and superlatives that nobody tested.
type Found = { where: string; text: string };
const texts: Found[] = [];
const collect = (value: unknown, where: string): void => {
  if (typeof value === "string") texts.push({ where, text: value });
  else if (Array.isArray(value)) value.forEach((v, i) => collect(v, `${where}[${(v as { slug?: string })?.slug ?? i}]`));
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) if (k !== "videos") collect(v, `${where}.${k}`);
};
collect(articles, "articles");
collect(glossaryEntries, "glossary");
collect(tutorials, "tutorials");
collect(categoryGuides, "categoryGuides");
collect(articleInfographics, "pictures");
for (const file of ["src/components/ChatWidget.tsx", "supabase/functions/chat-assistant/index.ts", "supabase/functions/send-sequence/index.ts", "scripts/generate-llms-full.mjs", "index.html"]) {
  collect(readFileSync(file, "utf8"), file);
}
const matches = (rx: RegExp) => texts.filter((t) => rx.test(t.text)).map((t) => `${t.where}: ${t.text.match(rx)?.[0]}`);

describe("claims on the site", () => {
  it("has no old star or skill counts", () => {
    expect(matches(/150,000\+|150K\+|5,?700\+?|33,800/i)).toEqual([]);
  });

  it("gives a date with every GitHub star count", () => {
    const stars = texts.filter((t) => /\d[\d,.]*(?:K\+)?\*{0,2} (?:GitHub )?stars\b/i.test(t.text) && /GitHub/i.test(t.text));
    expect(stars.length).toBeGreaterThan(3);
    for (const s of stars) expect(s.text, s.where).toMatch(/\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\b[^.]{0,12}20\d\d/);
    for (const a of articles) for (const s of a.sections) {
      if (!s.table || !/GitHub stars/i.test(JSON.stringify(s.table))) continue;
      expect(`${s.table.caption} ${JSON.stringify(s.table)} ${s.content}`, `${a.slug}: ${s.table.caption}`).toMatch(/20\d\d/);
    }
  });

  it("calls no agent the most secure, the best tested or the largest", () => {
    expect(matches(/most secure (?:agent|alternative|option|framework)|most security-focused|security-audited|(?:significantly|far) more secure|enterprise-grade security|battle-tested|definitive (?:comparison|guide|OpenClaw)|most popular (?:autonomous|OpenClaw)|\bunmatched\b|largest (?:skill|agent|autonomous)|most active community|100x larger/i)).toEqual([]);
  });

  it("names its sources and its limits on every comparison page", () => {
    for (const slug of ["best-openclaw-alternatives", "openclaw-vs-nanoclaw", "openclaw-vs-moltworker", "openclaw-vs-memu", "hermes-agent-vs-openclaw"]) {
      const a = articles.find((x) => x.slug === slug);
      expect((a?.updatedDate ?? "") >= "2026-12-25", `${slug}: date`).toBe(true);
      expect(a?.guide?.sources.length, slug).toBeGreaterThanOrEqual(3);
      expect(JSON.stringify(a), slug).toMatch(/have not (?:tested|measured|run)|did not test/);
      expect(JSON.stringify(a?.sections), slug).toMatch(/About \d{3},000/);
    }
  });

  it("does not present NanoClaw as the tested winner on security", () => {
    const page = articles.find((x) => x.slug === "best-openclaw-alternatives");
    const faq = page?.sections.find((s) => s.heading.startsWith("FAQ"))?.content ?? "";
    expect(faq).toContain("We have not tested them against each other, so we do not name one.");
  });

  it("says in the headline what Moltworker and memU really are", () => {
    // Moltworker runs OpenClaw itself and memU is an add-on, so neither page is a contest between two agents.
    for (const slug of ["openclaw-vs-moltworker", "openclaw-vs-memu"]) {
      const a = articles.find((x) => x.slug === slug);
      expect(`${a?.title} ${a?.metaTitle}`, slug).not.toMatch(/which ai agent|better|serverless agent|local agent/i);
    }
  });

  it("keeps the Nanobot headline until its owner decides", () => {
    expect(articles.find((x) => x.slug === "openclaw-vs-nanobot")?.title).toBe("OpenClaw vs Nanobot: Tiny Codebase, MCP Support, and Full Customization");
  });
});

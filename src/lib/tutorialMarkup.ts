import checkedSkills from "@/data/generated/checkedSkills.json";

const CHECKED = new Set(checkedSkills.map((s) => s.slug));

// Tutorial text: escape, then [[anchor|/path]], **bold**, `code`; blocks of "- " or "1. " lines become lists.
// Keep in sync with mdInline / mdBlocks in scripts/prerender.mjs.

const escapeHtml = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const withTrailingSlash = (path: string): string => {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  const [, base, rest] = path.match(/^([^?#]*)(.*)$/) as RegExpMatchArray;
  if (base.endsWith("/") || /\.[a-z0-9]+$/i.test(base.split("/").pop() ?? "")) return path;
  return `${base}/${rest}`;
};

export const tutorialInline = (t: string): string => escapeHtml(t)
  .replace(/\[\[([^|\]]*)\|([^\]]*)\]\]/g, (_, text: string, path: string) => {
    // Only skills checked against ClawHub have an indexable page; links to the others become text.
    const skill = path.match(/^\/skills\/[^/]+\/([^/]+)\/?$/);
    if (skill && !CHECKED.has(skill[1])) return text;
    return `<a href="${withTrailingSlash(path)}" data-internal="true" class="text-primary hover:underline font-medium">${text}</a>`;
  })
  .replace(/\*\*([^*]+)\*\*/g, '<strong class="text-foreground">$1</strong>')
  .replace(/`([^`]+)`/g, '<code class="rounded bg-muted px-1.5 py-0.5 text-[0.85em] text-foreground">$1</code>');

export type TutorialBlock = { kind: "p"; html: string } | { kind: "ul" | "ol"; items: string[] };

export const tutorialBlocks = (content: string): TutorialBlock[] => content.split("\n\n").map((block) => {
  const lines = block.split("\n").filter((l) => l.trim());
  if (lines.length && lines.every((l) => /^- /.test(l))) return { kind: "ul", items: lines.map((l) => tutorialInline(l.slice(2))) };
  if (lines.length && lines.every((l) => /^\d+\. /.test(l))) return { kind: "ol", items: lines.map((l) => tutorialInline(l.replace(/^\d+\. /, ""))) };
  return { kind: "p", html: tutorialInline(lines.join(" ")) };
});

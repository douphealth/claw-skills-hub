const SMALL = new Set(["a", "an", "and", "for", "how", "in", "is", "my", "of", "on", "the", "to", "with", "do", "i", "openclaw"]);
const clean = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** Scores a search entry from 0 (hide) to 1. Every word counts, in any order; most of them must be there. */
export function searchFilter(value: string, search: string, keywords: string[] = []): number {
  const all = clean(search).split(" ").filter(Boolean);
  if (!all.length) return 1;
  const main = all.filter((w) => !SMALL.has(w));
  const words = main.length ? main : all;
  const name = clean(value).split(" "), extra = clean(keywords.join(" ")).split(" ");
  let score = 0, hits = 0;
  for (const w of words) {
    const inName = name.some((n) => n.startsWith(w) || (w.length > 3 && n.includes(w)));
    if (inName || extra.some((n) => n.startsWith(w))) { hits++; score += inName ? 1 : 0.6; }
  }
  return hits >= Math.max(1, Math.ceil(words.length * 0.6)) ? score / words.length : 0;
}

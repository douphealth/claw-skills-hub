/**
 * Splits the big content modules into what each screen actually needs, so no page
 * downloads the whole site's content:
 *   src/data/generated/articleIndex.json      — article summaries for lists, search, related links
 *   src/data/generated/articles/<slug>.json   — one full article per file (own JS chunk via import.meta.glob)
 *   src/data/generated/tutorialIndex.json     — tutorial summaries for the homepage
 *   src/data/generated/checkedSkills.json     — the ClawHub-checked skills the homepage lists
 * Sources of truth stay in src/data/*.ts; this runs before `vite` (dev, build, test).
 * Output is git-ignored.
 */
import { build } from "esbuild";
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "src/data/generated");

async function load(file) {
  const outfile = path.join(ROOT, `.tmp-split-${path.basename(file, ".ts")}.mjs`);
  await build({
    entryPoints: [path.join(ROOT, file)],
    bundle: true,
    format: "esm",
    platform: "browser",
    outfile,
    alias: { "@": path.join(ROOT, "src") },
    loader: { ".jpg": "empty", ".png": "empty", ".svg": "empty", ".webp": "empty" },
    logLevel: "error",
  });
  try {
    return await import(pathToFileURL(outfile).href + `?t=${Date.now()}`);
  } finally {
    fs.rmSync(outfile, { force: true });
  }
}

const write = (rel, data) => {
  const file = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data));
};

const { articles } = await load("src/data/articles.ts");
const { tutorials } = await load("src/data/tutorials.ts");
const { skills } = await load("src/data/skills.ts");

fs.rmSync(OUT, { recursive: true, force: true });

write(
  "articleIndex.json",
  articles.map((a) => ({
    slug: a.slug,
    title: a.title,
    tag: a.tag,
    readTime: a.readTime,
    heroDescription: a.heroDescription,
    publishedDate: a.publishedDate,
    updatedDate: a.updatedDate,
    skillCount: a.skills.length,
  })),
);
for (const a of articles) write(`articles/${a.slug}.json`, a);

write(
  "tutorialIndex.json",
  tutorials.map((t) => ({ slug: t.slug, title: t.title, heroDescription: t.heroDescription, difficulty: t.difficulty })),
);

write(
  "checkedSkills.json",
  skills
    .filter((s) => s.registry)
    .map((s) => ({
      slug: s.slug,
      name: s.name,
      category: s.category,
      categorySlug: s.categorySlug,
      top: { owner: s.registry.listings[0].owner, downloads: s.registry.listings[0].downloads },
      owners: s.registry.listings.length,
    }))
    .sort((a, b) => b.top.downloads - a.top.downloads),
);

console.log(`✅ Data split: ${articles.length} articles, ${tutorials.length} tutorials, ${skills.filter((s) => s.registry).length} checked skills`);

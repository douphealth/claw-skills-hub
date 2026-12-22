import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const dataPath = path.join(root, ".prerender-data.json");

const fail = (message) => {
  console.error(`❌ ${message}`);
  process.exitCode = 1;
};

const read = (file) => fs.readFileSync(path.join(dist, file), "utf8");
const canonicalFrom = (html) => html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1] ?? "";
const firstH1From = (html) => html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, "").trim() ?? "";

if (!fs.existsSync(dist) || !fs.existsSync(dataPath)) {
  fail("Build output or .prerender-data.json is missing; run npm run build first.");
} else {
  const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));
  const sitemap = read("sitemap.xml");
  const redirects = fs.existsSync(path.join(dist, "_redirects")) ? read("_redirects") : "";
  // Skills without registry data were retired in Dec 2026 and redirect to their category guide.
  const skills = (data.skills ?? []).filter((s) => s.registry);
  const categories = data.categories ?? [];

  for (const skill of skills) {
    const route = `/skills/${skill.categorySlug}/${skill.slug}/`;
    const file = `skills/${skill.categorySlug}/${skill.slug}/index.html`;
    if (!fs.existsSync(path.join(dist, file))) {
      fail(`Missing prerendered skill route: ${route}`);
      continue;
    }
    if (!redirects.includes(`\n${route.slice(0, -1)} ${route} 301`)) fail(`No trailing-slash 301 for ${route}`);

    const html = read(file);
    const canonical = canonicalFrom(html);
    const h1 = firstH1From(html);
    if (canonical !== `https://openclaw-skillshub.com${route}`) {
      fail(`Skill canonical mismatch for ${route}: ${canonical || "missing"}`);
    }
    // Registry-rebuilt skills are indexable and titled "<name> OpenClaw skill";
    // the rest stay noindex and out of the sitemap (see vite-plugin-sitemap.ts).
    const indexable = Boolean(skill.registry);
    const expectedH1 = indexable ? `${skill.name} OpenClaw skill` : skill.name;
    if (h1 !== expectedH1) {
      fail(`Skill H1 mismatch for ${route}: ${h1 || "missing"}`);
    }
    if (html.includes("Install: undefined")) {
      fail(`Skill prerender contains an undefined install command: ${route}`);
    }
    const noindex = /<meta name="robots" content="noindex/i.test(html);
    if (indexable === noindex) {
      fail(`Skill robots mismatch for ${route}: expected ${indexable ? "index" : "noindex"}`);
    }
    const inSitemap = sitemap.includes(`<loc>https://openclaw-skillshub.com${route}</loc>`);
    if (indexable && !inSitemap) {
      fail(`Indexable skill route missing from sitemap: ${route}`);
    }
    if (!indexable && inSitemap) {
      fail(`Noindex skill route listed in sitemap: ${route}`);
    }
    if (sitemap.includes(`<loc>https://openclaw-skillshub.com${route.slice(0, -1)}</loc>`)) {
      fail(`Noncanonical skill URL remains in sitemap: ${route.slice(0, -1)}`);
    }
  }

  for (const category of categories) {
    const route = `/skills/${category.slug}/`;
    const file = `skills/${category.slug}/index.html`;
    if (!fs.existsSync(path.join(dist, file))) {
      fail(`Missing prerendered category route: ${route}`);
      continue;
    }
    if (canonicalFrom(read(file)) !== `https://openclaw-skillshub.com${route}`) {
      fail(`Category canonical mismatch for ${route}`);
    }
  }

  const notFound = read("404.html");
  if (!/<meta name="robots" content="noindex, follow"/i.test(notFound)) {
    fail("dist/404.html is not marked noindex,follow.");
  }

  if (process.exitCode !== 1) {
    console.log(`✅ Canonical route contract verified: ${skills.length} skills, ${categories.length} categories, 404 noindex.`);
  }
}

if (process.exitCode) process.exit(process.exitCode);

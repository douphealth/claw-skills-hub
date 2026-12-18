// Writes src/data/categoryGuides.json: for each skill category, its reviewed guide article's path, title and
// key takeaways. CategoryLanding.tsx reads this small file so category pages do not load the whole article
// bundle; prerender.mjs reads the same articles directly. Run after a build (it reads .prerender-data.json):
//   node scripts/generate-category-guides.mjs
// src/pages/CategoryGuides.test.ts fails when the file is out of date.
import fs from 'fs';
import path from 'path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const data = JSON.parse(fs.readFileSync(path.join(root, '.prerender-data.json'), 'utf-8'));
const out = {};
for (const cat of data.categories) {
  if (!cat.guideSlug) continue;
  const article = data.articles.find((a) => a.slug === cat.guideSlug);
  if (!article) throw new Error(`Category ${cat.slug}: guide article ${cat.guideSlug} not found`);
  out[cat.slug] = { path: `/articles/${article.slug}/`, title: article.title, takeaways: article.guide?.keyTakeaways ?? [] };
}
fs.writeFileSync(path.join(root, 'src/data/categoryGuides.json'), JSON.stringify(out, null, 2) + '\n');
console.log(`✅ Category guides: ${Object.keys(out).length} categories`);

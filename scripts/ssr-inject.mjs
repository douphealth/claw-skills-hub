// Replaces the crawler markup that scripts/prerender.mjs puts in #root with the page as React renders
// it (dist-ssr/entry-server.js, built by `vite build --ssr src/entry-server.tsx`). The browser then
// hydrates that HTML (src/main.tsx) instead of discarding it and rendering the page a second time.
// <head> (title, meta, canonical, JSON-LD, preloads) is left exactly as prerender.mjs wrote it.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// Production React (smaller, faster, no dev-only warnings) for the build-time render.
process.env.NODE_ENV ??= 'production';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SSR_ENTRY = path.join(ROOT, 'dist-ssr', 'entry-server.js');
const OPEN = '<div id="root"><div class="prerendered-content">';

function* htmlFiles(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* htmlFiles(p);
    else if (e.name === 'index.html') yield p;
  }
}

/** Visible text and internal links of a piece of HTML, for the parity check. */
function digest(html) {
  const body = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
  const text = body.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
  const links = new Set([...body.matchAll(/href="(\/[^"#?]*)/g)].map((m) => m[1]));
  const h1 = (body.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1]?.replace(/<[^>]+>/g, '').trim() || '';
  return { words: text ? text.split(' ').length : 0, links, h1 };
}

const { render } = await import(pathToFileURL(SSR_ENTRY).href);
const report = [];
let count = 0;
for (const file of htmlFiles(DIST)) {
  const html = fs.readFileSync(file, 'utf8');
  const start = html.indexOf(OPEN);
  if (start === -1) continue;
  const end = html.lastIndexOf('</div>', html.indexOf('</body>')) + '</div>'.length;
  const rel = path.relative(DIST, path.dirname(file)).split(path.sep).join('/');
  const url = rel ? `/${rel}/` : '/';
  let app;
  try {
    app = await render(url);
  } catch (err) {
    throw new Error(`SSR failed for ${url}: ${err?.stack || err}`);
  }
  const before = digest(html.slice(start, end));
  const after = digest(app);
  const lost = [...before.links].filter((l) => !after.links.has(l));
  const indexable = !/<meta name="robots" content="[^"]*noindex/.test(html);
  const visible = app.replace(/<(pre|code|script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ');
  const leak = visible.match(/\[\[[^\]]*\]\]|\*\*[^*\s][^*]*\*\*/);
  if (indexable && (!after.h1 || leak)) {
    throw new Error(`SSR output for ${url} ${!after.h1 ? 'has no <h1>' : `shows raw markup: ${leak[0].slice(0, 80)}`}`);
  }
  report.push({ url, wordsBefore: before.words, wordsAfter: after.words, h1Before: before.h1, h1After: after.h1, lostLinks: lost });
  fs.writeFileSync(file, html.slice(0, start) + `<div id="root" data-ssr>${app}</div>` + html.slice(end));
  count++;
}

fs.writeFileSync(path.join(ROOT, 'dist-ssr', 'parity.json'), JSON.stringify(report, null, 2));
const problems = report.filter((r) => !r.h1After || r.lostLinks.length || r.wordsAfter < r.wordsBefore * 0.9);
console.log(`[ssr] rendered ${count} pages with React; ${problems.length} need a look (dist-ssr/parity.json)`);
for (const p of problems.slice(0, 40)) {
  console.log(`  ${p.url} words ${p.wordsBefore}->${p.wordsAfter} h1=${JSON.stringify(p.h1After.slice(0, 50))} lost=${p.lostLinks.join(',')}`);
}

// Files for AI agents, written from the finished pages in dist/ so they can never say something the site does not:
//   <page>/index.md               the page as Markdown, linked from its <head>
//   agent-index.json              what the MCP endpoint and the WebMCP tools search (src/agent/core.ts)
//   llms.txt                      the guide index
//   .well-known/ai-catalog.json   agent discovery (ARD / AI Catalog), also served as ard.json
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SITE = 'https://openclaw-skillshub.com';
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

const { server, tools } = readJson('src/agent/tools.json');
const release = readJson('src/data/latestRelease.json');
const homepage = readJson('src/data/homepage.json');
const { skills } = readJson('.prerender-data.json');

// ---------- HTML -> Markdown (only what our own pages use) ----------
const SKIP = new Set(['SCRIPT', 'STYLE', 'SVG', 'BUTTON', 'FORM', 'TEMPLATE', 'IMG', 'NOSCRIPT', 'INPUT', 'IFRAME']);
const BLOCK = new Set(['ADDRESS', 'ARTICLE', 'ASIDE', 'BLOCKQUOTE', 'DD', 'DETAILS', 'DIV', 'DL', 'DT', 'FIGURE', 'FIGCAPTION', 'FOOTER', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'HEADER', 'HR', 'LI', 'MAIN', 'NAV', 'OL', 'P', 'PRE', 'SECTION', 'SUMMARY', 'TABLE', 'UL']);
const skip = (el) => SKIP.has(el.tagName.toUpperCase()) || el.getAttribute('aria-hidden') === 'true';
const tidy = (s) => s.replace(/\s+/g, ' ').replace(/ ([,.;:!?)])/g, '$1').trim();
const absolute = (href) => (href.startsWith('#') ? href : new URL(href, SITE).href);
const hasBlock = (el) => [...el.children].some((c) => !skip(c) && (BLOCK.has(c.tagName) || hasBlock(c)));

function inline(node) {
  if (node.nodeType === 3) return node.data;
  if (node.nodeType !== 1 || skip(node)) return '';
  const inner = [...node.childNodes].map(inline).join('');
  const text = tidy(inner);
  // Neighbouring boxes are separated by layout on the page; keep them apart here too.
  if (!text) return node.tagName === 'BR' ? ' ' : inner;
  const pad = (s) => `${/^\s/.test(inner) ? ' ' : ''}${s}${/\s$/.test(inner) ? ' ' : ''}`;
  switch (node.tagName) {
    case 'A': {
      const href = node.getAttribute('href');
      return href && !href.startsWith('#') ? pad(`[${text}](${absolute(href)})`) : inner;
    }
    case 'CODE': case 'KBD': return pad(`\`${text}\``);
    case 'STRONG': case 'B': return pad(`**${text}**`);
    case 'EM': case 'I': return pad(`*${text}*`);
    default: return node.tagName === 'SPAN' && node.nextElementSibling?.tagName === 'SPAN' && !/\s$/.test(inner) ? `${inner} ` : inner;
  }
}

const cell = (td) => tidy(inline(td)).replace(/\|/g, '\\|');
const indent = (s) => s.replace(/\n/g, '\n  ');

function blocks(el, out) {
  let run = '';
  const flush = () => {
    const text = tidy(run);
    if (text) out.push(text);
    run = '';
  };
  for (const node of el.childNodes) {
    if (node.nodeType === 3) { run += node.data; continue; }
    if (node.nodeType !== 1 || skip(node)) continue;
    const tag = node.tagName;
    if (!BLOCK.has(tag) && !hasBlock(node)) { run += inline(node); continue; }
    flush();
    if (/^H[1-6]$/.test(tag)) {
      const text = tidy(inline(node));
      if (text) out.push(`${'#'.repeat(Number(tag[1]))} ${text}`);
    } else if (tag === 'PRE') {
      out.push(`\`\`\`\n${node.textContent.replace(/\n+$/, '')}\n\`\`\``);
    } else if (tag === 'UL' || tag === 'OL') {
      const items = [...node.children].filter((li) => li.tagName === 'LI').map((li, i) => {
        const parts = [];
        blocks(li, parts);
        return `${tag === 'OL' ? `${i + 1}.` : '-'} ${indent(parts.join('\n'))}`;
      });
      if (items.length) out.push(items.join('\n'));
    } else if (tag === 'TABLE') {
      const rows = [...node.querySelectorAll('tr')].map((tr) => [...tr.children].map(cell));
      if (rows.length) out.push([rows[0], rows[0].map(() => '---'), ...rows.slice(1)].map((r) => `| ${r.join(' | ')} |`).join('\n'));
    } else if (tag === 'DL') {
      const terms = [...node.querySelectorAll('dt')].map((dt) => {
        const dd = dt.nextElementSibling ?? dt.previousElementSibling;
        return `- **${tidy(inline(dt))}**: ${dd ? tidy(inline(dd)) : ''}`;
      });
      if (terms.length) out.push(terms.join('\n'));
    } else if (tag === 'BLOCKQUOTE') {
      const parts = [];
      blocks(node, parts);
      out.push(parts.join('\n\n').replace(/^/gm, '> '));
    } else if (tag === 'A') {
      // A card: the whole box is one link.
      const heading = node.querySelector('h2,h3,h4,p');
      const title = tidy(inline(heading ?? node));
      const rest = [];
      blocks(node, rest);
      const detail = rest.map((r) => r.replace(/^#+ /, '')).filter((r) => r !== title).join(' · ');
      out.push(`- [${title}](${absolute(node.getAttribute('href') ?? '/')})${detail ? `: ${detail}` : ''}`);
    } else {
      blocks(node, out);
    }
  }
  flush();
}

const toMarkdown = (main) => {
  const out = [];
  blocks(main, out);
  // Consecutive cards form one list.
  return out.reduce((s, b) => s + (s ? (b.startsWith('- [') && /(^|\n)- \[[^\n]*$/.test(s) ? '\n' : '\n\n') : '') + b, '');
};

// ---------- pages ----------
const typeOf = (p) => {
  if (/^\/articles\/.+/.test(p)) return 'article';
  if (/^\/tutorials\/.+/.test(p)) return 'tutorial';
  if (/^\/glossary\/.+/.test(p)) return 'definition';
  if (/^\/skills\/[^/]+\/[^/]+\/$/.test(p)) return 'skill';
  if (p === '/pro-bundle/') return 'product';
  return 'page';
};

const sitemap = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({
  path: new URL(m[1].match(/<loc>(.*?)<\/loc>/)[1]).pathname,
  updated: m[1].match(/<lastmod>(.*?)<\/lastmod>/)?.[1] ?? null,
}));

const pages = [];
for (const { path: route, updated } of entries) {
  const file = path.join(DIST, route, 'index.html');
  const html = fs.readFileSync(file, 'utf8');
  // Scripts and icons carry no text; dropping them first makes parsing several times faster.
  const { window } = new JSDOM(html.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, ''));
  const { document } = window;
  const main = document.querySelector('main');
  const title = tidy(document.querySelector('h1')?.textContent ?? '');
  if (!main || !title) throw new Error(`${route} has no <main> or <h1>: agents could not read it`);
  const summary = document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '';
  const seoTitle = tidy(document.title).replace(/ [|·—-] (OpenClaw Skills Hub|ClawSkills)$/, '');
  const markdown = toMarkdown(main);
  const words = markdown.split(/\s+/).length;
  if (words < 25) throw new Error(`${route}: only ${words} words of Markdown`);
  const front = ['---', `title: ${JSON.stringify(seoTitle)}`, `url: ${SITE}${route}`, `description: ${JSON.stringify(summary)}`, ...(updated ? [`updated: ${updated}`] : []), 'publisher: OpenClaw Skills Hub (independent; not affiliated with ClawHub or OpenClaw)', '---'];
  fs.writeFileSync(path.join(path.dirname(file), 'index.md'), `${front.join('\n')}\n\n${markdown}\n`);
  if (!html.includes('type="text/markdown"')) {
    fs.writeFileSync(file, html.replace('</head>', `<link rel="alternate" type="text/markdown" href="${route}index.md" />\n</head>`));
  }
  pages.push({
    path: route, title: seoTitle, type: typeOf(route), summary, updated,
    headings: [...main.querySelectorAll('h2, h3')].map((h) => tidy(h.textContent)).filter(Boolean).slice(0, 30),
  });
  window.close();
}

// ---------- agent-index.json ----------
const agentSkills = skills.filter((s) => s.registry).map((s) => ({
  slug: s.slug,
  name: s.name,
  path: `/skills/${s.categorySlug}/${s.slug}/`,
  checked: s.registry.checked,
  publishers: s.registry.listings.map((l) => ({
    owner: l.owner, version: l.version, downloads: l.downloads, license: l.license,
    clawhubReview: l.reviewVerdict, requires: l.requires, caveats: l.caveats,
  })),
}));
fs.writeFileSync(path.join(DIST, 'agent-index.json'), JSON.stringify({ site: SITE, release, pages, skills: agentSkills }));

// ---------- llms.txt ----------
const list = (type) => pages.filter((p) => p.type === type).map((p) => `- [${p.title}](${SITE}${p.path}): ${p.summary}`);
const llms = [
  '# OpenClaw Skills Hub',
  '',
  `> ${homepage.description}`,
  '',
  'OpenClaw Skills Hub (openclaw-skillshub.com, formerly ClawSkills) explains how to choose, check and install OpenClaw skills. It hosts no skills: the official registry is ClawHub (clawhub.ai). Skill pages repeat ClawHub registry data with the date it was fetched; we have not run those skills.',
  '',
  '- Install a skill: `openclaw skills install @owner/slug`. Name the owner: several publishers can share a slug.',
  '- Check it first: `openclaw skills verify @owner/slug`',
  `- Current stable OpenClaw: ${release.stable.version} (${release.stable.date}), checked ${release.fetched}`,
  '',
  '## For agents',
  '',
  '- Markdown: add `index.md` to any page URL below, for example https://openclaw-skillshub.com/install/index.md',
  `- [MCP endpoint](${SITE}/mcp): Streamable HTTP, read-only, no sign-in. Tools: ${tools.map((t) => t.name).join(', ')}. In-browser agents get the same tools through WebMCP.`,
  `- [Agent catalogue](${SITE}/.well-known/ai-catalog.json)`,
  '',
  '## Start here', '', ...list('page').filter((l) => !/\/(privacy|terms|pro-bundle|skills\/compare|about|methodology)\/\)/.test(l)),
  '', '## Articles', '', ...list('article'),
  '', '## Tutorials', '', ...list('tutorial'),
  '', '## Skills checked against ClawHub', '', ...list('skill'),
  '', '## Definitions', '', ...list('definition'),
  '', '## Optional', '', ...[...list('page'), ...list('product')].filter((l) => /\/(privacy|terms|pro-bundle|skills\/compare|about|methodology)\/\)/.test(l)),
  `- [Everything in one file](${SITE}/llms-full.txt)`,
  '',
].join('\n');
fs.writeFileSync(path.join(DIST, 'llms.txt'), llms);

// ---------- agent discovery ----------
const catalog = JSON.stringify({
  specVersion: '1.0',
  host: { displayName: 'OpenClaw Skills Hub', documentationUrl: `${SITE}/llms.txt` },
  entries: [{
    identifier: 'urn:air:openclaw-skillshub.com:mcp:guides',
    displayName: server.title,
    type: 'application/mcp-server-card+json',
    url: `${SITE}/mcp/server-card`,
    description: server.description,
    capabilities: tools.map((t) => t.name),
    representativeQueries: [
      'how do I check an OpenClaw skill before installing it',
      'who publishes the pdf-generator skill on ClawHub',
      'what is the latest stable version of OpenClaw',
      'how do I write a SKILL.md file',
    ],
  }],
}, null, 2);
fs.mkdirSync(path.join(DIST, '.well-known'), { recursive: true });
for (const name of ['ai-catalog.json', 'ard.json']) fs.writeFileSync(path.join(DIST, '.well-known', name), catalog);

console.log(`✅ Agent files: ${pages.length} pages as Markdown, ${agentSkills.length} skills, llms.txt ${(llms.length / 1024).toFixed(1)} KB, ai-catalog.json`);

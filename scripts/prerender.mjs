/**
 * Post-build prerendering script.
 * Generates static HTML files for every route so crawlers see real content
 * without executing JavaScript. Uses the data files directly.
 *
 * Run: node scripts/prerender.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Internal links must point at the canonical trailing-slash URL; slashless paths are served as duplicates.
const withTrailingSlash = (path) => {
  if (!path.startsWith('/') || path.startsWith('//')) return path;
  const [, base, rest] = path.match(/^([^?#]*)(.*)$/);
  if (base.endsWith('/') || /\.[a-z0-9]+$/i.test(base.split('/').pop())) return path;
  return `${base}/${rest}`;
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(__dirname, '..', 'dist');
const BASE_URL = 'https://openclaw-skillshub.com';

// Homepage title, description and FAQs: single source shared with src/pages/Index.tsx.
const HOMEPAGE = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'src', 'data', 'homepage.json'), 'utf8'));
const HOMEPAGE_FAQS = HOMEPAGE.faqs;
const LATEST = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'src', 'data', 'latestRelease.json'), 'utf8'));
// Mirrors HOMEPAGE_ARTICLES in src/components/ArticlesSection.tsx (top guides by GSC clicks/impressions).
const POPULAR_GUIDES = [
  ['/articles/best-openclaw-skills-2026/', 'Best OpenClaw skills in 2026'],
  ['/articles/openclaw-skills-vs-plugins-vs-mcp/', 'OpenClaw skills vs plugins vs MCP'],
  ['/articles/how-to-audit-skill-md/', 'OpenClaw test-audit skill and SKILL.md audit checklist'],
  ['/articles/best-openclaw-skills-for-developers/', 'Best OpenClaw skills for developers'],
  ['/articles/best-coding-agent-skills-openclaw/', 'Best coding agent skills for OpenClaw'],
  ['/articles/openclaw-setup-guide-2026/', 'OpenClaw setup guide 2026'],
  ['/articles/openclaw-gmail-skill/', 'OpenClaw Gmail integration'],
  ['/articles/paperclip-vs-openclaw/', 'Paperclip vs OpenClaw'],
  ['/versions/', 'OpenClaw versions and release history'],
];
// "Related reading" per page from the MiniLM + BGE semantic audit (semantic-audit/scripts/06_links.py).
const SEMANTIC_FILE = path.resolve(__dirname, '..', 'src', 'data', 'semanticLinks.json');
const SEMANTIC = fs.existsSync(SEMANTIC_FILE) ? JSON.parse(fs.readFileSync(SEMANTIC_FILE, 'utf8')).pages : {};
const PRO_STATS = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'src', 'data', 'proBundleStats.json'), 'utf8'));

// Port of extractFaqsFromArticle in src/pages/ArticlePage.tsx — keep in sync.
// Extracts Q&A pairs from sections whose heading starts with "FAQ", written in
// the **Question?**\nAnswer format.
function extractFaqsFromArticle(sections) {
  const faqs = [];
  (sections || []).forEach((s) => {
    if (!s.heading || !s.heading.toLowerCase().startsWith('faq')) return;
    const regex = /\*\*(.+?\?)\*\*\n(.+?)(?=\n\n\*\*|\n*$)/gs;
    let m;
    while ((m = regex.exec(s.content)) !== null) {
      faqs.push({
        question: m[1].trim(),
        answer: m[2].replace(/\[\[([^|]+)\|[^\]]+\]\]/g, '$1').replace(/\*\*|`/g, '').trim(),
      });
    }
  });
  return faqs;
}

// We need to load the data. Since these are TS files with path aliases,
// we'll parse them at build time via a separate extraction step.
// For now, we read the generated sitemap to get all routes.

function getTemplate() {
  return fs.readFileSync(path.join(DIST, 'index.html'), 'utf-8');
}

// --- Skill pages rebuilt from ClawHub registry data (src/data/skillRegistry.ts) ---
// Keep in sync with src/components/RegistrySkillProfile.tsx.
// Skill pages checked against ClawHub are indexable; the invented ones are noindex, so prose links to them
// render as plain text. Set in main() once the data is loaded.
let DOCUMENTED_SKILL_PATHS = new Set();
const internalLink = (text, href) => {
  const h = withTrailingSlash(href);
  return /^\/skills\/[^/]+\/[^/]+\/$/.test(h) && !DOCUMENTED_SKILL_PATHS.has(h) ? text : `<a href="${h}">${text}</a>`;
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmtN = (n) => n.toLocaleString('en-US');
// Tutorial text: escape, then [[anchor|/path]], **bold**, `code`; blocks of "- " or "1. " lines become lists.
// Keep in sync with src/lib/tutorialMarkup.ts.
const mdInline = (t) => esc(t).replace(/\[\[([^|\]]*)\|([^\]]*)\]\]/g, (_, text, href) => internalLink(text, href)).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>');
const mdBlocks = (content) => content.split('\n\n').map((block) => {
  const lines = block.split('\n').filter((l) => l.trim());
  if (lines.length && lines.every((l) => /^- /.test(l))) return `<ul>${lines.map((l) => `<li>${mdInline(l.slice(2))}</li>`).join('')}</ul>`;
  if (lines.length && lines.every((l) => /^\d+\. /.test(l))) return `<ol>${lines.map((l) => `<li>${mdInline(l.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`;
  return `<p>${mdInline(lines.join(' '))}</p>`;
}).join('');
const mdPlain = (t) => t.replace(/\[\[([^|\]]*)\|[^\]]*\]\]/g, '$1').replace(/\*\*|`/g, '').replace(/\s+/g, ' ').trim();
const faqPairs = (content) => content.split('\n\n').map((b) => b.match(/^\*\*(.+?\?)\*\*\s*([\s\S]+)$/)).filter(Boolean).map((m) => ({ question: mdPlain(m[1]), answer: mdPlain(m[2]) }));
const clawhubUrl = (owner, slug) => `https://clawhub.ai/${owner}/skills/${slug}`;
const installCmd = (owner, slug) => `openclaw skills install @${owner}/${slug}`;

function registrySkillPage(skill, category) {
  const { listings, checked } = skill.registry;
  const primary = listings[0];
  const multi = listings.length > 1;
  const url = `${BASE_URL}/skills/${skill.categorySlug}/${skill.slug}/`;
  const answer = multi
    ? `${listings.length} publishers use the ${skill.slug} slug on ClawHub, so you must name the owner when installing. The most downloaded is @${primary.owner}'s ${primary.displayName} (${fmtN(primary.downloads)} downloads, ${fmtN(primary.installs)} installs).`
    : `${skill.slug} is published on ClawHub by @${primary.owner} (version ${primary.version}, ${fmtN(primary.downloads)} downloads, ${fmtN(primary.installs)} installs). Install it with ${installCmd(primary.owner, skill.slug)}.`;
  const listingHtml = listings.map((l) => `<h3>${esc(l.displayName)} by @${esc(l.owner)}</h3><p>${esc(l.summary)}</p>`
    + `<ul><li>Version: ${esc(l.version)}</li><li>Downloads: ${fmtN(l.downloads)}</li><li>Installs: ${fmtN(l.installs)}</li><li>Stars: ${fmtN(l.stars)}</li>`
    + `<li>Listed since: ${esc(l.listedSince)}</li><li>Licence: ${esc(l.license ?? 'MIT-0 (ClawHub default)')}</li>`
    + `<li>ClawHub review: ${esc(l.reviewVerdict ? `${l.reviewVerdict} (automated)` : 'No verdict shown')}</li><li>SKILL.md language: ${esc(l.language)}</li></ul>`
    + `<p>Install: <code>${esc(installCmd(l.owner, skill.slug))}</code></p>`
    + `<p>What it needs:</p><ul>${l.requires.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>`
    + `<p>Before you install:</p><ul>${l.caveats.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>`
    + `<p><a href="${clawhubUrl(l.owner, skill.slug)}">View @${esc(l.owner)}/${esc(skill.slug)} on ClawHub</a></p>`).join('');
  const faqs = skill.faqs || [];
  return {
    title: `${skill.name} OpenClaw Skill: Install & Requirements`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    description: esc(skill.description.slice(0, 158)),
    canonical: url,
    type: 'article',
    jsonLd: [
      ...listings.map((l) => ({
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: `${l.displayName} (@${l.owner}/${skill.slug})`,
        description: l.summary,
        applicationCategory: "DeveloperApplication",
        applicationSubCategory: "OpenClaw skill",
        softwareVersion: l.version,
        author: { "@type": "Person", name: l.owner },
        sameAs: clawhubUrl(l.owner, skill.slug),
      })),
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${BASE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Skills", item: `${BASE_URL}/skills/` },
          ...(category ? [{ "@type": "ListItem", position: 3, name: category.name, item: `${BASE_URL}/skills/${category.slug}/` }] : []),
          { "@type": "ListItem", position: category ? 4 : 3, name: skill.name, item: url },
        ],
      },
      ...(faqs.length ? [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) }] : []),
    ],
    bodyContent: `<h1>${esc(skill.name)} OpenClaw skill</h1><p>${esc(answer)}</p><p>${esc(skill.longDescription)}</p>`
      + `<p>Figures and descriptions come from the public ClawHub registry and each listing's SKILL.md, checked on ${esc(checked)}. We have not installed, run or audited these skills, and this page carries no rating of ours.</p>`
      + `<h2>${multi ? `The ${listings.length} ${esc(skill.slug)} skills on ClawHub` : `${esc(primary.displayName)} on ClawHub`}</h2>${listingHtml}`
      + `<h2>What people use it for</h2><ul>${skill.useCases.map((u) => `<li>${esc(u)}</li>`).join('')}</ul>`
      + `<h2>How to install ${esc(skill.slug)}</h2><ol><li>Read the files first (ClawHub CLI, <code>npm i -g clawhub</code>): <code>clawhub inspect @${esc(primary.owner)}/${esc(skill.slug)} --files</code></li><li>Check ClawHub's scan: <code>openclaw skills verify @${esc(primary.owner)}/${esc(skill.slug)}</code></li><li>Install: <code>${esc(installCmd(primary.owner, skill.slug))}</code></li><li>Confirm it loads: <code>openclaw skills check</code></li></ol>`
      + (faqs.length ? `<h2>Frequently asked questions</h2>${faqs.map((f) => `<h3>${esc(f.question)}</h3><p>${esc(f.answer)}</p>`).join('')}` : ''),
  };
}

// Google shows ~60 characters of a title. Add the brand only when it still fits,
// so the words people search for are never cut off. Keep in step with SEOHead.tsx.
const BRAND_SUFFIX = ' | OpenClaw Skills Hub';
function brandTitle(title) {
  const base = title.replace(/\s*\|\s*(?:ClawSkills|OpenClaw Skills Hub)\s*$/, '').trim();
  return (base + BRAND_SUFFIX).length <= 60 ? base + BRAND_SUFFIX : base;
}

function injectMeta(html, { title, description, canonical, type = 'website', jsonLd, bodyContent, robots }) {
  if (robots) {
    html = html.replace(/<meta name="robots" content="[^"]*"/, `<meta name="robots" content="${robots}"`);
  }
  // Home page title is specified verbatim and must not gain a brand suffix.
  const fullTitle = title === HOMEPAGE.title ? title : brandTitle(title);
  const safeDesc = description.slice(0, 160);
  const ogImage = `${BASE_URL}/og-image.png`;

  // Replace <title>
  html = html.replace(
    /<title>[^<]*<\/title>/,
    `<title>${fullTitle}</title>`
  );

  // Replace meta description
  html = html.replace(
    /<meta name="description" content="[^"]*"/,
    `<meta name="description" content="${safeDesc}"`
  );

  // Replace OG tags
  html = html.replace(
    /<meta property="og:title" content="[^"]*"/,
    `<meta property="og:title" content="${fullTitle}"`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*"/,
    `<meta property="og:description" content="${safeDesc}"`
  );
  html = html.replace(
    /<meta property="og:type" content="[^"]*"/,
    `<meta property="og:type" content="${type}"`
  );
  if (canonical) {
    html = html.replace(
      /<meta property="og:url" content="[^"]*"/,
      `<meta property="og:url" content="${canonical}"`
    );
    html = html.replace(
      /<link rel="canonical" href="[^"]*"/,
      `<link rel="canonical" href="${canonical}"`
    );
    html = html.replace(
      /<link rel="alternate" hreflang="en" href="[^"]*"/,
      `<link rel="alternate" hreflang="en" href="${canonical}"`
    );
  }

  // Replace twitter tags
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*"/,
    `<meta name="twitter:title" content="${fullTitle}"`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*"/,
    `<meta name="twitter:description" content="${safeDesc}"`
  );

  // Inject JSON-LD before </head>
  if (jsonLd) {
    const ldScript = `<script id="seo-jsonld" type="application/ld+json">${JSON.stringify(jsonLd)}</script>`;
    html = html.replace('</head>', `${ldScript}\n</head>`);
  }

  // Put the route's real content inside #root so crawlers that don't run JS (Bingbot often,
  // GPTBot/ClaudeBot/PerplexityBot always) read the full page. createRoot() in src/main.tsx replaces
  // this markup on mount, so users see the normal app. (Was a <noscript> block, which many
  // extractors discard.)
  if (bodyContent) {
    html = html.replace(
      '<div id="root"></div>',
      `<div id="root"><div class="prerendered-content">${bodyContent}<!--related--></div></div>`
    );
  }

  return html;
}

async function loadData() {
  // Use dynamic import with tsx/ts-node or parse from the build
  // For CI, we compile a small data extractor
  const dataScript = path.resolve(__dirname, '..', '.prerender-data.json');
  if (fs.existsSync(dataScript)) {
    return JSON.parse(fs.readFileSync(dataScript, 'utf-8'));
  }
  console.warn('⚠ No .prerender-data.json found. Run `node scripts/extract-data.mjs` first.');
  return null;
}

// --- Critical-path preloads (Vite manifest) ---------------------------------------------
// Each route is a lazy chunk; without hints the browser finds it only after the main
// bundle runs (main.js -> route chunk -> data chunk). Preloading them from the HTML loads
// them in parallel, and the hero image (the LCP element on article/install pages) starts
// with the HTML instead of after React renders.
const MANIFEST = (() => {
  try { return JSON.parse(fs.readFileSync(path.join(DIST, '.vite/manifest.json'), 'utf-8')); } catch { return null; }
})();
const ENTRY_FILES = new Set();
if (MANIFEST) {
  const walk = (key) => { const e = MANIFEST[key]; if (!e || ENTRY_FILES.has(e.file)) return; ENTRY_FILES.add(e.file); (e.imports || []).forEach(walk); };
  Object.keys(MANIFEST).filter((k) => MANIFEST[k].isEntry).forEach(walk);
}
const ARTICLE_HEROES = (() => {
  const file = path.resolve(__dirname, '..', 'src/data/articleImages.ts');
  if (!MANIFEST || !fs.existsSync(file)) return {};
  const src = fs.readFileSync(file, 'utf-8');
  const vars = Object.fromEntries([...src.matchAll(/^import (\w+) from "@\/(assets\/[^"]+)";/gm)].map((m) => [m[1], `src/${m[2]}`]));
  const block = src.slice(src.indexOf('articleHeroImages'), src.indexOf('articleInfographics'));
  return Object.fromEntries([...block.matchAll(/["']?([\w-]+)["']?\s*:\s*(\w+)\s*,/g)].filter((m) => vars[m[2]]).map((m) => [m[1], vars[m[2]]]));
})();
const PAGE_MODULE = [
  [/^\/$/, 'Index'], [/^\/skills\/$/, 'SkillsDirectory'], [/^\/skills\/compare\/$/, 'SkillCompare'], [/^\/check\/$/, 'SkillChecker'],
  [/^\/skills\/[^/]+\/$/, 'CategoryLanding'], [/^\/skills\/[^/]+\/[^/]+\/$/, 'SkillDetail'],
  [/^\/articles\/$/, 'ArticlesIndex'], [/^\/articles\/[^/]+\/$/, 'ArticlePage'],
  [/^\/tutorials\/$/, 'TutorialsIndex'], [/^\/tutorials\/[^/]+\/$/, 'TutorialPage'],
  [/^\/glossary\/$/, 'GlossaryIndex'], [/^\/glossary\/[^/]+\/$/, 'GlossaryPage'],
  [/^\/install\/$/, 'InstallCenter'], [/^\/versions\/$/, 'Versions'], [/^\/use-cases\/[^/]+\/$/, 'IntentHubPage'],
  [/^\/(trust-)?methodology\/$/, 'Methodology'], [/^\/about\/$/, 'About'], [/^\/pro-bundle\/$/, 'ProBundle'],
  [/^\/pro-bundle\/(success|restore)\/$/, 'ProBundleAccess'], [/^\/privacy\/$/, 'Privacy'], [/^\/terms\/$/, 'Terms'],
];
const PAGE_HERO = { '/install/': 'src/assets/install-center-hero.webp' };

function preloadTags(urlPath) {
  if (!MANIFEST) return '';
  const files = new Set();
  const css = new Set();
  const walk = (key) => {
    const e = MANIFEST[key];
    if (!e || ENTRY_FILES.has(e.file) || files.has(e.file)) return;
    files.add(e.file);
    (e.css || []).forEach((c) => css.add(c));
    (e.imports || []).forEach(walk);
  };
  const page = PAGE_MODULE.find(([re]) => re.test(urlPath));
  if (page) walk(`src/pages/${page[1]}.tsx`);
  // Animation features: src/main.tsx loads them before hydrating server-rendered pages.
  walk('src/lib/motionFeatures.ts');
  // Per-page data chunks (scripts/generate-data-split.mjs): an article or a glossary entry.
  const data = urlPath.match(/^\/(articles|glossary)\/([^/]+)\/$/);
  const dataKey = data && `src/data/generated/${data[1]}/${data[2]}.json`;
  const dataFile = dataKey && MANIFEST[dataKey]?.file;
  if (dataFile) walk(dataKey);
  const hero = heroFile(urlPath);
  // Only the chunks that matter: the route chunk, its data and dependencies over 4 KB. Dozens of tiny
  // preloads compete with the CSS for bandwidth on slow phones; small deps arrive with the route chunk.
  const size = (f) => { try { return fs.statSync(path.join(DIST, f)).size; } catch { return 0; } };
  const [first, ...rest] = [...files];
  const picked = [first, ...rest.filter((f) => size(f) > 4096 || f === dataFile)].filter(Boolean);
  return [
    hero && `<link rel="preload" as="image" href="/${hero}" fetchpriority="high" />`,
    ...[...css].map((f) => `<link rel="stylesheet" href="/${f}" />`),
    ...picked.map((f) => `<link rel="modulepreload" crossorigin href="/${f}" />`),
  ].filter(Boolean).join('\n    ');
}

function heroFile(urlPath) {
  if (!MANIFEST) return null;
  const article = urlPath.match(/^\/articles\/([^/]+)\/$/);
  const key = article ? ARTICLE_HEROES[article[1]] : PAGE_HERO[urlPath];
  return (key && MANIFEST[key]?.file) || null;
}

function withPreloads(html, urlPath) {
  const tags = preloadTags(urlPath);
  if (tags) html = html.replace('</head>', `    ${tags}\n  </head>`);
  // Paint the hero (decorative background, the LCP element) with the first paint instead of after React renders.
  const hero = heroFile(urlPath);
  if (hero) html = html.replace('<div class="prerendered-content">', `<div class="prerendered-content"><img class="prerendered-hero" src="/${hero}" alt="" aria-hidden="true" fetchpriority="high" decoding="async" />`);
  return html;
}

function writeRoute(routePath, html) {
  const key = `/${routePath}/`.replace(/\/+/g, '/');
  const rel = SEMANTIC[key]?.related || [];
  html = html.replace('<!--related-->', rel.length
    ? `<section aria-label="Related reading"><h2>Related reading</h2><ul>${rel.map(r => `<li><a href="${r.path}">${esc(r.title)}</a></li>`).join('')}</ul></section>`
    : '');
  html = withPreloads(html, key);
  const dir = path.join(DIST, routePath);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}

function write404(template) {
  let html = template
    .replace(/<title>[^<]*<\/title>/, '<title>Page Not Found (404) | OpenClaw Skills Hub</title>')
    .replace(
      /<meta name="description" content="[^"]*"/,
      '<meta name="description" content="The requested OpenClaw Skills Hub page could not be found."'
    )
    .replace(
      /<meta name="robots" content="[^"]*"/,
      '<meta name="robots" content="noindex, follow"'
    )
    .replace(/\s*<link rel="canonical"[^>]*>/i, '')
    .replace(/\s*<link rel="alternate"[^>]*>/gi, '')
    .replace(/\s*<script(?:\s+id="[^"]*")?\s+type="application\/ld\+json">[\s\S]*?<\/script>/gi, '')
    .replace(
      '<div id="root"></div>',
      '<div id="root"></div><noscript><main><h1>404 — Page not found</h1><p>The requested page does not exist.</p><p><a href="/">Return to OpenClaw Skills Hub</a></p></main></noscript>'
    );

  fs.writeFileSync(path.join(DIST, '404.html'), html);
}

async function main() {
  const data = await loadData();
  if (!data) {
    console.log('⚠ Skipping prerender — no data extracted. Falling back to SPA.');
    return;
  }

  const template = getTemplate();
  let count = 0;

  const { articles, skills, categories, tutorials, glossaryEntries, intentHubs = [], homeHubCards = [] } = data;
  DOCUMENTED_SKILL_PATHS = new Set(skills.filter((s) => s.registry).map((s) => `/skills/${s.categorySlug}/${s.slug}/`));

  // --- Homepage ---
  // WebSite + Organization (with @id) come from the shell's base JSON-LD on every page, the homepage
  // included; page JSON-LD points at them by @id instead of re-declaring them.
  const homeTemplate = template;
  const fmtN = (n) => n.toLocaleString('en-US');
  const checked = skills.filter((s) => s.registry)
    .map((s) => ({ s, top: s.registry.listings[0], owners: s.registry.listings.length }))
    .sort((x, y) => y.top.downloads - x.top.downloads);
  const SITE_DESC = 'Independent install guides and safety checks for OpenClaw skills published on ClawHub. Not affiliated with ClawHub or the OpenClaw project.';
  const startHere = [
    ['/install/', 'ClawHub install guide', 'install the CLI, install a skill by owner, and fix "command not found"'],
    ['/glossary/what-is-skill-md/', 'What is SKILL.md?', 'the file every OpenClaw skill is built around'],
    ['/articles/openclaw-skills-vs-plugins-vs-mcp/', 'OpenClaw skills vs plugins vs MCP', 'which extension type to use for which job'],
    ['/articles/how-to-audit-skill-md/', 'How to audit a SKILL.md', 'what to read before a skill runs on your machine'],
    ['/articles/how-to-install-openclaw-skills/', 'How to install OpenClaw skills', 'search, verify, install and update with the exact commands'],
    ['/articles/how-to-create-openclaw-skills/', 'Build a custom OpenClaw skill', 'write, test and structure your own SKILL.md'],
  ];
  const homeHtml = injectMeta(homeTemplate, {
    title: HOMEPAGE.title,
    description: HOMEPAGE.description,
    canonical: `${BASE_URL}/`,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "OpenClaw Skills Hub",
        description: "Independent install guides and safety checks for OpenClaw skills published on ClawHub.",
        url: `${BASE_URL}/`,
        inLanguage: "en-US",
        isPartOf: { "@id": `${BASE_URL}/#website` }, about: { "@id": `${BASE_URL}/#organization` }
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: HOMEPAGE_FAQS.map(f => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer }
        }))
      }
    ],
    bodyContent: `<h1>Discover, Install &amp; Audit OpenClaw Skills Before You Ship</h1>
<p>OpenClaw Skills Hub (formerly ClawSkills) is an independent guide to OpenClaw skills published on <a href="https://clawhub.ai/">ClawHub</a>, the public skill registry. We explain how to install a skill from the right publisher, how to read ClawHub's security scans, and how to build your own. We are not affiliated with ClawHub or the OpenClaw project and do not host skills.</p>
<p>Install a skill from inside OpenClaw by naming its publisher: <code>openclaw skills install @owner/slug</code>. Check it first with <code>openclaw skills verify @owner/slug</code>. Step-by-step: <a href="/install/">how to install OpenClaw skills</a>.</p>
<h2>What ClawHub's own data shows</h2>
<p>In a ${esc(PRO_STATS.snapshot)} snapshot of the ${fmtN(PRO_STATS.skills)} most-downloaded ClawHub skills: ${fmtN(PRO_STATS.sharedSlugSkills)} shared their name with another publisher (the slug <code>${esc(PRO_STATS.mostPublishersSlug)}</code> had ${PRO_STATS.mostPublishers}); ${fmtN(PRO_STATS.scannerDoNotInstall)} had at least one ClawHub scanner rate the latest version critical or "do not install"; ${fmtN(PRO_STATS.okToEvaluate)} passed every check (clean scan, no critical finding and real installs). <a href="/check/">Check any skill free</a>; <a href="/pro-bundle/">the OpenClaw Skill Safety Kit ($7.99)</a> audits everything you installed; the <a href="/install/">install guide</a> is free.</p>
<p>Latest OpenClaw release: <a href="/versions/">${esc(LATEST.stable.version)}</a> (${esc(LATEST.stable.date)}); ${LATEST.stableLast30} stable releases in the 30 days to ${esc(LATEST.fetched)}.</p>
<h2>Popular guides</h2>
<ul>${POPULAR_GUIDES.map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join('')}</ul>
<h2>Start here</h2>
<ul>${startHere.map(([href, t, d]) => `<li><a href="${href}">${esc(t)}</a>: ${esc(d)}</li>`).join('')}</ul>
<h2>Skill pages checked against ClawHub</h2>
<p>Each page lists every publisher of that skill name on ClawHub, downloads, ClawHub's own review and the install command per owner. Registry data checked ${esc(checked[0]?.s.registry.checked || '')}. We have not run these skills ourselves.</p>
<ul>${checked.map(({ s, top, owners }) => `<li><a href="/skills/${s.categorySlug}/${s.slug}/">${esc(s.name)}</a>: most downloaded @${esc(top.owner)}, ${fmtN(top.downloads)} downloads${owners > 1 ? `; ${owners} publishers share this name` : ''}</li>`).join('')}</ul>
<h2>Browse by use case</h2>
<ul>${homeHubCards.map(h => `<li><a href="${h.path}">${esc(h.title)}</a></li>`).join('')}</ul>
<h2>Browse OpenClaw skills by category</h2>
<ul>${categories.map(c => `<li><a href="/skills/${c.slug}/">${esc(c.name)}</a>: ${esc(c.description)}</li>`).join('')}</ul>
<h2>OpenClaw guides and tutorials</h2>
<ul>${articles.slice(0, 12).map(a => `<li><a href="/articles/${a.slug}/">${esc(a.title)}</a></li>`).join('')}</ul>
<h2>Frequently asked questions</h2>
${HOMEPAGE_FAQS.map(f => `<h3>${esc(f.question)}</h3><p>${esc(f.answer)}</p>`).join('')}
<h2>OpenClaw Skills Starter Series</h2>
<p>Get four concise emails covering skill discovery, security checks, practical workflows, and essential resources.</p>
<form id="newsletter-static" method="post" action="/api/email/subscribe"><label>Email <input type="email" name="email" placeholder="your@email.com" required></label> <button type="submit">Subscribe</button></form>
<p id="newsletter-static-msg">Free forever. Unsubscribe anytime. No spam.</p>
<script>document.getElementById('newsletter-static').addEventListener('submit',function(e){e.preventDefault();var f=e.target;fetch('/api/email/subscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:f.email.value,source_page:location.pathname})}).then(function(r){return r.json()}).then(function(d){document.getElementById('newsletter-static-msg').textContent=d.message||'Check your inbox to confirm your subscription.';f.reset();}).catch(function(){document.getElementById('newsletter-static-msg').textContent='Something went wrong. Try again.';});});</script>`
  });
  fs.writeFileSync(path.join(DIST, 'index.html'), withPreloads(homeHtml, '/'));
  count++;

  // --- Skills Directory ---
  writeRoute('/skills', injectMeta(template, {
    title: 'OpenClaw Skills Directory — Documented Skill Guides & Catalog Overview',
    description: 'Browse documented OpenClaw skill profiles with install commands, ratings, and trust signals. ClawHub hosts the full public catalogue.',
    canonical: `${BASE_URL}/skills/`,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "OpenClaw Skills Directory",
      numberOfItems: skills.filter(s => s.registry).length,
      itemListElement: skills.filter(s => s.registry).map((s, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: s.name,
        url: `${BASE_URL}/skills/${s.categorySlug}/${s.slug}/`
      }))
    },
    bodyContent: `<h1>OpenClaw Skills Directory — Documented Skill Guides</h1><p>Browse documented OpenClaw skill profiles across ${categories.length} categories, with install commands, ratings, and trust signals. ClawHub hosts the full public catalogue.</p><ul>${skills.filter(s => s.registry).map(s => `<li><a href="/skills/${s.categorySlug}/${s.slug}/">${s.name}</a> — ${s.description}</li>`).join('')}</ul>`  }));
  count++;

  // --- Category Pages ---
  for (const cat of categories) {
    const catSkills = skills.filter(s => s.categorySlug === cat.slug && s.registry);
    // The category's reviewed guide (mirrors categoryGuides.json in CategoryLanding.tsx).
    const guideArticle = cat.guideSlug ? articles.find((a) => a.slug === cat.guideSlug) : null;
    const guideHtml = guideArticle ? `<h2>Our guide: <a href="/articles/${guideArticle.slug}/">${esc(guideArticle.title)}</a></h2><ul>${(guideArticle.guide?.keyTakeaways ?? []).map((t) => `<li>${mdInline(t)}</li>`).join('')}</ul>` : '';
    writeRoute(`/skills/${cat.slug}`, injectMeta(template, {
      title: `${cat.name} — OpenClaw Skills`,
      description: `OpenClaw ${cat.name} skills: ${cat.description}`,
      canonical: `${BASE_URL}/skills/${cat.slug}/`,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: `${cat.name} OpenClaw Skills`,
        numberOfItems: catSkills.length,
        itemListElement: catSkills.slice(0, 30).map((s, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: s.name,
          url: `${BASE_URL}/skills/${s.categorySlug}/${s.slug}/`
        }))
      },
      bodyContent: `<h1>${cat.name} — OpenClaw Skills</h1><p>${cat.description}</p>${guideHtml}${catSkills.length ? `<h2>Documented skills</h2><ul>${catSkills.map(s => `<li><a href="/skills/${s.categorySlug}/${s.slug}/">${s.name}</a> — ${s.description}</li>`).join('')}</ul>` : ''}<p>Every skill in this category is published on <a href="https://clawhub.ai/">ClawHub</a>; search it with <code>openclaw skills search</code>.</p>`
    }));
    count++;
  }

  // --- Individual Skill Pages ---
  // Only profiles rebuilt from ClawHub registry data are built. The invented ones were retired in the
  // Dec 2026 audit: public/_redirects 301s each to its category guide (src/data/retiredSkills.json).
  for (const skill of skills) {
    if (!skill.registry) continue;
    writeRoute(`/skills/${skill.categorySlug}/${skill.slug}`, injectMeta(template, registrySkillPage(skill, categories.find((c) => c.slug === skill.categorySlug))));
    count++;
  }

  // --- Articles Index ---
  writeRoute('/articles', injectMeta(template, {
    title: 'OpenClaw Guides: Install, Security & Comparisons',
    description: 'OpenClaw guides in one place: installing skills, skill security, AI and developer workflows, and head-to-head comparisons like Paperclip vs OpenClaw.',
    canonical: `${BASE_URL}/articles/`,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "OpenClaw Articles",
      itemListElement: articles.map((a, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: a.title,
        url: `${BASE_URL}/articles/${a.slug}/`
      }))
    },
    bodyContent: `<h1>OpenClaw Articles & Guides</h1><ul>${articles.map(a => `<li><a href="/articles/${a.slug}/">${a.title}</a> — ${a.metaDescription}</li>`).join('')}</ul>`
  }));
  count++;

  // --- Individual Article Pages ---
  const skillBySlug = new Map(skills.map(s => [s.slug, s]));
  for (const article of articles) {
    // Mirror ArticlePage.tsx: FAQPage from sections whose heading starts with "FAQ".
    const extractedFaqs = extractFaqsFromArticle(article.sections);
    const articleJsonLd = [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: article.title,
        description: article.metaDescription,
        datePublished: article.publishedDate,
        dateModified: article.updatedDate,
        author: { "@type": "Organization", "@id": `${BASE_URL}/#organization`, name: "OpenClaw Skills Hub", url: `${BASE_URL}/about/` },
        publisher: { "@id": `${BASE_URL}/#organization` },
        mainEntityOfPage: { "@type": "WebPage", "@id": `${BASE_URL}/articles/${article.slug}/` }
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
          { "@type": "ListItem", position: 2, name: "Articles", item: `${BASE_URL}/articles/` },
          { "@type": "ListItem", position: 3, name: article.title, item: `${BASE_URL}/articles/${article.slug}/` }
        ]
      },
      ...(extractedFaqs.length ? [{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: extractedFaqs.map(f => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer }
        }))
      }] : [])
    ];

    // Inline markup, mirroring formatInline in ArticlePage.tsx: [[anchor|/path]], **bold**, `code`.
    const inline = (t) => esc(t).replace(/\[\[([^|]*)\|([^\]]*)\]\]/g, (_, text, href) => internalLink(text, href)).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>');
    const tableHtml = (t) => t ? `<table><caption>${inline(t.caption)}</caption><thead><tr>${t.headers.map(h => `<th scope="col">${inline(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map((c, j) => j === 0 ? `<th scope="row">${inline(c)}</th>` : `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '';
    const sectionContent = article.sections.map((s, i) => {
      const isFaq = article.guide && s.heading.toLowerCase().startsWith('faq');
      const paras = s.content.split('\n\n').map(p => {
        const qa = isFaq ? p.match(/^\*\*(.+?)\*\*\n([\s\S]+)$/) : null;
        return qa ? `<h3>${esc(qa[1])}</h3><p>${inline(qa[2])}</p>` : `<p>${inline(p)}</p>`;
      }).join('');
      return `<h2 id="section-${i}">${esc(s.heading)}</h2>${paras}${tableHtml(s.table)}${s.code ? `<pre><code>${esc(s.code)}</code></pre>` : ''}`;
    }).join('');
    const guideContent = article.guide ? `<section aria-label="Interactive workflow guide"><h2>${esc(article.guide.decisionTitle)}</h2>${article.guide.decisions.map((d,i)=>`<details${i===0?' open':''}><summary>${inline(d.label)}</summary><p>${inline(d.action)}</p></details>`).join('')}<h3>Readiness checklist</h3><ul>${article.guide.checklist.map(item=>`<li>${inline(item)}</li>`).join('')}</ul></section><nav aria-label="On this page"><h2>On this page</h2><ol>${article.sections.map((s,i)=>`<li><a href="#section-${i}">${esc(s.heading)}</a></li>`).join('')}</ol></nav>` : '';
    const guideSources = article.guide ? `<section><h2>Primary sources &amp; editorial scope</h2><p>Written from documented capabilities and dated registry evidence. Examples are illustrative; we do not claim independent execution tests or safety certification.</p><ul>${article.guide.sources.map(s=>`<li><a href="${esc(s.url)}">${esc(s.label)}</a></li>`).join('')}</ul></section>` : '';

    // Mirror ArticlePage.tsx: the "TL;DR" line, the video titles and the skill picks. The picks are the body of a
    // roundup, and they were missing here: a page that shows visitors five skills gave crawlers that do not run
    // JavaScript only its introduction (112 words for the notes & PKM roundup). Ratings are left out on purpose:
    // only skills in skillRegistry.ts carry numbers checked against the ClawHub registry.
    const picks = article.skills || [];
    const tldr = article.guide?.keyTakeaways ? `<h2>TL;DR — Key Takeaways</h2><ul class="tl-dr">${article.guide.keyTakeaways.map(k => `<li>${inline(k)}</li>`).join('')}</ul>` : picks.length
      ? `<h2>TL;DR — Key Takeaways</h2><p>${esc(article.metaDescription)} This guide covers ${picks.length} curated skills including ${picks.slice(0, 3).map(p => esc(p.name)).join(', ')}${picks.length > 3 ? `, and ${picks.length - 3} more` : ''}.</p>`
      : '';
    const videoContent = (article.videos || []).length
      ? `<h2>Watch: Related Videos</h2><ul>${article.videos.map(v => `<li>${esc(v.title)}</li>`).join('')}</ul>`
      : '';
    const pickContent = picks.length
      ? `<h2>Skills covered in this guide</h2><ol>${picks.map(p => {
          const full = skillBySlug.get(p.slug);
          const review = full?.registry ? `<p><a href="/skills/${full.categorySlug}/${full.slug}/">Full skill review</a></p>` : '';
          return `<li><h3>${esc(p.name)}</h3><p>${esc(p.description)}</p><p>${esc(p.whyPicked)}</p><p>Install: <code>${esc(p.installCmd)}</code></p>${review}</li>`;
        }).join('')}</ol>`
      : '';

    writeRoute(`/articles/${article.slug}`, injectMeta(template, {
      title: article.metaTitle,
      description: article.metaDescription,
      canonical: `${BASE_URL}/articles/${article.slug}/`,
      type: 'article',
      jsonLd: articleJsonLd,
      bodyContent: `<h1>${article.title}</h1><p>${article.heroDescription}</p>${tldr}${guideContent}${sectionContent}${guideSources}${videoContent}${pickContent}`
    }));
    count++;
  }

  // --- Tutorials Index ---
  writeRoute('/tutorials', injectMeta(template, {
    title: 'OpenClaw Tutorials — Step-by-Step Guides',
    description: 'Step-by-step tutorials for OpenClaw skills. From beginner setup to advanced multi-agent workflows.',
    canonical: `${BASE_URL}/tutorials/`,
    bodyContent: `<h1>OpenClaw Tutorials</h1><ul>${tutorials.map(t => `<li><a href="/tutorials/${t.slug}/">${t.title}</a> — ${t.metaDescription}</li>`).join('')}</ul>`
  }));
  count++;

  // --- Individual Tutorial Pages ---
  for (const tutorial of tutorials) {
    const sectionContent = tutorial.sections.map(s =>
      `<h2>${esc(s.heading)}</h2>${mdBlocks(s.content)}${s.codeBlock ? `<pre><code>${esc(s.codeBlock.code)}</code></pre>` : ''}`
    ).join('');
    const isFaq = (s) => /^faq\b/i.test(s.heading);
    const tutorialFaqs = tutorial.sections.filter(isFaq).flatMap((s) => faqPairs(s.content));

    writeRoute(`/tutorials/${tutorial.slug}`, injectMeta(template, {
      title: `${tutorial.title}`,
      description: tutorial.metaDescription,
      canonical: `${BASE_URL}/tutorials/${tutorial.slug}/`,
      type: 'article',
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "HowTo",
          name: tutorial.title,
          description: tutorial.metaDescription,
          step: tutorial.sections.filter((s) => !isFaq(s)).map((s, i) => ({
            "@type": "HowToStep",
            position: i + 1,
            name: s.heading,
            text: mdPlain(s.content).slice(0, 300)
          }))
        },
        ...(tutorialFaqs.length ? [{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: tutorialFaqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } }))
        }] : []),
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
            { "@type": "ListItem", position: 2, name: "Tutorials", item: `${BASE_URL}/tutorials/` },
            { "@type": "ListItem", position: 3, name: tutorial.title, item: `${BASE_URL}/tutorials/${tutorial.slug}/` }
          ]
        }
      ],
      bodyContent: `<h1>${esc(tutorial.title)}</h1><p>${esc(tutorial.metaDescription)}</p>${sectionContent}`
    }));
    count++;
  }

  // --- Glossary Index ---
  writeRoute('/glossary', injectMeta(template, {
    title: 'OpenClaw Glossary — AI Agent Terms Explained',
    description: 'Comprehensive glossary of OpenClaw and AI agent terms. Learn about skills, RAG pipelines, prompt chaining, LLM routing, and more.',
    canonical: `${BASE_URL}/glossary/`,
    bodyContent: `<h1>OpenClaw Glossary</h1><ul>${glossaryEntries.map(g => `<li><a href="/glossary/${g.slug}/">${g.term}</a> — ${g.shortDefinition}</li>`).join('')}</ul>`
  }));
  count++;

  // --- Individual Glossary Pages ---
  let glossaryUpdated = null; // shared with the visible date and the sitemap (src/data/glossaryMeta.json)
  try {
    glossaryUpdated = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'src', 'data', 'glossaryMeta.json'), 'utf8')).updated || null;
  } catch { /* fixtures without src/data: omit dateModified */ }
  for (const entry of glossaryEntries) {
    const sectionContent = entry.sections.map(s =>
      `<h2>${esc(s.heading)}</h2>${s.content.split('\n\n').map((para) => `<p>${esc(para).replace(/^- /, '• ').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\[\[([^|\]]+)\|(\/[^\]]*)\]\]/g, (_, text, href) => internalLink(text, href))}</p>`).join('')}`
    ).join('');
    const faqContent = entry.faqs?.length
      ? `<h2>FAQ</h2>${entry.faqs.map(f => `<h3>${esc(f.question)}</h3><p>${esc(f.answer)}</p>`).join('')}`
      : '';

    writeRoute(`/glossary/${entry.slug}`, injectMeta(template, {
      title: entry.metaTitle,
      description: entry.metaDescription,
      canonical: `${BASE_URL}/glossary/${entry.slug}/`,
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "WebPage",
          url: `${BASE_URL}/glossary/${entry.slug}/`,
          name: entry.metaTitle,
          ...(glossaryUpdated ? { dateModified: glossaryUpdated } : {}),
          about: { "@type": "DefinedTerm", name: entry.term },
          isPartOf: { "@type": "WebSite", name: "OpenClaw Skills Hub", url: `${BASE_URL}/` }
        },
        {
          "@context": "https://schema.org",
          "@type": "DefinedTerm",
          name: entry.term,
          description: entry.shortDefinition,
          url: `${BASE_URL}/glossary/${entry.slug}/`,
          inDefinedTermSet: { "@type": "DefinedTermSet", name: "OpenClaw Glossary", url: `${BASE_URL}/glossary/` }
        },
        ...(entry.faqs?.length ? [{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: entry.faqs.map(f => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer }
          }))
        }] : []),
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
            { "@type": "ListItem", position: 2, name: "Glossary", item: `${BASE_URL}/glossary/` },
            { "@type": "ListItem", position: 3, name: entry.term, item: `${BASE_URL}/glossary/${entry.slug}/` }
          ]
        }
      ],
      bodyContent: `<h1>${entry.term}</h1><p>${entry.shortDefinition}</p>${sectionContent}${faqContent}`
    }));
    count++;
  }

  // --- Intent hubs (/use-cases/:slug) ---
  // Linked from the homepage and routed in App.tsx. Without a prerendered file,
  // Cloudflare Pages serves 404.html with HTTP 404 for these URLs.
  for (const hub of intentHubs) {
    const url = `${BASE_URL}/use-cases/${hub.slug}/`;
    const skillsList = hub.hubSkills.map(s => `<li><a href="/skills/${s.categorySlug}/${s.slug}/">${esc(s.name)}</a> — ${esc(s.description || '')}</li>`).join('');
    const facts = hub.keyFacts.map(f => `<li>${esc(f)}</li>`).join('');
    const relatedList = (hub.relatedLinks || []).map(l => `<li><a href="${l.path}">${esc(l.label)}</a></li>`).join('');
    const faqHtml = hub.faqs.map(f => `<h3>${esc(f.question)}</h3><p>${esc(f.answer)}</p>`).join('');
    writeRoute(`/use-cases/${hub.slug}`, injectMeta(template, {
      title: hub.seoTitle,
      description: hub.metaDescription,
      canonical: url,
      type: 'article',
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${BASE_URL}/` },
            { "@type": "ListItem", position: 2, name: "Skills", item: `${BASE_URL}/skills/` },
            { "@type": "ListItem", position: 3, name: hub.title, item: url }
          ]
        },
        ...(hub.hubSkills.length ? [{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: hub.hubSkills.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, url: `${BASE_URL}/skills/${s.categorySlug}/${s.slug}/` }))
        }] : []),
        ...(hub.faqs.length ? [{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: hub.faqs.map(f => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } }))
        }] : [])
      ],
      bodyContent: `<h1>${esc(hub.h1)}</h1><p>${esc(hub.directAnswer)}</p><h2>Key facts</h2><ul>${facts}</ul>${skillsList ? `<h2>Skills in this guide</h2><ul>${skillsList}</ul>` : ''}${relatedList ? `<h2>Related guides</h2><ul>${relatedList}</ul>` : ''}<p><strong>Best for:</strong> ${esc(hub.bestFor)}</p>${faqHtml ? `<h2>Frequently asked questions</h2>${faqHtml}` : ''}`
    }));
    count++;
  }

  // --- How we check skills (/methodology). Mirrors src/pages/Methodology.tsx; the Trust Score was retired Dec 2026. ---
  {
    const st = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'src', 'data', 'proBundleStats.json'), 'utf8'));
    const mFaq = [
      ['What happened to the Trust Score?', 'It was retired in December 2026. Half of its six dimensions were derived from a directory label rather than measured, and the labels, ratings and update dates it used could not be traced to ClawHub or any other source. A number built on untraceable inputs looked more precise than it was, so we stopped showing it.'],
      ['Does OpenClaw Skills Hub audit or test skills?', "No. We report ClawHub's own registry data and scan results, and we read each skill's SKILL.md to describe what it does and what it needs. We don't run the skills or review their code line by line."],
      ['How do I check a skill myself before installing it?', 'Install with the publisher named (openclaw skills install @owner/slug), read its ClawHub page for the scan results and requirements, and check what keys, binaries or network access its SKILL.md asks for. The install guide walks through it step by step.'],
    ];
    writeRoute('/methodology', injectMeta(template, {
      title: 'How We Check OpenClaw Skills: Sources and Limits',
      description: "Where every number on OpenClaw Skills Hub comes from: ClawHub's public registry, each skill's own SKILL.md and ClawHub's own security scans. What we don't do, and why the old Trust Score was retired.",
      canonical: `${BASE_URL}/methodology/`,
      jsonLd: [{
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: "How OpenClaw Skills Hub checks OpenClaw skills",
        url: `${BASE_URL}/methodology/`,
        description: "Sources and limits of the skill data on OpenClaw Skills Hub."
      }, {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: mFaq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } }))
      }],
      bodyContent: `<h1>How we check OpenClaw skills</h1><p>OpenClaw Skills Hub is an independent guide, not affiliated with ClawHub or OpenClaw. Skill pages rebuilt from ClawHub show only ClawHub's public registry data and what the skill's own SKILL.md says.</p>`
        + `<h2>Registry data comes from ClawHub, not from us</h2><p>Each skill page we keep indexed is rebuilt from ClawHub's public API: publisher, version, downloads, installs, stars, licence, first-listed date and ClawHub's own moderation verdict, with the date the data was fetched. We don't add ratings, reviews or scores of our own.</p>`
        + `<h2>Install commands name the publisher</h2><p>${st.sharedSlugSkills} of the ${st.skills.toLocaleString('en-US')} most-downloaded ClawHub skills shared a name with another publisher's skill on ${esc(st.snapshot)}, so we show the owner-qualified form: <code>openclaw skills install @owner/slug</code>.</p>`
        + `<h2>Security results are ClawHub's scans, reported as-is</h2><p>A flag is a reason to read the skill's code and requirements before installing; a clean result isn't a guarantee.</p>`
        + `<h2>What we don't do</h2><p>We haven't installed, run or audited these skills, and we don't certify any of them as safe. Skill pages whose details we couldn't trace to ClawHub are kept out of search results until they're rebuilt the same way.</p>`
        + `<h2>The Trust Score has been retired</h2><p>Earlier versions of this site gave every skill a 0–100 Trust Score. Its inputs couldn't be traced to ClawHub or any other source, so we no longer show it. Some older directory listings still show star ratings from the same data; treat them as legacy labels, not reviews.</p>`
        + `<h2>Frequently asked questions</h2>${mFaq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}`
        + `<p><a href="/install/">How to install a skill safely</a> · <a href="/skills/">Browse the skill directory</a> · <a href="/pro-bundle/">Skill Safety Kit</a></p>`
    }));
    count++;
  }

  // --- About (/about). Copy comes from src/data/about.json, shared with src/pages/About.tsx. ---
  {
    const ab = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'src', 'data', 'about.json'), 'utf8'));
    writeRoute('/about', injectMeta(template, {
      title: ab.meta.title,
      description: ab.meta.description,
      canonical: `${BASE_URL}/about/`,
      jsonLd: [{
        "@context": "https://schema.org",
        "@type": "AboutPage",
        "@id": `${BASE_URL}/about/#webpage`,
        name: ab.meta.title,
        url: `${BASE_URL}/about/`,
        description: ab.meta.description,
        inLanguage: "en-US",
        dateModified: ab.updated,
        isPartOf: { "@id": `${BASE_URL}/#website` },
        about: { "@id": `${BASE_URL}/#organization` },
        mainEntity: { "@id": `${BASE_URL}/#organization` }
      }, {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${BASE_URL}/` },
          { "@type": "ListItem", position: 2, name: "About", item: `${BASE_URL}/about/` }
        ]
      }],
      bodyContent: `<h1>About OpenClaw Skills Hub</h1><p>${esc(ab.meta.intro)}</p>`
        + ab.sections.map((s) => `<h2>${esc(s.title)}</h2>${s.paragraphs.map((x) => `<p>${esc(x)}</p>`).join('')}`).join('')
        + `<p>${esc(ab.founder.name)}: ${ab.founder.links.map((l) => `<a href="${l.url}" rel="me">${esc(l.label)}</a>`).join(' · ')}</p>`
        + `<h2>Contact and corrections</h2><p>Email <a href="mailto:${ab.email}">${ab.email}</a> with the page address and what changed.</p>`
        + `<p><a href="/methodology/">How we check skills</a> · <a href="/install/">Install a skill safely</a> · <a href="/skills/">Skill directory</a></p>`
    }));
    count++;
  }

  // Pro Bundle (OpenClaw Skill Safety Kit). Numbers come from src/data/proBundleStats.json (ClawHub snapshot).
  // PRO_BUNDLE_LIVE=1 in the Pages build env marks the offer InStock once Stripe + delivery are configured.
  const pb = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'src', 'data', 'proBundleStats.json'), 'utf8'));
  // Link straight to Stripe: the production Worker follows redirects, so /api/pro-bundle/buy can't hand off.
  const pbLink = /^https:\/\/buy\.stripe\.com\/[A-Za-z0-9_]+$/.test(process.env.PRO_BUNDLE_PAYMENT_LINK || '') ? process.env.PRO_BUNDLE_PAYMENT_LINK : '/api/pro-bundle/buy';
  const pbLive = process.env.PRO_BUNDLE_LIVE === '1';
  const pbName = 'OpenClaw Skill Safety Kit';
  const pbFaq = [
    ['Why pay when the checker on this site is free?', "If you check a skill now and then, the free checker is enough: it uses the same rules. The kit is for people who already run many skills or publish their own. It checks everything you installed with one command, works in scripts and CI, and adds the offline catalogue, playbooks and templates."],
    ['What exactly do I download?', `A zip file with four folders: tools (clawkit.mjs), catalog (the ${pb.skills}-skill catalogue as an offline web page and CSV files), guides (three Markdown playbooks) and templates (three SKILL.md starter skills). You download it straight after paying.`],
    ['Does it include skills?', "No. Skills are free on ClawHub and you should install them from there with the owner-qualified command. The kit helps you choose and check them; it does not repackage other people's skills."],
    ['Does a good verdict mean a skill is safe?', "No. The verdict summarises ClawHub's scanners, moderation and install counts, and lists the reasons. It tells you where to look, not that there is nothing to find."],
    ['What do I need to run clawkit?', "Node.js 18 or newer on macOS, Linux or Windows, and an internet connection to reach ClawHub's public API. No account, API key or install step."],
    ['Can I get a refund?', "Yes. Reply to your Stripe receipt within 14 days of buying and we refund the full $7.99, no questions asked. The download link stops working once the refund goes through."],
    ['Is this made by OpenClaw or ClawHub?', "No. OpenClaw Skills Hub is an independent site. The kit uses ClawHub's public API and documentation and links to them as sources."],
  ];
  writeRoute('/pro-bundle', injectMeta(template, {
    title: `${pbName}: check ClawHub skills before you install ($7.99)`,
    description: `Audit every OpenClaw skill you installed with one command. Plus the ${pb.skills.toLocaleString('en-US')} most-downloaded ClawHub skills with scan results, playbooks and SKILL.md templates. $7.99 once.`,
    canonical: `${BASE_URL}/pro-bundle/`,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "Product",
        name: pbName,
        description: `Downloadable kit for checking OpenClaw skills before installing them: the clawkit command-line checker, a catalogue of the ${pb.skills} most-downloaded ClawHub skills with scan results, three playbooks and three SKILL.md templates.`,
        brand: { "@type": "Brand", name: "OpenClaw Skills Hub" },
        offers: { "@type": "Offer", url: `${BASE_URL}/pro-bundle/`, priceCurrency: "USD", price: "7.99", availability: pbLive ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", seller: { "@type": "Organization", name: "OpenClaw Skills Hub" } }
      },
      { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: pbFaq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }
    ],
    bodyContent: `<h1>Check every OpenClaw skill before your agent runs it</h1><p>The ${pbName}: a command-line checker, a scanned catalogue of the ${pb.skills.toLocaleString('en-US')} most-downloaded ClawHub skills, and the playbooks to install and publish skills safely. <strong>$7.99 one time</strong>, instant download, 14-day full refund.</p>${pbLive ? `<p><a href="${pbLink}">Get the kit for $7.99</a></p>` : '<p role="status"><strong>Checkout opens soon.</strong> Payments are not switched on yet.</p>'}<h2>Why check first? ClawHub's own data, ${pb.snapshot}</h2><ul><li>${pb.sharedSlugSkills} of the ${pb.skills} most-downloaded skills share their name with other publishers; the slug <code>${pb.mostPublishersSlug}</code> has ${pb.mostPublishers}.</li><li>${pb.scannerDoNotInstall} had at least one ClawHub scanner rate the latest version CRITICAL or "do not install".</li><li>${pb.okToEvaluate} passed every check in the kit.</li></ul><h2>What's in the kit</h2><ul><li><strong>clawkit</strong>: vet, audit, find and lint commands that read ClawHub's public API live (Node 18+, one file, no dependencies)</li><li><strong>Catalogue</strong> of the ${pb.skills} most-downloaded skills with owner-qualified install commands, scan results and verdicts (offline web page and CSV), ${pb.copycatSlugs} copycat slugs, and clean picks in ${pb.categories} categories</li><li><strong>Three playbooks</strong>: safe install, reading ClawHub scans, publishing your first skill</li><li><strong>Three SKILL.md templates</strong> that pass clawkit lint</li></ul><h2>Questions</h2>${pbFaq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('')}<p>Already bought it? <a href="/pro-bundle/restore/">Restore your download</a>. Prefer free? <a href="/install/">Install skills free</a> or browse <a href="/skills/">documented skills</a>.</p>`
  }));
  count++;
  for (const [route, h1] of [['/pro-bundle/success', 'Download your OpenClaw Skill Safety Kit'], ['/pro-bundle/restore', 'Restore your OpenClaw Skill Safety Kit download']]) {
    writeRoute(route, injectMeta(template, {
      title: `${h1}`,
      description: `Download page for buyers of the ${pbName}.`,
      canonical: `${BASE_URL}${route}/`,
      robots: 'noindex, follow',
      bodyContent: `<h1>${h1}</h1><p>This page needs JavaScript to confirm your payment with Stripe. <a href="/pro-bundle/">Back to the ${pbName}</a>.</p>`
    }));
    count++;
  }

  // --- Static pages ---
  writeRoute('/privacy', injectMeta(template, {
    title: 'Privacy Policy',
    description: 'OpenClaw Skills Hub privacy policy. How we handle your data, cookies, and analytics.',
    canonical: `${BASE_URL}/privacy/`,
    bodyContent: `<h1>Privacy Policy</h1><p><strong>Last updated:</strong> March 1, 2026</p><h2>1. Information We Collect</h2><p>OpenClaw Skills Hub collects minimal data to provide and improve the service, including newsletter email addresses, usage analytics, and device/browser information.</p><h2>2. How We Use Your Data</h2><p>We use collected data to send newsletter updates with consent, analyze performance, improve the user experience, and detect abuse.</p><h2>3. Cookies</h2><p>We use essential cookies for site functionality and analytics cookies through Google Analytics. Cookies can be disabled in browser settings.</p><h2>4. Third-Party Services</h2><p>Google Analytics may process usage statistics under Google’s privacy policy. OpenClaw Skills Hub does not sell personal data.</p><h2>5. Data Retention</h2><p>Newsletter data is retained until unsubscribe. Analytics data follows Google Analytics retention settings.</p><h2>6. Your Rights</h2><p>You may request deletion of your data or unsubscribe from the newsletter at any time.</p><h2>7. Contact</h2><p>For privacy questions or deletion requests, email <a href="mailto:hello@openclaw-skillshub.com">hello@openclaw-skillshub.com</a>.</p>`
  }));
  count++;
  writeRoute('/terms', injectMeta(template, {
    title: 'Terms of Use',
    description: 'OpenClaw Skills Hub terms of use. Rules and guidelines for using the OpenClaw skills directory.',
    canonical: `${BASE_URL}/terms/`,
    bodyContent: `<h1>Terms of Use</h1><p><strong>Last updated:</strong> March 1, 2026</p><h2>1. Acceptance</h2><p>By using OpenClaw Skills Hub, you accept these Terms of Use. If you do not agree, discontinue use of the site.</p><h2>2. Description of Service</h2><p>OpenClaw Skills Hub is an independent directory and resource hub for OpenClaw skills, tutorials, articles, and educational content. It is not affiliated with the OpenClaw project.</p><h2>3. Disclaimer</h2><p>Listings, ratings, and reviews are informational. OpenClaw Skills Hub does not guarantee the security, functionality, or reliability of any listed skill. Users install skills at their own risk.</p><h2>4. Intellectual Property</h2><p>Original OpenClaw Skills Hub content belongs to OpenClaw Skills Hub. Skill data and descriptions remain the property of their respective authors.</p><h2>5. User Conduct</h2><p>Users must not scrape or reproduce content without permission, submit misleading information, or attempt to disrupt the service.</p><h2>6. Limitation of Liability</h2><p>OpenClaw Skills Hub is provided as is without warranties. OpenClaw Skills Hub is not liable for damages arising from use of the service or installation of listed skills.</p><h2>7. Changes</h2><p>These terms may be updated. Continued use after changes constitutes acceptance of the updated terms.</p>`
  }));
  count++;

  // Free tools. React renders their bodies (src/pages/SkillChecker.tsx, SkillCompare.tsx) from the same JSON.
  for (const [route, file] of [['/check', 'checkPage.json'], ['/skills/compare', 'comparePage.json']]) {
    const t = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'src', 'data', file), 'utf8'));
    const faqs = t.faqs || [];
    writeRoute(route, injectMeta(template, {
      title: t.title,
      description: t.description,
      canonical: `${BASE_URL}${route}/`,
      jsonLd: [
        {
          "@context": "https://schema.org", "@type": "WebApplication", name: t.h1, description: t.description, url: `${BASE_URL}${route}/`,
          applicationCategory: "SecurityApplication", operatingSystem: "Any", isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, publisher: { "@id": `${BASE_URL}/#organization` },
        },
        ...(faqs.length ? [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) }] : []),
      ],
      bodyContent: `<h1>${esc(t.h1)}</h1><p>${esc(t.intro)}</p>${faqs.map((f) => `<h2>${esc(f.question)}</h2><p>${esc(f.answer)}</p>`).join('')}`
    }));
    count++;
  }

  // Installation Center
  // Install guide: same source as src/pages/InstallCenter.tsx (src/data/installGuide.json).
  {
    const g = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'src', 'data', 'installGuide.json'), 'utf8'));
    const rich = (t) => esc(t).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    const fill = (cmd) => cmd.replace('{query}', 'calendar').replace('{ref}', '@owner/slug').replace('{version}', '').replace('{scope}', '');
    const docSkills = skills.filter((s) => s.registry)
      .map((s) => ({ s, top: s.registry.listings[0], owners: s.registry.listings.length }))
      .sort((x, y) => y.top.downloads - x.top.downloads);
    const body = `<h1>${esc(g.h1)}</h1>`
      + `<p><strong>Short answer:</strong> ${rich(g.answer)}</p>`
      + `<p>Checked against the official OpenClaw and ClawHub docs on ${esc(g.checked)}. Independent guide, not affiliated with OpenClaw or ClawHub.</p>`
      + `<h2>Install a skill safely in five commands</h2><ol>${g.skillSteps.map((st) => `<li><strong>${esc(st.title)}:</strong> <code>${esc(fill(st.cmd))}</code>. ${esc(st.note || '')}</li>`).join('')}</ol>`
      + `<h2>No OpenClaw yet? Install it first</h2>${g.platforms.map((pl) => `<h3>${esc(pl.label)}</h3><ol>${pl.steps.map((st) => `<li>${esc(st.title)}: <code>${esc(st.cmd)}</code>${st.note ? ` ${esc(st.note)}` : ''}</li>`).join('')}</ol>`).join('')}`
      + `<p>Full walkthrough: <a href="/articles/openclaw-setup-guide-2026/">OpenClaw setup guide</a>.</p>`
      + (g.clawhubCli ? `<h2>${esc(g.clawhubCli.heading)}</h2><p>${rich(g.clawhubCli.intro)}</p><ol>${g.clawhubCli.steps.map((st) => `<li><strong>${esc(st.title)}:</strong> <code>${esc(st.cmd)}</code>${st.note ? ` ${esc(st.note)}` : ''}</li>`).join('')}</ol><p>${rich(g.clawhubCli.after)}</p>` : '')
      + `<h2>openclaw skills or clawhub?</h2><table><caption>${esc(g.which.caption)}</caption><thead><tr>${g.which.headers.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${g.which.rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th><td><code>${esc(r[1])}</code></td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table>`
      + `<h2>Update, list and remove skills</h2><ul>${g.lifecycle.map((l) => `<li>${esc(l.task)}: <code>${esc(l.cmd)}</code></li>`).join('')}</ul>`
      + `<h2>Common install errors and fixes</h2>${g.troubleshooting.map((t) => `<h3>${esc(t.problem)}</h3><p>${esc(t.fix)}</p>`).join('')}`
      + `<p>Still stuck? See <a href="/articles/openclaw-skill-not-loading-fixes/">skill not loading: fixes</a>.</p>`
      + `<h2>Install commands for documented skills</h2><p>Most-downloaded publisher on ClawHub for each name; check the skill page for the others.</p><ul>${docSkills.map(({ s, top, owners }) => `<li><a href="/skills/${s.categorySlug}/${s.slug}/">${esc(s.name)}</a>: <code>${esc(installCmd(top.owner, s.slug))}</code> (${top.downloads.toLocaleString('en-US')} downloads${owners > 1 ? `, ${owners} publishers` : ''})</li>`).join('')}</ul>`
      + `<h2>Questions</h2>${g.faqs.map((f) => `<h3>${esc(f.question)}</h3><p>${esc(f.answer)}</p>`).join('')}`
      + `<h2>Related guides</h2><ul><li><a href="/articles/how-to-audit-skill-md/">How to audit a SKILL.md before installing</a></li><li><a href="/glossary/what-is-clawhub/">What is ClawHub?</a></li><li><a href="/articles/openclaw-skills-security/">Skill security checklist</a></li><li><a href="/articles/openclaw-skills-vs-plugins-vs-mcp/">Skills vs plugins vs MCP</a></li></ul>`
      + `<h2>Sources</h2><ul>${g.sources.map((src) => `<li><a href="${esc(src.url)}">${esc(src.label)}</a></li>`).join('')}</ul>`;
    writeRoute('/install', injectMeta(template, {
      title: g.title,
      description: g.description,
      canonical: `${BASE_URL}/install/`,
      jsonLd: [
        { "@context": "https://schema.org", "@type": "WebPage", name: g.title, description: g.description, url: `${BASE_URL}/install/`, dateModified: g.checked },
        { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${BASE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Install guide", item: `${BASE_URL}/install/` },
        ] },
        { "@context": "https://schema.org", "@type": "HowTo", name: "How to install an OpenClaw skill from ClawHub", totalTime: "PT5M",
          step: g.skillSteps.map((st, i) => ({ "@type": "HowToStep", position: i + 1, name: st.title, text: `${fill(st.cmd)}${st.note ? ` (${st.note})` : ''}` })) },
        { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: g.faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) },
      ],
      bodyContent: body,
    }));
    count++;
  }

  // Versions page: same sources as src/pages/Versions.tsx.
  {
    const rel = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'src', 'data', 'openclawReleases.json'), 'utf8'));
    const g = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'src', 'data', 'versionsGuide.json'), 'utf8'));
    const rich = (t) => esc(t).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    const stable = rel.releases.filter((r) => r.channel === 'stable');
    const beta = rel.releases.find((r) => r.channel === 'beta') || stable[0];
    const cutoff = new Date(`${rel.fetched}T00:00:00Z`); cutoff.setUTCDate(cutoff.getUTCDate() - 30);
    const last30 = stable.filter((r) => r.date > cutoff.toISOString().slice(0, 10)).length;
    const url = (v) => `https://github.com/openclaw/openclaw/releases/tag/v${v}`;
    const latest = stable[0];
    const body = `<h1>${esc(g.h1)}</h1>`
      + `<p><strong>Latest stable OpenClaw version: <a href="${url(latest.version)}">${esc(latest.version)}</a></strong>, released ${esc(latest.date)}${latest.contributors ? ` (${latest.commits} commits, ${latest.pullRequests} pull requests, ${latest.contributors} contributors)` : ''}. Latest beta: <a href="${url(beta.version)}">${esc(beta.version)}</a> (${esc(beta.date)}). ${last30} stable releases shipped in the 30 days to ${esc(rel.fetched)}; ${rel.totals.releases} releases (${rel.totals.stable} stable) since ${esc(rel.totals.firstRelease)}. Source: GitHub releases, checked ${esc(rel.fetched)}.</p>`
      + `<h2>How OpenClaw version numbers work</h2><p>${rich(g.versioning)}</p>`
      + `<table><caption>${esc(g.channels.caption)}</caption><thead><tr>${g.channels.headers.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${g.channels.rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td><td><code>${esc(r[2])}</code></td></tr>`).join('')}</tbody></table>`
      + `<h2>Check, update or pin your version</h2><ul>${g.commands.map((c) => `<li>${esc(c.task)}: <code>${esc(c.cmd.replace('{stable}', latest.version))}</code></li>`).join('')}</ul>`
      + `<p>New install? Start with the <a href="/articles/openclaw-setup-guide-2026/">OpenClaw setup guide</a>; to add skills see <a href="/install/">how to install OpenClaw skills</a>.</p>`
      + `<h2>Stable release history</h2><table><caption>Stable OpenClaw releases, newest first (GitHub release notes)</caption><thead><tr><th scope="col">Version</th><th scope="col">Released</th><th scope="col">Commits</th><th scope="col">Pull requests</th><th scope="col">Contributors</th></tr></thead><tbody>${stable.slice(0, 40).map((r) => `<tr><th scope="row"><a href="${url(r.version)}">${esc(r.version)}</a></th><td>${esc(r.date)}</td><td>${r.commits ?? '—'}</td><td>${r.pullRequests ?? '—'}</td><td>${r.contributors ?? '—'}</td></tr>`).join('')}</tbody></table>`
      + `<h2>Questions</h2>${g.faqs.map((f) => `<h3>${esc(f.question)}</h3><p>${esc(f.answer)}</p>`).join('')}`
      + `<h2>Sources</h2><ul>${g.sources.map((src) => `<li><a href="${esc(src.url)}">${esc(src.label)}</a></li>`).join('')}</ul>`;
    writeRoute('/versions', injectMeta(template, {
      title: g.title,
      description: g.description,
      canonical: `${BASE_URL}/versions/`,
      jsonLd: [
        { "@context": "https://schema.org", "@type": "WebPage", name: g.title, description: g.description, url: `${BASE_URL}/versions/`, dateModified: rel.fetched },
        { "@context": "https://schema.org", "@type": "SoftwareApplication", name: "OpenClaw", applicationCategory: "DeveloperApplication", operatingSystem: "macOS, Linux, Windows", softwareVersion: latest.version, license: "https://opensource.org/licenses/MIT", url: "https://openclaw.ai/", downloadUrl: `https://www.npmjs.com/package/openclaw/v/${latest.version}`, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
        { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${BASE_URL}/` },
          { "@type": "ListItem", position: 2, name: "OpenClaw versions", item: `${BASE_URL}/versions/` },
        ] },
        { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: g.faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) },
      ],
      bodyContent: body,
    }));
    count++;
  }

  // Cloudflare Pages serves this document with HTTP 404 for unknown paths.
  // Known routes above remain prerendered and continue to return HTTP 200.
  write404(template);

  // Cloudflare's native Git integration and GitHub Actions expose different
  // commit variables. Emit one stable fingerprint for either deployment path.
  const commit = process.env.CF_PAGES_COMMIT_SHA || process.env.VITE_BUILD_COMMIT || 'local';
  fs.writeFileSync(path.join(DIST, 'build-info.json'), JSON.stringify({
    version: commit.slice(0, 12),
    buildTime: process.env.VITE_BUILD_TIME || new Date().toISOString(),
    commit,
    source: process.env.CF_PAGES_COMMIT_SHA ? 'cloudflare-pages-git' : 'build',
  }));

  console.log(`✅ Prerendered ${count} routes with meta tags, JSON-LD, and crawlable content`);
}

main().catch(console.error);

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

// Mirror of homepageFaqs in src/pages/Index.tsx — keep in sync.
// The React app emits FAQPage + CollectionPage JSON-LD via SEOHead; the prerender
// must emit the same blocks so crawlers that don't run JS see them.
const HOMEPAGE_FAQS = [
  { question: "What are OpenClaw skills?", answer: "OpenClaw skills are modular capabilities defined in SKILL.md files that extend what OpenClaw can do. Each skill adds a specific function — from AI prompt chaining and browser automation to Gmail integration and code review. Install any skill with one command: npx clawhub@latest install <skill-name>." },
  { question: "Are OpenClaw skills safe?", answer: "Each skill carries one of three status labels: verified, community, or unreviewed. The Trust Score reflects that status, how recently the skill was updated, and its rating. The score is not an assessment of what a skill does or whether its code is correct — check the security badge and read the source before installing." },
  { question: "How do I install OpenClaw skills safely?", answer: "Install with npx clawhub@latest install <skill-name>. For safe installation: use verified skills, pin versions, review SKILL.md permissions (especially system.run and network access), audit dependencies, and test in a sandbox before production use." },
  { question: "How many OpenClaw skills are there?", answer: "The registry indexes over 5,705 OpenClaw skills across 10 categories including AI & LLMs, DevOps, Web Development, Browser Automation, Productivity, and Marketing. A smaller set of skills — currently 71 — have their own detail page with an install guide and Trust Score." },
  { question: "What is the Skill Trust Score?", answer: "A 0-100 rating built from six dimensions: security audit status, update recency, community trust, documentation quality, permission scope, and open-source status. Three of those are measured; the other three are derived from audit status. The full formula is on the methodology page." },
  { question: "How do I create custom OpenClaw skills?", answer: "Create a SKILL.md file with frontmatter (name, description, permissions) and markdown instructions. Define tools, input/output schemas, and behavioral logic. Test locally with npx clawhub@latest install ./path/to/skill, then publish with npx clawhub@latest publish." },
  { question: "What are the best OpenClaw skills for beginners?", answer: "Start with GPT Prompt Chainer (AI workflows), Deep Research (research automation), Browser Pilot (web automation), Notion Sync (productivity), and LLM Router (cost optimization). These five skills cover the most common use cases and work well together." },
  { question: "Is OpenClaw free to use?", answer: "Yes. OpenClaw is fully open-source under the MIT license with no framework usage fees. Users only pay for their own LLM provider API costs, or can use free local models via Ollama for zero-cost development." },
];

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
        answer: m[2].replace(/\[\[([^|]+)\|[^\]]+\]\]/g, '$1').trim(),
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
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmtN = (n) => n.toLocaleString('en-US');
const clawhubUrl = (owner, slug) => `https://clawhub.ai/${owner}/skills/${slug}`;
const installCmd = (owner, slug) => `clawhub install @${owner}/${slug}`;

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
      + `<h2>How to install ${esc(skill.slug)}</h2><ol><li>Install the ClawHub CLI: <code>npm i -g clawhub</code></li><li>Look at the files first: <code>clawhub inspect @${esc(primary.owner)}/${esc(skill.slug)}</code></li><li>Install: <code>${esc(installCmd(primary.owner, skill.slug))}</code></li></ol>`
      + (faqs.length ? `<h2>Frequently asked questions</h2>${faqs.map((f) => `<h3>${esc(f.question)}</h3><p>${esc(f.answer)}</p>`).join('')}` : ''),
  };
}

function injectMeta(html, { title, description, canonical, type = 'website', jsonLd, bodyContent, robots }) {
  if (robots) {
    html = html.replace(/<meta name="robots" content="[^"]*"/, `<meta name="robots" content="${robots}"`);
  }
  // Home page title is specified verbatim and must not gain a brand suffix.
  const HOME_TITLE = 'OpenClaw Skills Hub — Skill Directory, Install Guides & Trust Scores';
  const fullTitle = (title === HOME_TITLE || title.includes('ClawSkills'))
    ? title
    : `${title} | ClawSkills`;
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
      `<div id="root"><div class="prerendered-content">${bodyContent}</div></div>`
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

function writeRoute(routePath, html) {
  const dir = path.join(DIST, routePath);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}

function write404(template) {
  let html = template
    .replace(/<title>[^<]*<\/title>/, '<title>Page Not Found (404) | ClawSkills</title>')
    .replace(
      /<meta name="description" content="[^"]*"/,
      '<meta name="description" content="The requested ClawSkills page could not be found."'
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
      '<div id="root"></div><noscript><main><h1>404 — Page not found</h1><p>The requested ClawSkills page does not exist.</p><p><a href="/">Return to ClawSkills</a></p></main></noscript>'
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

  const { articles, skills, categories, tutorials, glossaryEntries, intentHubs = [] } = data;

  // --- Homepage ---
  // Already has index.html, but we enhance it
  const homeHtml = injectMeta(template, {
    title: 'OpenClaw Skills Hub — Skill Directory, Install Guides & Trust Scores',
    description: 'Browse OpenClaw AI agent skills with install guides and Trust Scores, and see exactly how each score is calculated before you install.',
    canonical: `${BASE_URL}/`,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "ClawSkills",
        url: BASE_URL,
        description: "A directory of OpenClaw AI agent skills with install guides and Trust Scores. 5,705+ indexed skills across 10 categories.",
        potentialAction: {
          "@type": "SearchAction",
          target: `${BASE_URL}/skills?q={search_term_string}`,
          "query-input": "required name=search_term_string"
        }
      },
      {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: "ClawSkills",
        url: BASE_URL,
        logo: `${BASE_URL}/og-image.png`
      },
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "OpenClaw Skills Directory",
        description: "Browse 5,705+ indexed OpenClaw AI agent skills across 10 categories with install guides and Trust Scores.",
        url: `${BASE_URL}/`,
        numberOfItems: 5705,
        inLanguage: "en-US",
        isPartOf: { "@type": "WebSite", name: "ClawSkills", url: BASE_URL }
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
    bodyContent: `<h1>OpenClaw Skills Hub — Skill Directory</h1>
<p>ClawSkills is the directory for OpenClaw AI agent skills: 5,705+ skills cataloged across ${categories.length} categories, 71 with full detail pages carrying an inspectable Trust Score out of 100. Install any skill with <code>npx clawhub@latest install &lt;skill-name&gt;</code>. Independent and unaffiliated with OpenClaw.</p>
<p><a href="/pro-bundle/">Get the OpenClaw Skill Safety Kit for $7.99</a> or <a href="/install/">install skills for free</a> from the install center.</p>
<h2>Browse OpenClaw skills by category</h2>
<ul>${categories.map(c => `<li><a href="/skills/${c.slug}/">${c.name}</a> — ${c.description}</li>`).join('')}</ul>
<h2>Top verified OpenClaw skills</h2>
<ul>${skills.filter(s => s.securityStatus === 'verified').sort((a, b) => b.rating - a.rating).slice(0, 30).map(s => `<li><a href="/skills/${s.categorySlug}/${s.slug}/">${s.name}</a> — ${s.description}</li>`).join('')}</ul>
<h2>OpenClaw guides and tutorials</h2>
<ul>${articles.slice(0, 15).map(a => `<li><a href="/articles/${a.slug}/">${a.title}</a></li>`).join('')}</ul>
<h2>Frequently Asked Questions</h2>
${HOMEPAGE_FAQS.slice(0, 6).map(f => `<h3>${f.question}</h3><p>${f.answer}</p>`).join('')}
<h2>OpenClaw Skills Starter Series</h2>
<p>Get four concise emails covering skill discovery, security checks, practical workflows, and essential resources.</p>
<form id="newsletter-static" method="post" action="/api/email/subscribe"><label>Email <input type="email" name="email" placeholder="your@email.com" required></label> <button type="submit">Subscribe</button></form>
<p id="newsletter-static-msg">Free forever. Unsubscribe anytime. No spam.</p>
<script>document.getElementById('newsletter-static').addEventListener('submit',function(e){e.preventDefault();var f=e.target;fetch('/api/email/subscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:f.email.value,source_page:location.pathname})}).then(function(r){return r.json()}).then(function(d){document.getElementById('newsletter-static-msg').textContent=d.message||'Check your inbox to confirm your subscription.';f.reset();}).catch(function(){document.getElementById('newsletter-static-msg').textContent='Something went wrong. Try again.';});});</script>
<p>New to OpenClaw? Start with the <a href="/skills/">full skills directory</a> or the <a href="/install/">install center</a>.</p>`
  });
  fs.writeFileSync(path.join(DIST, 'index.html'), homeHtml);
  count++;

  // --- Skills Directory ---
  writeRoute('/skills', injectMeta(template, {
    title: 'OpenClaw Skills Directory — Documented Skill Guides & Catalog Overview',
    description: 'Browse documented OpenClaw skill profiles with install commands, ratings, and trust signals. The wider OpenClaw ecosystem catalogs 5,705+ skills across 10 categories.',
    canonical: `${BASE_URL}/skills/`,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "OpenClaw Skills Directory",
      numberOfItems: skills.length,
      itemListElement: skills.map((s, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: s.name,
        url: `${BASE_URL}/skills/${s.categorySlug}/${s.slug}/`
      }))
    },
    bodyContent: `<h1>OpenClaw Skills Directory — Documented Skill Guides</h1><p>Browse documented OpenClaw skill profiles across ${categories.length} categories, with install commands, ratings, and trust signals. The wider OpenClaw ecosystem catalogs 5,705+ skills.</p><ul>${skills.slice(0, 100).map(s => `<li><a href="/skills/${s.categorySlug}/${s.slug}/">${s.name}</a> — ${s.description}</li>`).join('')}</ul>`  }));
  count++;

  // --- Category Pages ---
  for (const cat of categories) {
    const catSkills = skills.filter(s => s.categorySlug === cat.slug);
    writeRoute(`/skills/${cat.slug}`, injectMeta(template, {
      title: `${cat.name} — OpenClaw Skills | ClawSkills`,
      description: `Browse ${cat.count}+ ${cat.name} skills for OpenClaw. ${cat.description}`,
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
      bodyContent: `<h1>${cat.name} — OpenClaw Skills</h1><p>${cat.description}</p><ul>${catSkills.map(s => `<li><a href="/skills/${s.categorySlug}/${s.slug}/">${s.name}</a> — ${s.description}</li>`).join('')}</ul>`
    }));
    count++;
  }

  // --- Individual Skill Pages ---
  for (const skill of skills) {
    if (skill.registry) {
      writeRoute(`/skills/${skill.categorySlug}/${skill.slug}`, injectMeta(template, registrySkillPage(skill, categories.find((c) => c.slug === skill.categorySlug))));
      count++;
      continue;
    }
    const skillFaqs = (skill.faqs || []).map(f => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer }
    }));
    const useCaseList = (skill.useCases || []).map(u => `<li>${u}</li>`).join('');
    const faqContent = (skill.faqs || []).map(f => `<h3>${f.question}</h3><p>${f.answer}</p>`).join('');
    const relatedContent = (skill.relatedSlugs || []).map(slug => {
      const related = skills.find(s => s.slug === slug);
      return related ? `<li><a href="/skills/${related.categorySlug}/${related.slug}/">${related.name}</a></li>` : '';
    }).join('');
    writeRoute(`/skills/${skill.categorySlug}/${skill.slug}`, injectMeta(template, {
      title: `${skill.name} — Skill Profile & Install Notes | ClawSkills`,
      robots: 'noindex, follow',
      description: skill.description.slice(0, 160),
      canonical: `${BASE_URL}/skills/${skill.categorySlug}/${skill.slug}/`,
      type: 'article',
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: skill.name,
          description: skill.description,
          applicationCategory: "DeveloperApplication",
          author: { "@type": "Person", name: skill.author },
          softwareVersion: skill.version,
          dateModified: skill.lastUpdated,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }
        },
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
            { "@type": "ListItem", position: 2, name: skill.category, item: `${BASE_URL}/skills/${skill.categorySlug}/` },
            { "@type": "ListItem", position: 3, name: skill.name, item: `${BASE_URL}/skills/${skill.categorySlug}/${skill.slug}/` }
          ]
        },
        ...(skillFaqs.length ? [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: skillFaqs }] : [])
      ],
      bodyContent: `<h1>${skill.name}</h1><p>${skill.description}</p><p><strong>Category:</strong> ${skill.category} | <strong>Security status:</strong> ${skill.securityStatus} | <strong>Rating:</strong> ${skill.rating}/5 | <strong>Version:</strong> ${skill.version}</p><h2>What ${skill.name} does</h2><p>${skill.longDescription || skill.description}</p><h2>Use cases</h2><ul>${useCaseList}</ul><h2>Install ${skill.name}</h2><pre><code>${skill.installCmd}</code></pre>${faqContent ? `<h2>Frequently asked questions</h2>${faqContent}` : ''}${relatedContent ? `<h2>Related OpenClaw skills</h2><ul>${relatedContent}</ul>` : ''}`
    }));
    count++;
  }

  // --- Articles Index ---
  writeRoute('/articles', injectMeta(template, {
    title: 'OpenClaw Guides: Install, Security & Comparisons — ClawSkills',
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
        author: { "@type": "Organization", name: "ClawSkills" },
        publisher: { "@type": "Organization", name: "ClawSkills", url: BASE_URL },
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

    const sectionContent = article.sections.map(s =>
      `<h2>${s.heading}</h2><p>${s.content.replace(/\[\[([^|]*)\|([^\]]*)\]\]/g, (_, text, href) => `<a href="${withTrailingSlash(href)}">${text}</a>`).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')}</p>`
    ).join('');

    // Mirror ArticlePage.tsx: the "TL;DR" line, the video titles and the skill picks. The picks are the body of a
    // roundup, and they were missing here: a page that shows visitors five skills gave crawlers that do not run
    // JavaScript only its introduction (112 words for the notes & PKM roundup). Ratings are left out on purpose:
    // only skills in skillRegistry.ts carry numbers checked against the ClawHub registry.
    const picks = article.skills || [];
    const tldr = picks.length
      ? `<h2>TL;DR — Key Takeaways</h2><p>${esc(article.metaDescription)} This guide covers ${picks.length} curated skills including ${picks.slice(0, 3).map(p => esc(p.name)).join(', ')}${picks.length > 3 ? `, and ${picks.length - 3} more` : ''}.</p>`
      : '';
    const videoContent = (article.videos || []).length
      ? `<h2>Watch: Related Videos</h2><ul>${article.videos.map(v => `<li>${esc(v.title)}</li>`).join('')}</ul>`
      : '';
    const pickContent = picks.length
      ? `<h2>Skills covered in this guide</h2><ol>${picks.map(p => {
          const full = skillBySlug.get(p.slug);
          const href = full ? `/skills/${full.categorySlug}/${full.slug}/` : '/skills/';
          return `<li><h3>${esc(p.name)}</h3><p>${esc(p.description)}</p><p>${esc(p.whyPicked)}</p><p>Install: <code>${esc(p.installCmd)}</code></p><p><a href="${href}">Full skill review</a></p></li>`;
        }).join('')}</ol>`
      : '';

    writeRoute(`/articles/${article.slug}`, injectMeta(template, {
      title: article.metaTitle,
      description: article.metaDescription,
      canonical: `${BASE_URL}/articles/${article.slug}/`,
      type: 'article',
      jsonLd: articleJsonLd,
      bodyContent: `<h1>${article.title}</h1><p>${article.heroDescription}</p>${tldr}${sectionContent}${videoContent}${pickContent}`
    }));
    count++;
  }

  // --- Tutorials Index ---
  writeRoute('/tutorials', injectMeta(template, {
    title: 'OpenClaw Tutorials — Step-by-Step Guides | ClawSkills',
    description: 'Step-by-step tutorials for OpenClaw skills. From beginner setup to advanced multi-agent workflows.',
    canonical: `${BASE_URL}/tutorials/`,
    bodyContent: `<h1>OpenClaw Tutorials</h1><ul>${tutorials.map(t => `<li><a href="/tutorials/${t.slug}/">${t.title}</a> — ${t.metaDescription}</li>`).join('')}</ul>`
  }));
  count++;

  // --- Individual Tutorial Pages ---
  for (const tutorial of tutorials) {
    const sectionContent = tutorial.sections.map(s =>
      `<h2>${s.heading}</h2><p>${s.content.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')}</p>${s.codeBlock ? `<pre><code>${s.codeBlock.code}</code></pre>` : ''}`
    ).join('');

    writeRoute(`/tutorials/${tutorial.slug}`, injectMeta(template, {
      title: `${tutorial.title} | ClawSkills`,
      description: tutorial.metaDescription,
      canonical: `${BASE_URL}/tutorials/${tutorial.slug}/`,
      type: 'article',
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "HowTo",
          name: tutorial.title,
          description: tutorial.metaDescription,
          step: tutorial.sections.map((s, i) => ({
            "@type": "HowToStep",
            position: i + 1,
            name: s.heading,
            text: s.content.slice(0, 200)
          }))
        },
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
            { "@type": "ListItem", position: 2, name: "Tutorials", item: `${BASE_URL}/tutorials` },
            { "@type": "ListItem", position: 3, name: tutorial.title, item: `${BASE_URL}/tutorials/${tutorial.slug}` }
          ]
        }
      ],
      bodyContent: `<h1>${tutorial.title}</h1><p>${tutorial.metaDescription}</p>${sectionContent}`
    }));
    count++;
  }

  // --- Glossary Index ---
  writeRoute('/glossary', injectMeta(template, {
    title: 'OpenClaw Glossary — AI Agent Terms Explained | ClawSkills',
    description: 'Comprehensive glossary of OpenClaw and AI agent terms. Learn about skills, RAG pipelines, prompt chaining, LLM routing, and more.',
    canonical: `${BASE_URL}/glossary/`,
    bodyContent: `<h1>OpenClaw Glossary</h1><ul>${glossaryEntries.map(g => `<li><a href="/glossary/${g.slug}/">${g.term}</a> — ${g.shortDefinition}</li>`).join('')}</ul>`
  }));
  count++;

  // --- Individual Glossary Pages ---
  for (const entry of glossaryEntries) {
    const sectionContent = entry.sections.map(s =>
      `<h2>${s.heading}</h2><p>${s.content.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')}</p>`
    ).join('');
    const faqContent = entry.faqs?.length
      ? `<h2>FAQ</h2>${entry.faqs.map(f => `<h3>${f.question}</h3><p>${f.answer}</p>`).join('')}`
      : '';

    writeRoute(`/glossary/${entry.slug}`, injectMeta(template, {
      title: entry.metaTitle,
      description: entry.metaDescription,
      canonical: `${BASE_URL}/glossary/${entry.slug}/`,
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "DefinedTerm",
          name: entry.term,
          description: entry.shortDefinition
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
            { "@type": "ListItem", position: 2, name: "Glossary", item: `${BASE_URL}/glossary` },
            { "@type": "ListItem", position: 3, name: entry.term, item: `${BASE_URL}/glossary/${entry.slug}` }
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

  // --- Trust Score methodology ---
  writeRoute('/methodology', injectMeta(template, {
    title: 'Trust Score Methodology — How Every OpenClaw Skill Score Is Calculated',
    description: 'The six dimensions behind every ClawSkills Trust Score, the exact formula for each, and which three are derived from audit status rather than independently measured.',
    canonical: `${BASE_URL}/methodology/`,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Trust Score Methodology",
      url: `${BASE_URL}/methodology/`,
      description: "How the ClawSkills Trust Score is calculated from six dimensions, including which are measured and which are derived."
    },
    bodyContent: `<h1>Trust Score Methodology</h1><p>Every skill on ClawSkills shows a Trust Score from 0 to 100, calculated from six dimensions scored 0-10 each and normalised against a 60-point maximum.</p><h2>The six dimensions</h2><ul><li><strong>Security Audit</strong> (measured) — verified 10, community 6, unreviewed 2.</li><li><strong>Update Recency</strong> (measured) — under 2 months 10, under 6 months 7, otherwise 4.</li><li><strong>Community Trust</strong> (measured) — the skill rating multiplied by 2.</li><li><strong>Documentation Quality</strong> (derived) — verified 9, otherwise 6. Not independently assessed.</li><li><strong>Permission Scope</strong> (derived) — verified 9, community 7, unreviewed 4. No permission manifest is inspected.</li><li><strong>Open Source</strong> (derived) — always 10, so it never distinguishes one skill from another.</li></ul><p>The score is primarily a restatement of audit status and how recently a skill was updated. It is not an assessment of what a skill does or whether its code is safe.</p>`
  }));
  count++;

  // Pro Bundle (OpenClaw Skill Safety Kit). Numbers come from src/data/proBundleStats.json (ClawHub snapshot).
  // PRO_BUNDLE_LIVE=1 in the Pages build env marks the offer InStock once Stripe + delivery are configured.
  const pb = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'src', 'data', 'proBundleStats.json'), 'utf8'));
  // Link straight to Stripe: the production Worker follows redirects, so /api/pro-bundle/buy can't hand off.
  const pbLink = /^https:\/\/buy\.stripe\.com\/[A-Za-z0-9_]+$/.test(process.env.PRO_BUNDLE_PAYMENT_LINK || '') ? process.env.PRO_BUNDLE_PAYMENT_LINK : '/api/pro-bundle/buy';
  const pbLive = process.env.PRO_BUNDLE_LIVE === '1';
  const pbName = 'OpenClaw Skill Safety Kit';
  const pbFaq = [
    ['What exactly do I download?', `A zip file with four folders: tools (clawkit.mjs), catalog (the ${pb.skills}-skill catalogue as an offline web page and CSV files), guides (three Markdown playbooks) and templates (three SKILL.md starter skills). You download it straight after paying.`],
    ['Does it include skills?', "No. Skills are free on ClawHub and you should install them from there with the owner-qualified command. The kit helps you choose and check them; it does not repackage other people's skills."],
    ['Does a good verdict mean a skill is safe?', "No. The verdict summarises ClawHub's scanners, moderation, copycat publishers and install counts, and lists the reasons. It tells you where to look, not that there is nothing to find."],
    ['What do I need to run clawkit?', "Node.js 18 or newer on macOS, Linux or Windows, and an internet connection to reach ClawHub's public API. No account, API key or install step."],
    ['Can I get a refund?', "Yes. Reply to your Stripe receipt within 14 days of buying and we refund the full $7.99, no questions asked. The download link stops working once the refund goes through."],
    ['Is this made by OpenClaw or ClawHub?', "No. ClawSkills is an independent site. The kit uses ClawHub's public API and documentation and links to them as sources."],
  ];
  writeRoute('/pro-bundle', injectMeta(template, {
    title: `${pbName}: check ClawHub skills before you install ($7.99) | ClawSkills`,
    description: `clawkit checks any ClawHub skill's publisher, scanners and copycats in seconds. Plus a catalogue of the ${pb.skills} most-downloaded skills with scan results, playbooks and SKILL.md templates. $7.99 one-time download.`,
    canonical: `${BASE_URL}/pro-bundle/`,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "Product",
        name: pbName,
        description: `Downloadable kit for checking OpenClaw skills before installing them: the clawkit command-line checker, a catalogue of the ${pb.skills} most-downloaded ClawHub skills with scan results, three playbooks and three SKILL.md templates.`,
        brand: { "@type": "Brand", name: "ClawSkills" },
        offers: { "@type": "Offer", url: `${BASE_URL}/pro-bundle/`, priceCurrency: "USD", price: "7.99", availability: pbLive ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", seller: { "@type": "Organization", name: "ClawSkills" } }
      },
      { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: pbFaq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }
    ],
    bodyContent: `<h1>Check every OpenClaw skill before your agent runs it</h1><p>The ${pbName}: a command-line checker, a scanned catalogue of the ${pb.skills.toLocaleString('en-US')} most-downloaded ClawHub skills, and the playbooks to install and publish skills safely. <strong>$7.99 one time</strong>, instant download, 14-day full refund.</p>${pbLive ? `<p><a href="${pbLink}">Get the kit for $7.99</a></p>` : '<p role="status"><strong>Checkout opens soon.</strong> Payments are not switched on yet.</p>'}<h2>Why check first? ClawHub's own data, ${pb.snapshot}</h2><ul><li>${pb.sharedSlugSkills} of the ${pb.skills} most-downloaded skills share their name with other publishers; the slug <code>${pb.mostPublishersSlug}</code> has ${pb.mostPublishers}.</li><li>${pb.scannerDoNotInstall} had at least one ClawHub scanner rate the latest version CRITICAL or "do not install".</li><li>${pb.okToEvaluate} passed every check in the kit.</li></ul><h2>What's in the kit</h2><ul><li><strong>clawkit</strong>: vet, audit, find and lint commands that read ClawHub's public API live (Node 18+, one file, no dependencies)</li><li><strong>Catalogue</strong> of the ${pb.skills} most-downloaded skills with owner-qualified install commands, scan results and verdicts (offline web page and CSV), ${pb.copycatSlugs} copycat slugs, and clean picks in ${pb.categories} categories</li><li><strong>Three playbooks</strong>: safe install, reading ClawHub scans, publishing your first skill</li><li><strong>Three SKILL.md templates</strong> that pass clawkit lint</li></ul><h2>Questions</h2>${pbFaq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('')}<p>Already bought it? <a href="/pro-bundle/restore/">Restore your download</a>. Prefer free? <a href="/install/">Install skills free</a> or browse <a href="/skills/">documented skills</a>.</p>`
  }));
  count++;
  for (const [route, h1] of [['/pro-bundle/success', 'Download your OpenClaw Skill Safety Kit'], ['/pro-bundle/restore', 'Restore your OpenClaw Skill Safety Kit download']]) {
    writeRoute(route, injectMeta(template, {
      title: `${h1} | ClawSkills`,
      description: `Download page for buyers of the ${pbName}.`,
      canonical: `${BASE_URL}${route}/`,
      robots: 'noindex, follow',
      bodyContent: `<h1>${h1}</h1><p>This page needs JavaScript to confirm your payment with Stripe. <a href="/pro-bundle/">Back to the ${pbName}</a>.</p>`
    }));
    count++;
  }

  // --- Static pages ---
  writeRoute('/privacy', injectMeta(template, {
    title: 'Privacy Policy — ClawSkills',
    description: 'ClawSkills privacy policy. How we handle your data, cookies, and analytics.',
    canonical: `${BASE_URL}/privacy/`,
    bodyContent: `<h1>Privacy Policy</h1><p><strong>Last updated:</strong> March 1, 2026</p><h2>1. Information We Collect</h2><p>ClawSkills collects minimal data to provide and improve the service, including newsletter email addresses, usage analytics, and device/browser information.</p><h2>2. How We Use Your Data</h2><p>We use collected data to send newsletter updates with consent, analyze performance, improve the user experience, and detect abuse.</p><h2>3. Cookies</h2><p>We use essential cookies for site functionality and analytics cookies through Google Analytics. Cookies can be disabled in browser settings.</p><h2>4. Third-Party Services</h2><p>Google Analytics may process usage statistics under Google’s privacy policy. ClawSkills does not sell personal data.</p><h2>5. Data Retention</h2><p>Newsletter data is retained until unsubscribe. Analytics data follows Google Analytics retention settings.</p><h2>6. Your Rights</h2><p>You may request deletion of your data or unsubscribe from the newsletter at any time.</p><h2>7. Contact</h2><p>For privacy inquiries, contact ClawSkills through its community Discord or GitHub.</p>`
  }));
  count++;
  writeRoute('/terms', injectMeta(template, {
    title: 'Terms of Use — ClawSkills',
    description: 'ClawSkills terms of use. Rules and guidelines for using the OpenClaw skills directory.',
    canonical: `${BASE_URL}/terms/`,
    bodyContent: `<h1>Terms of Use</h1><p><strong>Last updated:</strong> March 1, 2026</p><h2>1. Acceptance</h2><p>By using ClawSkills, you accept these Terms of Use. If you do not agree, discontinue use of the site.</p><h2>2. Description of Service</h2><p>ClawSkills is an independent directory and resource hub for OpenClaw skills, tutorials, articles, and educational content. It is not affiliated with the OpenClaw project.</p><h2>3. Disclaimer</h2><p>Listings, ratings, and reviews are informational. ClawSkills does not guarantee the security, functionality, or reliability of any listed skill. Users install skills at their own risk.</p><h2>4. Intellectual Property</h2><p>Original ClawSkills content belongs to ClawSkills. Skill data and descriptions remain the property of their respective authors.</p><h2>5. User Conduct</h2><p>Users must not scrape or reproduce content without permission, submit misleading information, or attempt to disrupt the service.</p><h2>6. Limitation of Liability</h2><p>ClawSkills is provided as is without warranties. ClawSkills is not liable for damages arising from use of the service or installation of listed skills.</p><h2>7. Changes</h2><p>These terms may be updated. Continued use after changes constitutes acceptance of the updated terms.</p>`
  }));
  count++;

  // Skills compare
  writeRoute('/skills/compare', injectMeta(template, {
    title: 'Compare OpenClaw Skills Side by Side | ClawSkills',
    description: 'Compare documented OpenClaw skills by category, rating, security status, version, and installation command.',
    canonical: `${BASE_URL}/skills/compare/`,
    jsonLd: { "@context": "https://schema.org", "@type": "WebPage", name: "Compare OpenClaw Skills", description: "Compare documented OpenClaw skills by available directory signals.", url: `${BASE_URL}/skills/compare/` },
    bodyContent: `<h1>Compare OpenClaw Skills</h1><p>Use the comparison tool to evaluate documented OpenClaw skills side by side. Available directory signals include category, rating, security status, version, description, and installation command.</p><h2>How comparison works</h2><ol><li>Select two documented skills from the directory.</li><li>Compare their descriptions, categories, ratings, security status, and versions.</li><li>Review each installation command and the linked detail page before installing.</li></ol><p>Skill ratings and security labels are directory signals, not guarantees. Review the individual skill page and source information before installation.</p><p><a href="/skills/">Browse the documented skills directory</a> or <a href="/methodology/">read the Trust Score methodology</a>.</p>`
  }));
  count++;

  // Installation Center
  writeRoute('/install', injectMeta(template, {
    title: 'ClawHub Install Guide — How to Install OpenClaw Skills (npx clawhub install) | ClawSkills',
    description: 'How to install OpenClaw skills with the ClawHub CLI: npx clawhub@latest install commands for macOS, Linux and Windows WSL — plus fixes for clawhub command not found.',
    canonical: `${BASE_URL}/install/`,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: "OpenClaw Installation Center",
        description: "Install commands for OpenClaw and 5,705+ indexed skills.",
        url: `${BASE_URL}/install`
      },
      {
        "@context": "https://schema.org",
        "@type": "HowTo",
        name: "How to Install OpenClaw",
        description: "Step-by-step guide to install OpenClaw and skills on macOS, Linux, and Windows WSL.",
        totalTime: "PT5M",
        step: [
          { "@type": "HowToStep", position: 1, name: "Install Node.js", text: "Install Node.js v18+ using your package manager." },
          { "@type": "HowToStep", position: 2, name: "Install OpenClaw CLI", text: "Run npm install -g clawhub@latest" },
          { "@type": "HowToStep", position: 3, name: "Initialize project", text: "Run clawhub init my-project" },
          { "@type": "HowToStep", position: 4, name: "Install skills", text: "Run npx clawhub@latest install <skill-name>" }
        ]
      }
    ],
    bodyContent: `<h1>ClawHub Install Guide: How to Install OpenClaw Skills</h1><p><strong>Direct answer:</strong> the fastest way to install an OpenClaw skill is <code>npx clawhub@latest install &lt;skill-name&gt;</code>. ClawHub is the official registry; the <code>clawhub install</code> command downloads a skill's SKILL.md into your project.</p><h2>Quick start: clawhub install in 4 steps</h2><ol><li>Install Node.js v18 or newer.</li><li>Run <code>npm install -g clawhub@latest</code>.</li><li>Run <code>clawhub init my-project</code>.</li><li>Run <code>npx clawhub@latest install &lt;skill-name&gt;</code> — e.g. <code>npx clawhub@latest install gpt-prompt-chainer</code>.</li></ol><h2>Troubleshooting: clawhub command not found</h2><ul><li>If you get "clawhub: command not found", run it with <code>npx clawhub@latest</code> instead of the global binary, or add npm's global bin folder to your PATH.</li><li>On Windows, use PowerShell or Windows WSL with Node.js v18+.</li></ul><p>Browse all 5,705+ indexed skills in the <a href="/skills/">OpenClaw skills directory</a>.</p>`
  }));
  count++;

  // Versions page
  writeRoute('/versions', injectMeta(template, {
    title: 'OpenClaw Version History — Compare All Releases & Features | ClawSkills',
    description: 'Complete OpenClaw version history with feature comparison tables, release highlights, GitHub links, and migration guides.',
    canonical: `${BASE_URL}/versions/`,
    bodyContent: `<h1>OpenClaw Version History</h1><p>Track every OpenClaw release from v0.25 to the latest v0.30. Compare features, view breaking changes, and access GitHub release pages.</p>`
  }));
  count++;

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

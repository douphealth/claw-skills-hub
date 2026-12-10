/**
 * Regenerates public/llms-full.txt from the TypeScript data files so the
 * full-text reference for AI crawlers never goes stale.
 * Run: node scripts/generate-llms-full.mjs
 *
 * Loads data exactly like scripts/extract-data.mjs (esbuild bundle + import).
 * Writes to public/ (source of truth) and dist/ (so the current build ships
 * the fresh copy — vite copies public/ into dist/ before this script runs).
 */

import { build } from 'esbuild';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const BASE_URL = 'https://openclaw-skillshub.com';

async function loadData() {
  const dataFiles = {
    skills: 'src/data/skills.ts',
    articles: 'src/data/articles.ts',
    tutorials: 'src/data/tutorials.ts',
    glossary: 'src/data/glossary.ts',
  };
  const result = {};
  for (const [key, filePath] of Object.entries(dataFiles)) {
    const outfile = path.join(ROOT, `.tmp-llms-${key}.mjs`);
    await build({
      entryPoints: [path.join(ROOT, filePath)],
      bundle: true,
      format: 'esm',
      platform: 'browser',
      outfile,
      external: [],
      alias: { '@': path.join(ROOT, 'src') },
      loader: { '.jpg': 'empty', '.png': 'empty', '.svg': 'empty', '.webp': 'empty' },
    });
    const mod = await import(pathToFileURL(outfile).href);
    if (key === 'skills') {
      result.skills = mod.skills;
      result.categories = mod.categories;
    } else if (key === 'articles') {
      result.articles = mod.articles;
    } else if (key === 'tutorials') {
      result.tutorials = mod.tutorials;
    } else if (key === 'glossary') {
      result.glossaryEntries = mod.glossaryEntries;
    }
    fs.unlinkSync(outfile);
  }
  return result;
}

function generate({ skills, categories, articles, tutorials, glossaryEntries }) {
  const today = new Date().toISOString().slice(0, 10);
  const lines = [];
  lines.push('# OpenClaw Complete Skill Catalog & Knowledge Base');
  lines.push(`> Last updated: ${today}`);
  const registrySkills = skills.filter((s) => s.registry);
  lines.push(`> Skill profiles checked against the ClawHub registry: ${registrySkills.length} | Categories: ${categories.length} | Articles: ${articles.length} | Tutorials: ${tutorials.length} | Glossary terms: ${glossaryEntries.length}`);
  lines.push('');
  lines.push('## Site Information');
  lines.push('- Name: ClawSkills');
  lines.push(`- URL: ${BASE_URL}`);
  lines.push('- Purpose: Independent guides to OpenClaw skills: owner-specific install commands, ClawHub security scans explained, tutorials');
  lines.push('- Install a skill: `npm i -g clawhub`, then `clawhub install @owner/slug` (several publishers can share a slug, so name the owner)');
  lines.push('- Independent and unaffiliated with OpenClaw.');
  lines.push('');
  lines.push('## Quick Facts');
  lines.push('- Framework: OpenClaw (open-source, MIT license, 150K+ GitHub stars)');
  lines.push('- Supported OS: macOS, Linux, Windows WSL');
  lines.push('- Supported LLMs: OpenAI, Anthropic, Google, Mistral, Cohere, Ollama');
  lines.push('- Status labels: Verified, Community, Unreviewed (as recorded in each skill\'s data)');
  lines.push('');
  lines.push('## Install Guide (4 steps)');
  lines.push('1. Install Node.js and npm.');
  lines.push('2. Run `npm i -g clawhub` (or `pnpm add -g clawhub`), then `clawhub --help` to check it works.');
  lines.push('3. Look at a skill before installing: `clawhub inspect @owner/slug`.');
  lines.push('4. Install it: `clawhub install @owner/slug` — e.g. `clawhub install @ivangdavila/pdf-generator`. It is extracted into `skills/<slug>` under your working directory.');
  lines.push('Source: ClawHub CLI docs, https://github.com/openclaw/clawhub/blob/main/docs/cli.md');
  lines.push('Troubleshooting: if you get "clawhub: command not found", run it via `npx clawhub@latest` instead of the global binary, or add npm\'s global bin folder to your PATH. On Windows, use PowerShell or Windows WSL with Node.js v18+.');
  lines.push('');
  lines.push('## How skill data is checked');
  lines.push('- Skill pages listed below were rebuilt from ClawHub\'s public API (publisher, version, downloads, installs, stars, licence, ClawHub\'s own moderation verdict) and each skill\'s SKILL.md. The fetch date is shown on each page.');
  lines.push('- We have not installed, run or audited these skills. Security results are ClawHub\'s own scans, reported as-is.');
  lines.push('- The former 0-100 Trust Score was retired in December 2026 because its inputs could not be traced to any source. Details: /methodology/');
  lines.push('');
  lines.push('---');
  lines.push('');

  for (const cat of categories) {
    lines.push(`## ${cat.name} (${cat.count} skills)`);
    lines.push(cat.description);
    lines.push('');
    // Only skills rebuilt from ClawHub registry data are described; other records are unverified.
    for (const s of registrySkills.filter((x) => x.categorySlug === cat.slug)) {
      lines.push(`### ${s.name} (slug: ${s.slug})`);
      lines.push(`- **Description**: ${s.description}`);
      for (const l of s.registry.listings) {
        lines.push(`- **@${l.owner}** — ${l.displayName} v${l.version}; ${l.downloads.toLocaleString('en-US')} downloads, ${l.installs.toLocaleString('en-US')} installs (ClawHub, ${s.registry.checked}). Install: \`clawhub install @${l.owner}/${s.slug}\`. Needs: ${l.requires.join('; ')}.`);
      }
      lines.push(`- **URL**: ${BASE_URL}/skills/${s.categorySlug}/${s.slug}/`);
      lines.push('');
    }
  }

  lines.push('## Articles & Guides');
  lines.push('');
  for (const a of articles) {
    lines.push(`- [${a.title}](${BASE_URL}/articles/${a.slug}): ${a.metaDescription}`);
  }
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## Tutorials');
  lines.push('');
  for (const t of tutorials) {
    lines.push(`- [${t.title}](${BASE_URL}/tutorials/${t.slug}): ${t.metaDescription} (${t.difficulty})`);
  }
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## Glossary');
  lines.push('');
  for (const g of glossaryEntries) {
    lines.push(`- **${g.term}**: ${g.shortDefinition} → ${BASE_URL}/glossary/${g.slug}`);
  }
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## Contact & Links');
  lines.push(`- Website: ${BASE_URL}`);
  lines.push('- GitHub: https://github.com/openclaw');
  lines.push('- Twitter/X: https://twitter.com/openclaw');
  lines.push('- Discord: https://discord.gg/openclaw');
  lines.push('');
  return lines.join('\n');
}

async function main() {
  const data = await loadData();
  const content = generate(data);
  const pubPath = path.join(ROOT, 'public', 'llms-full.txt');
  fs.writeFileSync(pubPath, content);
  const distPath = path.join(ROOT, 'dist', 'llms-full.txt');
  if (fs.existsSync(path.join(ROOT, 'dist'))) {
    fs.writeFileSync(distPath, content);
  }
  console.log(`✅ llms-full.txt regenerated: ${data.skills.length} skills, ${data.articles.length} articles, ${data.tutorials.length} tutorials, ${data.glossaryEntries.length} glossary terms`);
}

main().catch((e) => { console.error(e); process.exit(1); });

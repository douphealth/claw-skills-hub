// Refresh src/data/openclawReleases.json from GitHub (openclaw/openclaw releases).
// Run by hand: node scripts/fetch-openclaw-releases.mjs   (set GITHUB_TOKEN to avoid the 60/hour limit)
// CI builds also run it through scripts/refresh-releases-ci.mjs (daily scheduled deploy), which
// falls back to the committed snapshot if GitHub fails; the /versions/ page also checks GitHub
// live in the browser for anything newer than this snapshot.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'openclawReleases.json');
const PAGES = 4; // 400 releases covers several months of near-daily releases
const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'openclaw-skillshub-release-snapshot' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

const num = (body, label) => {
  const m = body.match(new RegExp(`([\\d,]+)\\s+${label}`));
  return m ? Number(m[1].replace(/,/g, '')) : null;
};

const all = [];
for (let page = 1; page <= PAGES; page++) {
  const res = await fetch(`https://api.github.com/repos/openclaw/openclaw/releases?per_page=100&page=${page}`, { headers });
  if (!res.ok) throw new Error(`GitHub ${res.status}: ${await res.text()}`);
  const batch = await res.json();
  all.push(...batch);
  if (batch.length < 100) break;
}

const releases = all
  .filter((r) => !r.draft && /^v\d{4}\.\d+\.\d+/.test(r.tag_name))
  .map((r) => {
    const body = r.body || '';
    const version = r.tag_name.replace(/^v/, '');
    return {
      version,
      date: r.published_at.slice(0, 10),
      channel: r.prerelease ? 'beta' : 'stable',
      commits: num(body, 'commits'),
      pullRequests: num(body, 'pull requests'),
      contributors: num(body, 'contributors'),
      // GitHub page: https://github.com/openclaw/openclaw/releases/tag/v<version>
      hasDocsNotes: /docs\.openclaw\.ai\/releases\//.test(body),
    };
  })
  .sort((a, b) => (a.date === b.date ? b.version.localeCompare(a.version, 'en', { numeric: true }) : b.date.localeCompare(a.date)));

// Keep every stable release (for counts and history) but only the 10 newest betas.
let betas = 0;
const kept = releases.filter((r) => r.channel === 'stable' || betas++ < 10);

const tags = await fetch('https://registry.npmjs.org/-/package/openclaw/dist-tags').then((r) => (r.ok ? r.json() : null)).catch(() => null);
const repo = await fetch('https://api.github.com/repos/openclaw/openclaw', { headers }).then((r) => r.json());

fs.writeFileSync(OUT, `${JSON.stringify({
  fetched: new Date().toISOString().slice(0, 10),
  npmDistTags: tags,
  repo: { stars: repo.stargazers_count, forks: repo.forks_count, license: repo.license?.spdx_id, created: repo.created_at?.slice(0, 10) },
  totals: { releases: releases.length, stable: releases.filter((r) => r.channel === 'stable').length, firstRelease: releases.at(-1)?.date },
  releases: kept,
})}\n`);
// Tiny file for the homepage banner, so it doesn't pull in the whole history.
const latestStable = releases.find((r) => r.channel === 'stable');
const latestBeta = releases.find((r) => r.channel === 'beta');
const since = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
fs.writeFileSync(path.join(path.dirname(OUT), 'latestRelease.json'), `${JSON.stringify({
  fetched: new Date().toISOString().slice(0, 10),
  stable: { version: latestStable.version, date: latestStable.date },
  beta: latestBeta ? { version: latestBeta.version, date: latestBeta.date } : null,
  stableLast30: releases.filter((r) => r.channel === 'stable' && r.date > since).length,
}, null, 1)}\n`);
console.log(`Wrote ${kept.length} of ${releases.length} releases (${releases.filter((r) => r.channel === 'stable').length} stable) to ${path.relative(process.cwd(), OUT)}`);

// In CI builds (GitHub Actions, Cloudflare Pages), refresh the OpenClaw release snapshot
// so /versions/ and the homepage banner show the newest release on every deploy, including
// the daily scheduled deploy in .github/workflows/deploy.yml.
// Never fails the build: if GitHub can't be reached or returns something unusable, the
// committed snapshot in src/data/ is restored and the build carries on with it.
// Local builds skip this (no network, no noisy diffs) unless REFRESH_RELEASES=1.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const DATA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data');
const FILES = ['openclawReleases.json', 'latestRelease.json'].map((f) => path.join(DATA, f));

if (!process.env.CI && process.env.REFRESH_RELEASES !== '1') {
  console.log('Release snapshot: local build, using the committed snapshot.');
  process.exit(0);
}

const before = FILES.map((f) => fs.readFileSync(f, 'utf8'));
const restore = (why) => {
  FILES.forEach((f, i) => fs.writeFileSync(f, before[i]));
  console.warn(`Release snapshot: kept the committed snapshot (${why}).`);
};

try {
  const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('timed out after 60 s')), 60_000).unref());
  await Promise.race([import('./fetch-openclaw-releases.mjs'), timeout]);
  const all = JSON.parse(fs.readFileSync(FILES[0], 'utf8'));
  const latest = JSON.parse(fs.readFileSync(FILES[1], 'utf8'));
  const old = JSON.parse(before[0]);
  const ok = Array.isArray(all.releases) && all.releases.length >= old.releases.length / 2
    && /^\d{4}\.\d+\.\d+/.test(latest.stable?.version ?? '');
  if (!ok) restore('the new data failed validation');
  else console.log(`Release snapshot: refreshed, latest stable ${latest.stable.version}.`);
} catch (err) {
  restore(err.message);
}

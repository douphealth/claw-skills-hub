interface SnapshotRelease {
  version: string;
  date: string;
  channel: string;
}

export const releaseUrl = (version: string) => `https://github.com/openclaw/openclaw/releases/tag/v${version}`;

/** Headline numbers for /versions/. Mirrors the same maths in scripts/prerender.mjs. */
export function releaseStats(snapshot: { fetched: string; releases: SnapshotRelease[] }) {
  const stable = snapshot.releases.filter((r) => r.channel === "stable");
  const beta = snapshot.releases.filter((r) => r.channel === "beta");
  const cutoff = new Date(`${snapshot.fetched}T00:00:00Z`);
  cutoff.setUTCDate(cutoff.getUTCDate() - 30);
  const since = cutoff.toISOString().slice(0, 10);
  return {
    latestStable: stable[0],
    latestBeta: beta[0] ?? stable[0],
    stableLast30: stable.filter((r) => r.date > since).length,
  };
}

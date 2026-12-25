import { useEffect, useMemo, useState, Fragment } from "react";
import { Link } from "react-router-dom";
import { Copy, Check, ExternalLink, GitBranch, History, RefreshCw, Terminal, BookOpen } from "lucide-react";
import {
  Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import snapshot from "@/data/openclawReleases.json";
import guide from "@/data/versionsGuide.json";
import { breadcrumbJsonLd, faqJsonLd, webPageJsonLd } from "@/utils/jsonLd";
import { releaseStats, releaseUrl } from "@/lib/releaseStats";
import SemanticRelated from "@/components/SemanticRelated";

type Release = (typeof snapshot.releases)[number];

const Rich = ({ text }: { text: string }) => (
  <>
    {text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, i) =>
      part.startsWith("`") ? (
        <code key={i} className="font-mono text-[0.9em] text-primary bg-primary/10 rounded px-1 py-0.5">{part.slice(1, -1)}</code>
      ) : part.startsWith("**") ? (
        <strong key={i} className="text-foreground">{part.slice(2, -2)}</strong>
      ) : (
        <Fragment key={i}>{part}</Fragment>
      ),
    )}
  </>
);

const fmtDate = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

interface LiveRelease { version: string; date: string; channel: "stable" | "beta" }
const LIVE_KEY = "openclaw-releases-live";

/** Ask GitHub for the newest releases so the page is never staler than one visit. */
function useLiveReleases(): LiveRelease[] | null {
  const [live, setLive] = useState<LiveRelease[] | null>(() => {
    try {
      const cached = sessionStorage.getItem(LIVE_KEY);
      return cached ? (JSON.parse(cached) as LiveRelease[]) : null;
    } catch {
      return null;
    }
  });
  useEffect(() => {
    if (live) return;
    const ctrl = new AbortController();
    fetch("https://api.github.com/repos/openclaw/openclaw/releases?per_page=15", { signal: ctrl.signal, headers: { Accept: "application/vnd.github+json" } })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((rows: { tag_name: string; published_at: string; prerelease: boolean; draft: boolean }[]) => {
        const parsed = rows
          .filter((r) => !r.draft && /^v\d{4}\.\d+\.\d+/.test(r.tag_name))
          .map((r) => ({ version: r.tag_name.slice(1), date: r.published_at.slice(0, 10), channel: r.prerelease ? "beta" as const : "stable" as const }));
        try { sessionStorage.setItem(LIVE_KEY, JSON.stringify(parsed)); } catch { /* private mode */ }
        setLive(parsed);
      })
      .catch(() => { /* offline or rate-limited: the snapshot still stands */ });
    return () => ctrl.abort();
  }, [live]);
  return live;
}

const Versions = () => {
  const [copied, setCopied] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const live = useLiveReleases();
  const stats = useMemo(() => releaseStats(snapshot), []);

  const latestStable = live?.find((r) => r.channel === "stable") ?? stats.latestStable;
  const latestBeta = live?.find((r) => r.channel === "beta") ?? stats.latestBeta;
  const known = useMemo(() => new Set(snapshot.releases.map((r) => r.version)), []);
  const newestKnown = snapshot.releases[0]?.date ?? snapshot.fetched;
  const newerThanSnapshot = live ? live.filter((r) => !known.has(r.version) && r.date >= newestKnown) : [];

  const stable = snapshot.releases.filter((r) => r.channel === "stable");
  const rows: Release[] = showAll ? stable : stable.slice(0, 20);

  const copy = (cmd: string) => {
    navigator.clipboard?.writeText(cmd);
    setCopied(cmd);
    setTimeout(() => setCopied(null), 2000);
  };

  const commands = guide.commands.map((c) => ({ ...c, cmd: c.cmd.replace("{stable}", latestStable.version) }));

  const jsonLd = [
    breadcrumbJsonLd([{ name: "Home", url: "/" }, { name: "OpenClaw versions", url: "/versions/" }]),
    webPageJsonLd(guide.title, guide.description, "/versions/"),
    ...(faqJsonLd(guide.faqs) ? [faqJsonLd(guide.faqs)!] : []),
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEOHead title={guide.title} description={guide.description} canonical="https://openclaw-skillshub.com/versions/" jsonLd={jsonLd} />
      <Navbar />
      <main id="main-content">

      <section className="pt-28 pb-10">
        <div className="container mx-auto px-4 sm:px-6 max-w-5xl">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem><BreadcrumbLink asChild><Link to="/">Home</Link></BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbPage>OpenClaw versions</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <h1 className="mt-8 text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-6 leading-tight">{guide.h1}</h1>

          <div className="grid sm:grid-cols-3 gap-3" aria-live="polite">
            <div className="glass rounded-2xl p-5 border-l-4 border-primary">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-1">Latest stable</p>
              <a href={releaseUrl(latestStable.version)} target="_blank" rel="noopener noreferrer" className="text-2xl font-bold text-foreground font-mono hover:text-primary">{latestStable.version}</a>
              <p className="text-xs text-muted-foreground mt-1">Released {fmtDate(latestStable.date)}</p>
            </div>
            <div className="glass rounded-2xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Latest beta</p>
              <a href={releaseUrl(latestBeta.version)} target="_blank" rel="noopener noreferrer" className="text-lg font-bold text-foreground font-mono hover:text-primary break-all">{latestBeta.version}</a>
              <p className="text-xs text-muted-foreground mt-1">Released {fmtDate(latestBeta.date)}</p>
            </div>
            <div className="glass rounded-2xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Release pace</p>
              <p className="text-2xl font-bold text-foreground">{stats.stableLast30}</p>
              <p className="text-xs text-muted-foreground mt-1">stable releases in the 30 days to {fmtDate(snapshot.fetched)}</p>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted-foreground flex items-center gap-1.5">
            <RefreshCw className="w-3 h-3" />
            {live
              ? newerThanSnapshot.length
                ? `Checked GitHub just now: ${newerThanSnapshot.length} release(s) newer than our table below.`
                : "Checked GitHub just now: up to date."
              : `From GitHub releases, ${fmtDate(snapshot.fetched)}.`}{" "}
            {snapshot.totals.releases} releases ({snapshot.totals.stable} stable) since {fmtDate(snapshot.totals.firstRelease)}.
          </p>
        </div>
      </section>

      <section className="pb-12" aria-labelledby="numbers">
        <div className="container mx-auto px-4 sm:px-6 max-w-5xl">
          <h2 id="numbers" className="text-2xl font-bold text-foreground mb-3 flex items-center gap-2"><GitBranch className="w-5 h-5 text-primary" /> How OpenClaw version numbers work</h2>
          <p className="text-muted-foreground leading-relaxed mb-6"><Rich text={guide.versioning} /></p>
          <div className="overflow-x-auto glass rounded-xl">
            <table className="w-full text-sm">
              <caption className="text-left text-xs text-muted-foreground p-3">{guide.channels.caption}</caption>
              <thead><tr className="border-b border-border">{guide.channels.headers.map((h) => <th key={h} scope="col" className="text-left p-3 font-semibold text-foreground">{h}</th>)}</tr></thead>
              <tbody>
                {guide.channels.rows.map((r) => (
                  <tr key={r[0]} className="border-b border-border/50 last:border-0 align-top">
                    <th scope="row" className="text-left p-3 font-mono text-primary">{r[0]}</th>
                    <td className="p-3 text-muted-foreground">{r[1]}</td>
                    <td className="p-3"><code className="font-mono text-xs text-foreground">{r[2]}</code></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="pb-12" aria-labelledby="commands">
        <div className="container mx-auto px-4 sm:px-6 max-w-5xl">
          <h2 id="commands" className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2"><Terminal className="w-5 h-5 text-primary" /> Check, update or pin your version</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {commands.map((c) => (
              <div key={c.task}>
                <p className="text-xs font-semibold text-muted-foreground mb-1.5">{c.task}</p>
                <div className="flex items-center gap-2 rounded-lg bg-background/70 border border-border p-3">
                  <code className="font-mono text-xs sm:text-sm text-foreground flex-1 overflow-x-auto whitespace-nowrap">{c.cmd}</code>
                  <button onClick={() => copy(c.cmd)} aria-label={`Copy command: ${c.cmd}`} className="-my-3 -mr-3 p-3.5 text-muted-foreground hover:text-foreground shrink-0">
                    {copied === c.cmd ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
          <p className="text-sm text-muted-foreground mt-4">
            <code className="font-mono text-primary">openclaw update</code> prepares the new version beside the running one and rolls back automatically if the new Gateway can't start. New install? Start with the <Link to="/articles/openclaw-setup-guide-2026/" className="text-primary hover:underline">setup guide</Link>.
          </p>
        </div>
      </section>

      <section className="pb-12" aria-labelledby="history">
        <div className="container mx-auto px-4 sm:px-6 max-w-5xl">
          <h2 id="history" className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2"><History className="w-5 h-5 text-primary" /> Stable release history</h2>
          <div className="overflow-x-auto glass rounded-xl">
            <table className="w-full text-sm">
              <caption className="text-left text-xs text-muted-foreground p-3">Stable OpenClaw releases, newest first. Counts are from each release's notes on GitHub; older notes did not list them.</caption>
              <thead>
                <tr className="border-b border-border">
                  {["Version", "Released", "Commits", "Pull requests", "Contributors", "Notes"].map((h) => <th key={h} scope="col" className="text-left p-3 font-semibold text-foreground whitespace-nowrap">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.version} className="border-b border-border/50 last:border-0">
                    <th scope="row" className="text-left p-3 font-mono text-foreground whitespace-nowrap">{r.version}</th>
                    <td className="p-3 text-muted-foreground whitespace-nowrap">{fmtDate(r.date)}</td>
                    <td className="p-3 text-muted-foreground">{r.commits?.toLocaleString("en-US") ?? "—"}</td>
                    <td className="p-3 text-muted-foreground">{r.pullRequests?.toLocaleString("en-US") ?? "—"}</td>
                    <td className="p-3 text-muted-foreground">{r.contributors ?? "—"}</td>
                    <td className="p-3 whitespace-nowrap">
                      <a href={r.hasDocsNotes ? `https://docs.openclaw.ai/releases/${r.version}` : releaseUrl(r.version)} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-1">
                        {r.hasDocsNotes ? "Release notes" : "GitHub"} <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!showAll && stable.length > rows.length && (
            <button onClick={() => setShowAll(true)} className="mt-4 text-sm text-primary hover:underline">
              Show all {stable.length} stable releases
            </button>
          )}
        </div>
      </section>

      <section className="pb-14" aria-labelledby="faq">
        <div className="container mx-auto px-4 sm:px-6 max-w-5xl">
          <h2 id="faq" className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2"><BookOpen className="w-5 h-5 text-primary" /> Questions</h2>
          <div className="space-y-3">
            {guide.faqs.map((f) => (
              <div key={f.question} className="glass rounded-xl p-4 sm:p-5">
                <h3 className="text-sm sm:text-base font-semibold text-foreground mb-2">{f.question}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.answer}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 text-xs text-muted-foreground">
            <p className="font-semibold mb-1">Sources</p>
            <ul className="space-y-1">
              {guide.sources.map((s) => (
                <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="hover:text-primary inline-flex items-center gap-1">{s.label} <ExternalLink className="w-3 h-3" /></a></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <SemanticRelated />
      </main>
      <Footer />
    </div>
  );
};

export default Versions;

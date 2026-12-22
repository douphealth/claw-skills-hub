import { useEffect, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import CopyButton from "@/components/CopyButton";
import SkillSearch from "@/components/SkillSearch";
import { VerdictPill } from "@/components/SkillVerdict";
import page from "@/data/comparePage.json";
import { installCommand } from "@/lib/clawhub";
import { checkPath, parseSkillRef, refText, type PublisherCheck, type SkillRef } from "@/lib/skillCheck";
import { lookUpSkill } from "@/lib/skillCheckClient";
import { longDate } from "@/lib/longDate";
import { breadcrumbJsonLd, webAppJsonLd } from "@/utils/jsonLd";

const JSON_LD = [
  webAppJsonLd(page.h1, page.description, "/skills/compare/"),
  breadcrumbJsonLd([{ name: "Home", url: "/" }, { name: "Skills", url: "/skills/" }, { name: "Compare", url: "/skills/compare/" }]),
];
const comparePath = (a: string | null, b: string | null) =>
  `/skills/compare/?${[a && `a=${a}`, b && `b=${b}`].filter(Boolean).join("&")}`;

type Side = { name: string; state: "loading" | "failed" | "missing" } | { name: string; state: "ready"; slug: string; total: number; p: PublisherCheck };

/** The publisher named in the reference, or the most downloaded one. */
function useSide(name: string | null): Side | null {
  const [side, setSide] = useState<Side | null>(null);
  useEffect(() => {
    const ref = name && parseSkillRef(name);
    if (!ref) return;
    let current = true;
    const set = (s: Side) => { if (current) setSide(s); };
    lookUpSkill(ref).then(({ result }) => {
      const p = result?.publishers[0];
      if (!result || !p || (ref.owner && p.owner.toLowerCase() !== ref.owner.toLowerCase())) set({ name, state: "missing" });
      else set({ name, state: "ready", slug: result.slug, total: result.total, p });
    }, () => set({ name, state: "failed" }));
    return () => { current = false; };
  }, [name]);
  if (!name) return null;
  return side?.name === name ? side : { name, state: "loading" };
}

const num = (n: number) => n.toLocaleString("en-US");
const ROWS: [string, (s: Extract<Side, { state: "ready" }>) => ReactNode][] = [
  ["Result", ({ p }) => <VerdictPill level={p.level} />],
  ["Why", ({ p }) => (p.reasons.length ? p.reasons.join(". ") : "Nothing flagged")],
  ["What it does", ({ p }) => p.summary || "No summary"],
  ["Installs", ({ p }) => num(p.installs)],
  ["Downloads", ({ p }) => num(p.downloads)],
  ["Stars", ({ p }) => num(p.stars)],
  ["Latest version", ({ p }) => (p.version ? `${p.version}${p.updated ? `, ${longDate(p.updated)}` : ""}` : "Not shown")],
  ["Publishers using the name", ({ total }) => num(total)],
  ["Install", ({ p, slug }) => (p.level === 2 ? "Not recommended" : (
    <span className="flex items-start gap-1">
      <code className="min-w-0 flex-1 break-words font-mono text-xs leading-relaxed">{installCommand(p.owner, slug)}</code>
      <CopyButton text={installCommand(p.owner, slug)} label={`Copy the install command for @${p.owner}/${slug}`} />
    </span>
  ))],
];

const Cell = ({ side, render }: { side: Side; render: (typeof ROWS)[number][1] }) =>
  side.state === "ready" ? <>{render(side)}</> : side.state === "loading" ? <span className="block h-4 w-24 animate-pulse rounded bg-secondary"><span className="sr-only">Loading</span></span> : <>–</>;

const SkillCompare = () => {
  const [params] = useSearchParams();
  // The built HTML has no query string, so the first browser render must not read it either.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const read = (key: string) => {
    const ref = mounted ? parseSkillRef(params.get(key) ?? "") : null;
    return ref && refText(ref);
  };
  const a = read("a"), b = read("b");
  const left = useSide(a), right = useSide(b);
  const both = left && right ? [left, right] : null;

  return (
    <div className="min-h-screen bg-background">
      <SEOHead title={page.title} description={page.description} canonical="https://openclaw-skillshub.com/skills/compare/" jsonLd={JSON_LD} />
      <Navbar />
      <main id="main-content" className="container mx-auto max-w-4xl px-4 pb-24 pt-28 sm:px-6 sm:pt-32">
        <h1 className="text-balance text-4xl font-bold leading-[1.08] tracking-tight text-foreground sm:text-5xl">{page.h1}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">{page.intro}</p>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <SkillSearch id="compare-a" label="First skill" value={a ?? ""} suggest action="/skills/compare/" param="a" button="Set" to={(ref: SkillRef) => comparePath(refText(ref), b)} />
          <SkillSearch id="compare-b" label="Second skill" value={b ?? ""} suggest action="/skills/compare/" param="b" button="Set" to={(ref: SkillRef) => comparePath(a, refText(ref))} />
        </div>
        <p className="mt-4 flex flex-wrap items-center gap-x-5 text-sm text-muted-foreground">
          Try:
          {page.examples.map(([x, y]) => <Link key={x + y} to={comparePath(x, y)} className="py-1 font-mono text-[13px] text-primary hover:underline">{x} vs {y}</Link>)}
        </p>

        <section aria-label="Comparison" aria-live="polite" className="mt-10 empty:hidden">
          {!both && (left || right) && <p className="text-muted-foreground">Now choose the {left ? "second" : "first"} skill.</p>}
          {both?.map((s) => (s.state === "missing" || s.state === "failed") && (
            <p key={s.name} className="mb-3 text-amber-300">{s.state === "missing" ? `ClawHub has no public skill ${s.name}.` : `ClawHub did not answer for ${s.name}. Reload to try again.`}</p>
          ))}
          {both && (
            <table className="w-full table-fixed border-collapse text-left text-sm">
              <caption className="sr-only">{a} and {b} side by side</caption>
              <thead>
                <tr className="border-b border-border align-bottom">
                  <td className="hidden w-44 sm:table-cell" />
                  {both.map((s) => (
                    <th key={s.name} scope="col" className="break-words py-3 pr-4 font-mono text-sm font-semibold sm:text-base">
                      <Link to={checkPath(parseSkillRef(s.name)!)} className="text-primary hover:underline">{s.state === "ready" ? `@${s.p.owner}/${s.slug}` : s.name}</Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map(([label, render]) => (
                  <tr key={label} className="border-b border-border align-top">
                    <th scope="row" className="hidden py-3.5 pr-4 font-medium text-muted-foreground sm:table-cell">{label}</th>
                    {both.map((s) => (
                      <td key={s.name} className="break-words py-3.5 pr-4 leading-relaxed text-foreground">
                        <span className="mb-1 block text-xs text-muted-foreground sm:hidden" aria-hidden="true">{label}</span>
                        <Cell side={s} render={render} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="mt-14" aria-labelledby="how">
          <h2 id="how" className="text-2xl font-bold tracking-tight text-foreground">How to choose between two skills</h2>
          <ol className="mt-5 list-decimal space-y-3 pl-5 leading-relaxed text-secondary-foreground marker:text-muted-foreground">
            {page.steps.map((s) => <li key={s} className="pl-1.5">{s}</li>)}
          </ol>
          <p className="mt-6 text-secondary-foreground">
            Only need one? <Link to="/check/" className="text-primary underline">Check a single skill</Link>, or <Link to="/skills/" className="text-primary underline">browse the skills we have documented</Link>.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default SkillCompare;

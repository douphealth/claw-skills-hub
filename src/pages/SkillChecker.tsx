import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import SkillSearch, { SkillHits } from "@/components/SkillSearch";
import SkillVerdict from "@/components/SkillVerdict";
import page from "@/data/checkPage.json";
import { checkPath, parseSkillRef, refText, type CheckAnswer } from "@/lib/skillCheck";
import { lookUpSkill } from "@/lib/skillCheckClient";
import { breadcrumbJsonLd, faqJsonLd, webAppJsonLd } from "@/utils/jsonLd";

const CANONICAL = "https://openclaw-skillshub.com/check/";
const JSON_LD = [
  webAppJsonLd(page.h1, page.description, "/check/"),
  breadcrumbJsonLd([{ name: "Home", url: "/" }, { name: "Skill checker", url: "/check/" }]),
  faqJsonLd(page.faqs)!,
];

const Pending = () => (
  <div aria-hidden="true" className="animate-pulse space-y-3">
    <div className="h-8 w-3/4 rounded bg-secondary" />
    <div className="h-4 w-1/2 rounded bg-secondary" />
    <div className="!mt-6 h-72 rounded-xl bg-card" />
    <div className="h-[4.5rem] rounded-xl bg-card" />
  </div>
);

const SkillChecker = () => {
  const [params] = useSearchParams();
  // The built HTML has no query string, so the first browser render must not read it either.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const asked = mounted ? params.get("skill") ?? "" : "";
  const ref = asked ? parseSkillRef(asked) : null;
  const name = ref && refText(ref);

  const [answer, setAnswer] = useState<{ name: string; data: CheckAnswer | null } | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const target = name && parseSkillRef(name);
    if (!target) return;
    let current = true;
    lookUpSkill(target).then(
      (data) => {
        if (!current) return;
        setAnswer({ name, data });
        window.gtag?.("event", "skill_check", { found: Boolean(data.result), level: data.result?.publishers[0].level });
      },
      () => { if (current) setAnswer({ name, data: null }); },
    );
    return () => { current = false; };
  }, [name, attempt]);
  const shown = answer?.name === name ? answer : null;

  return (
    <div className="min-h-screen bg-background">
      <SEOHead title={page.title} description={page.description} canonical={CANONICAL} jsonLd={JSON_LD} />
      <Navbar />
      <main id="main-content" className="container mx-auto max-w-3xl px-4 pb-24 pt-28 sm:px-6 sm:pt-32">
        <h1 className="text-balance text-4xl font-bold leading-[1.08] tracking-tight text-foreground sm:text-5xl">{page.h1}</h1>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{page.intro}</p>
        <div className="mt-8"><SkillSearch id="check-skill" label="Skill name, @owner/name or ClawHub link" value={name ?? asked} suggest /></div>
        <p className="mt-3 flex flex-wrap items-center gap-x-4 text-sm text-muted-foreground">
          Try:
          {page.examples.map((slug) => <Link key={slug} to={checkPath({ owner: null, slug })} className="py-1 font-mono text-[13px] text-primary hover:underline">{slug}</Link>)}
        </p>

        <section aria-label="Result" aria-live="polite" aria-busy={Boolean(name) && !shown} className="mt-10 empty:hidden">
          {asked && !ref && <p className="text-amber-300">"{asked.slice(0, 80)}" is not a skill name. Try a name such as weather, or @owner/name.</p>}
          {name && !shown && <><p className="sr-only">Checking {name} on ClawHub</p><Pending /></>}
          {shown && !shown.data && (
            <div className="rounded-xl border border-border bg-card p-5">
              <p className="font-semibold text-foreground">ClawHub is not answering right now.</p>
              <p className="mt-1 text-sm text-muted-foreground">Your skill was not checked. Try again in a minute, or run <code className="font-mono">openclaw skills verify {ref?.owner ? name : `@owner/${ref?.slug}`}</code>.</p>
              <button type="button" onClick={() => { setAnswer(null); setAttempt((n) => n + 1); }} className="mt-3 py-1 text-sm font-semibold text-primary hover:underline">Try again</button>
            </div>
          )}
          {shown?.data && !shown.data.result && (
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-foreground">No public skill called <span className="font-mono text-[0.92em]">{name}</span></h2>
              <p className="mt-2 text-sm text-muted-foreground">ClawHub has no listing with this exact name. {shown.data.similar.length ? "These are close:" : "Check the spelling, or be careful if someone told you to install it."}</p>
              {shown.data.similar.length > 0 && <SkillHits hits={shown.data.similar} label="Similar skills" className="mt-4" />}
            </div>
          )}
          {shown?.data?.result && (
            <>
              <SkillVerdict key={name} check={shown.data.result} />
              <Link to={`/skills/compare/?a=${name}`} className="mt-4 inline-flex items-center gap-1.5 py-1 text-sm font-medium text-primary hover:underline">Compare it with another skill <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            </>
          )}
        </section>

        <section className="mt-16" aria-labelledby="rules">
          <h2 id="rules" className="text-2xl font-bold tracking-tight text-foreground">What the result means</h2>
          <dl className="mt-5 divide-y divide-border border-y border-border">
            {page.rules.map((r) => (
              <div key={r.label} className="gap-6 py-4 sm:grid sm:grid-cols-[9rem_1fr]">
                <dt className="font-semibold text-foreground">{r.label}</dt>
                <dd className="mt-1 text-secondary-foreground sm:mt-0">{r.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <aside className="mt-12 rounded-xl border border-primary/30 bg-primary/5 p-5 sm:p-6">
          <h2 className="text-xl font-bold text-foreground">Already installed a dozen skills?</h2>
          <p className="mt-2 leading-relaxed text-secondary-foreground">The Skill Safety Kit runs these checks on everything you have installed with one command, and works in scripts and CI. $7.99 once, with a 14-day refund.</p>
          <Link to="/pro-bundle/" className="mt-3 inline-flex items-center gap-1.5 py-1 font-semibold text-primary hover:underline">See the Skill Safety Kit <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </aside>

        <section className="mt-16" aria-labelledby="questions">
          <h2 id="questions" className="text-2xl font-bold tracking-tight text-foreground">Questions</h2>
          <div className="mt-5 divide-y divide-border border-y border-border">
            {page.faqs.map((f) => (
              <div key={f.question} className="py-5">
                <h3 className="font-semibold text-foreground">{f.question}</h3>
                <p className="mt-2 leading-relaxed text-secondary-foreground">{f.answer}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default SkillChecker;

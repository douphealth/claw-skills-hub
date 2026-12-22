import { lazy } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Code2, Download, FileText, Layers, ShieldCheck, Terminal, Wrench } from "lucide-react";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import CategoriesSection from "@/components/CategoriesSection";
import TutorialsSection from "@/components/TutorialsSection";
import AgentAccessSection from "@/components/AgentAccessSection";
import NewsletterSection from "@/components/NewsletterSection";
import Footer from "@/components/Footer";
import LazySection from "@/components/LazySection";
import SectionHeading from "@/components/SectionHeading";
import SEOHead from "@/components/SEOHead";
import { faqJsonLd, collectionPageJsonLd } from "@/utils/jsonLd";
import checkedSkills from "@/data/generated/checkedSkills.json";
import { skillPath } from "@/lib/routeUrls";
import { longDate } from "@/lib/longDate";
import homepage from "@/data/homepage.json";
import latestRelease from "@/data/latestRelease.json";
import stats from "@/data/proBundleStats.json";

// The article list pulls in every article summary and image, so it loads only as the reader scrolls near it.
const ArticlesSection = lazy(() => import("@/components/ArticlesSection"));

/** The pages readers and search engines use most (GSC + Bing, 16 months to Nov 2026). */
const startHere = [
  { to: "/install/", icon: Download, title: "ClawHub install guide", text: "Install the CLI, install a skill by owner, and fix \"command not found\"." },
  { to: "/glossary/what-is-skill-md/", icon: FileText, title: "What is SKILL.md?", text: "The file every OpenClaw skill is built around, field by field." },
  { to: "/articles/openclaw-skills-vs-plugins-vs-mcp/", icon: Layers, title: "Skills vs plugins vs MCP", text: "Which extension type to use for which job." },
  { to: "/articles/how-to-audit-skill-md/", icon: ShieldCheck, title: "How to audit a SKILL.md", text: "What to read before you let a skill run on your machine." },
  { to: "/articles/how-to-install-openclaw-skills/", icon: Terminal, title: "Install OpenClaw skills", text: "Search, verify, install, update and remove, with the exact commands." },
  { to: "/articles/how-to-create-openclaw-skills/", icon: Wrench, title: "Build a custom skill", text: "Write, test and structure your own SKILL.md." },
];

const fmt = (n: number) => n.toLocaleString("en-US");

const evidence = [
  { value: stats.skills, label: "most-downloaded ClawHub skills checked" },
  { value: stats.sharedSlugSkills, label: "share their name with another publisher" },
  { value: stats.scannerDoNotInstall, label: "flagged critical by a ClawHub scanner" },
  { value: stats.okToEvaluate, label: "passed every check" },
];

const Index = () => {
  const faq = faqJsonLd(homepage.faqs);
  const collection = collectionPageJsonLd(
    "OpenClaw Skills Hub",
    "Independent install guides and safety checks for OpenClaw skills published on ClawHub.",
    "/",
    checkedSkills.length
  );
  // WebSite + Organization come from index.html's base JSON-LD on every page.
  const jsonLd = [collection, ...(faq ? [faq] : [])];

  return (
    <div className="min-h-screen bg-background">
      <SEOHead title={homepage.title} description={homepage.description} canonical="https://openclaw-skillshub.com/" jsonLd={jsonLd} />
      <Navbar />
      <main id="main-content">
        <HeroSection />

        {/* What the registry snapshot shows, and the current release */}
        <section className="border-y border-border bg-card/40" aria-label="ClawHub in numbers">
          <div className="container mx-auto px-4 py-10 sm:px-6 sm:py-12">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4 lg:gap-x-10">
              {evidence.map((s) => (
                <div key={s.label} className="flex flex-col-reverse justify-end">
                  <dt className="mt-1.5 text-sm leading-snug text-muted-foreground">{s.label}</dt>
                  <dd className="text-3xl font-bold tabular-nums tracking-tight text-foreground sm:text-4xl">{fmt(s.value)}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 flex flex-col gap-3 text-sm text-muted-foreground lg:flex-row lg:items-center lg:justify-between lg:gap-10">
              <p className="max-w-xl">
                Source: ClawHub's public registry and scanner results for its {fmt(stats.skills)} most-downloaded skills, {stats.snapshot}.{" "}
                <Link to="/pro-bundle/" className="text-primary">How these were counted</Link>
              </p>
              <Link to="/versions/" className="group inline-flex flex-wrap items-center gap-x-2 gap-y-1 py-1">
                <span>Latest OpenClaw: <code className="font-mono text-foreground">{latestRelease.stable.version}</code>, {longDate(latestRelease.stable.date)}</span>
                <span className="inline-flex items-center gap-1 font-medium text-primary group-hover:underline">Version history <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></span>
              </Link>
            </div>
          </div>
        </section>

        {/* The site's most-used guides */}
        <section className="py-16 sm:py-24" aria-labelledby="start-here">
          <div className="container mx-auto px-4 sm:px-6">
            <SectionHeading id="start-here" title="Start here">
              The guides people use most on this site: installing skills, understanding SKILL.md, and checking a skill before it runs.
            </SectionHeading>
            <div className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
              {startHere.map((g) => (
                <Link key={g.to} to={g.to} className="group bg-background p-6 transition-colors hover:bg-card sm:p-7">
                  <g.icon className="h-6 w-6 text-primary" aria-hidden="true" />
                  <h3 className="mt-5 text-lg font-semibold text-foreground transition-colors group-hover:text-primary">{g.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-muted-foreground">{g.text}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Skill pages built from ClawHub registry data (src/data/generated/checkedSkills.json) */}
        <section className="border-y border-border bg-card/40 py-16 sm:py-24" aria-labelledby="checked-skills">
          <div className="container mx-auto px-4 sm:px-6">
            <SectionHeading id="checked-skills" title="Skill pages checked against ClawHub">
              Each page lists every publisher of that skill name, its downloads, ClawHub's own review and the install command for each owner. Registry data from {longDate(checkedSkills[0].checked)}. We have not run these skills ourselves.
            </SectionHeading>
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-border text-sm text-muted-foreground">
                  <th scope="col" className="py-3 pr-4 font-medium">Skill</th>
                  <th scope="col" className="hidden py-3 pr-4 font-medium lg:table-cell">Category</th>
                  <th scope="col" className="hidden py-3 pr-4 font-medium sm:table-cell">Most-downloaded publisher</th>
                  <th scope="col" className="py-3 pr-4 text-right font-medium">Downloads</th>
                  <th scope="col" className="py-3 text-right font-medium">Publishers</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {checkedSkills.map(({ top, owners, ...skill }) => (
                  <tr key={skill.slug} className="transition-colors hover:bg-secondary/40">
                    <th scope="row" className="py-4 pr-4 font-semibold text-foreground">
                      <Link to={skillPath(skill.categorySlug, skill.slug)} className="hover:text-primary hover:underline">{skill.name}</Link>
                    </th>
                    <td className="hidden py-4 pr-4 text-sm text-muted-foreground lg:table-cell">{skill.category}</td>
                    <td className="hidden py-4 pr-4 font-mono text-sm text-muted-foreground sm:table-cell">@{top.owner}</td>
                    <td className="py-4 pr-4 text-right tabular-nums text-foreground">{fmt(top.downloads)}</td>
                    <td className={`py-4 text-right tabular-nums ${owners > 1 ? "font-semibold text-amber-400" : "text-muted-foreground"}`}>{owners}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <CategoriesSection />
        <TutorialsSection />
        <LazySection component={ArticlesSection} minHeight={720} />
        <AgentAccessSection />

        <section className="border-t border-border py-16 sm:py-24" aria-labelledby="faq">
          <div className="container mx-auto grid gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_1.8fr] lg:gap-16">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <h2 id="faq" className="text-balance text-3xl font-bold tracking-tight text-foreground md:text-4xl">Frequently asked questions</h2>
              <div className="mt-8 rounded-2xl border border-border bg-card p-6">
                <Code2 className="h-6 w-6 text-primary" aria-hidden="true" />
                <h3 className="mt-4 text-lg font-semibold text-foreground">Want the checks done for you?</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  The OpenClaw Skill Safety Kit runs them from the command line and includes a scanned catalogue of the {fmt(stats.skills)} most-downloaded skills. $7.99, one payment.
                </p>
                <Link
                  to="/pro-bundle/"
                  onClick={() => window.gtag?.("event", "pro_bundle_cta_click", { currency: "USD", value: 7.99, item_name: "OpenClaw Skill Safety Kit", placement: "homepage_faq" })}
                  className="mt-4 inline-flex items-center gap-1.5 py-1 text-sm font-medium text-primary hover:underline"
                >
                  See what is in the kit <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="divide-y divide-border border-y border-border">
              {homepage.faqs.map((f) => (
                <div key={f.question} className="py-6">
                  <h3 className="text-lg font-semibold text-foreground">{f.question}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{f.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <NewsletterSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;

import { m as motion } from "framer-motion";
import { Database, Terminal, ShieldAlert, Ban, AlertTriangle, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import NewsletterSection from "@/components/NewsletterSection";
import { breadcrumbJsonLd, faqJsonLd } from "@/utils/jsonLd";
import stats from "@/data/proBundleStats.json";

/**
 * How OpenClaw Skills Hub checks skills.
 *
 * Replaces the old "Trust Score Methodology" (retired December 2026): that score was
 * computed from directory labels and ratings that could not be traced to any source.
 * Every claim here must match src/data/skillRegistry.ts (rebuilt skill pages) and
 * src/data/proBundleStats.json (ClawHub catalogue snapshot). Copy is mirrored in
 * scripts/prerender.mjs (/methodology) — change both together.
 */

export const methodologyMeta = {
  title: "How We Check OpenClaw Skills: Sources and Limits",
  description:
    "Where every number on OpenClaw Skills Hub comes from: ClawHub's public registry, each skill's own SKILL.md and ClawHub's own security scans. What we don't do, and why the old Trust Score was retired.",
};

const steps = [
  {
    icon: Database,
    title: "Registry data comes from ClawHub, not from us",
    body:
      "Each skill page we keep indexed is rebuilt from ClawHub's public API: publisher, version, downloads, installs, stars, licence, first-listed date and ClawHub's own moderation verdict. The page shows the date the data was fetched. We don't add ratings, reviews or scores of our own.",
  },
  {
    icon: Terminal,
    title: "Install commands name the publisher",
    body: `Many ClawHub skills share a name with another publisher's skill: ${stats.sharedSlugSkills} of the ${stats.skills.toLocaleString("en-US")} most-downloaded skills did on ${stats.snapshot}. A bare name can install the wrong one, so we show the owner-qualified form, clawhub install @owner/slug, as documented in ClawHub's CLI docs.`,
  },
  {
    icon: ShieldAlert,
    title: "Security results are ClawHub's scans, reported as-is",
    body:
      "Where we show a scan result, it is ClawHub's own scanner or moderation output for that exact listing. We don't rerun, reinterpret or upgrade it. A flag is a reason to read the skill's code and requirements before installing, and a clean result isn't a guarantee.",
  },
  {
    icon: Ban,
    title: "What we don't do",
    body:
      "We haven't installed, run or audited these skills, and we don't certify any of them as safe. Descriptions of what a skill does come from reading its SKILL.md. Skill pages whose details we couldn't trace to ClawHub are kept out of search results until they're rebuilt the same way.",
  },
];

const faqs = [
  {
    question: "What happened to the Trust Score?",
    answer:
      "It was retired in December 2026. Half of its six dimensions were derived from a directory label rather than measured, and the labels, ratings and update dates it used could not be traced to ClawHub or any other source. A number built on untraceable inputs looked more precise than it was, so we stopped showing it.",
  },
  {
    question: "Does OpenClaw Skills Hub audit or test skills?",
    answer:
      "No. We report ClawHub's own registry data and scan results, and we read each skill's SKILL.md to describe what it does and what it needs. We don't run the skills or review their code line by line.",
  },
  {
    question: "How do I check a skill myself before installing it?",
    answer:
      "Install with the publisher named (openclaw skills install @owner/slug), read its ClawHub page for the scan results and requirements, and check what keys, binaries or network access its SKILL.md asks for. The install guide walks through it step by step.",
  },
];

const Methodology = () => {
  const breadcrumbs = breadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "How we check skills", url: "/methodology/" },
  ]);
  const faq = faqJsonLd(faqs);
  const jsonLd = [breadcrumbs, ...(faq ? [faq] : [])];

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={methodologyMeta.title}
        description={methodologyMeta.description}
        canonical="https://openclaw-skillshub.com/methodology/"
        jsonLd={jsonLd}
      />
      <Navbar />
      <main id="main-content">

      <section className="relative pt-28 pb-12 overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-20" />
        <div className="relative z-10 container mx-auto px-6 max-w-3xl">
          <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-4">
            How we check <span className="text-gradient">OpenClaw skills</span>
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed" data-speakable>
            OpenClaw Skills Hub is an independent guide, not affiliated with ClawHub or OpenClaw. Skill pages rebuilt from ClawHub show only ClawHub's public registry data and what the skill's own SKILL.md says. This page explains where each number comes from, what we don't check, and what older listings still carry.
          </p>
        </div>
      </section>

      <section className="pb-12">
        <div className="container mx-auto px-6 max-w-3xl space-y-4">
          {steps.map((s, i) => (
            <motion.div
              key={s.title}
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="glass rounded-xl p-6"
            >
              <div className="flex items-start gap-3">
                <s.icon className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-semibold text-foreground mb-2">{s.title}</h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">{s.body}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="pb-12">
        <div className="container mx-auto px-6 max-w-3xl">
          <div className="rounded-xl border border-yellow-500/20 bg-yellow-400/5 p-5">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="font-semibold text-foreground mb-2">The Trust Score has been retired</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Earlier versions of this site gave every skill a 0–100 Trust Score. Its inputs (directory labels, ratings and update dates) couldn't be traced to ClawHub or any other source, and three of its six dimensions were derived from a single label. We no longer show it anywhere on the site. Some older directory listings still show star ratings from the same untraceable data; treat them as legacy labels, not reviews, while they're being removed.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-12">
        <div className="container mx-auto px-6 max-w-3xl">
          <h2 className="text-2xl font-bold text-foreground mb-6">Frequently asked questions</h2>
          <div className="space-y-4">
            {faqs.map((f) => (
              <div key={f.question} className="glass rounded-xl p-6">
                <h3 className="font-semibold text-foreground mb-2">{f.question}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="container mx-auto px-6 max-w-3xl pb-16 flex flex-wrap gap-x-6 gap-y-3">
        <Link to="/install/" className="inline-flex items-center gap-2 text-primary hover:underline text-sm font-medium">
          How to install a skill safely <ArrowRight className="w-4 h-4" />
        </Link>
        <Link to="/skills/" className="inline-flex items-center gap-2 text-primary hover:underline text-sm font-medium">
          Browse the skill directory <ArrowRight className="w-4 h-4" />
        </Link>
        <Link to="/pro-bundle/" className="inline-flex items-center gap-2 text-primary hover:underline text-sm font-medium">
          Check any ClawHub skill with the Skill Safety Kit <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <NewsletterSection />
      </main>
      <Footer />
    </div>
  );
};

export default Methodology;

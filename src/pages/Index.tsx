import { lazy } from "react";
import { Link } from "react-router-dom";
import { m as motion } from "framer-motion";
import { ShieldCheck, ArrowRight, Zap, Code2, ListChecks, Search, Megaphone, GraduationCap, Terminal, FileText, Layers, Wrench, Download } from "lucide-react";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import CategoriesSection from "@/components/CategoriesSection";
import TutorialsSection from "@/components/TutorialsSection";
import NewsletterSection from "@/components/NewsletterSection";
import Footer from "@/components/Footer";
import LazySection from "@/components/LazySection";
import SEOHead from "@/components/SEOHead";
import { Badge } from "@/components/ui/badge";
import { websiteJsonLd, organizationJsonLd, faqJsonLd, collectionPageJsonLd } from "@/utils/jsonLd";
import { skills } from "@/data/skills";
import { intentHubs } from "@/data/intentHubs";
import { REGISTRY_CHECKED } from "@/data/skillRegistry";
import { skillPath } from "@/lib/routeUrls";
import homepage from "@/data/homepage.json";
import latestRelease from "@/data/latestRelease.json";

const homepageFaqs = homepage.faqs;

// The article list pulls in every article body, so it loads only as the reader scrolls near it.
const ArticlesSection = lazy(() => import("@/components/ArticlesSection"));

const useCaseIcons: Record<string, React.ElementType> = {
  "best-openclaw-skills-for-coding": Code2,
  "best-openclaw-skills-for-productivity": ListChecks,
  "best-openclaw-skills-for-beginners": GraduationCap,
  "safe-openclaw-skills": ShieldCheck,
  "best-openclaw-skills-for-research": Search,
  "best-openclaw-skills-for-marketing": Megaphone,
};

/** The pages readers and search engines use most (GSC + Bing, 16 months to Nov 2026). */
const startHere = [
  { to: "/install/", icon: Download, title: "ClawHub install guide", text: "Install the CLI, install a skill by owner, and fix \"command not found\"." },
  { to: "/glossary/what-is-skill-md/", icon: FileText, title: "What is SKILL.md?", text: "The file every OpenClaw skill is built around, field by field." },
  { to: "/articles/openclaw-skills-vs-plugins-vs-mcp/", icon: Layers, title: "Skills vs plugins vs MCP", text: "Which extension type to use for which job." },
  { to: "/articles/how-to-audit-skill-md/", icon: ShieldCheck, title: "How to audit a SKILL.md", text: "What to read before you let a skill run on your machine." },
  { to: "/tutorials/how-to-install-first-openclaw-skill/", icon: Terminal, title: "Install your first skill", text: "A step-by-step walkthrough from an empty project." },
  { to: "/tutorials/build-custom-openclaw-skill/", icon: Wrench, title: "Build a custom skill", text: "Write, test and structure your own SKILL.md." },
];

/** Skill pages rebuilt from public ClawHub registry data, most-downloaded listing first. */
const checkedSkills = skills
  .filter((s) => s.registry)
  .map((s) => ({ skill: s, top: s.registry!.listings[0], owners: s.registry!.listings.length }))
  .sort((a, b) => b.top.downloads - a.top.downloads);

const fmt = (n: number) => n.toLocaleString("en-US");

const Index = () => {
  const faq = faqJsonLd(homepageFaqs);
  const collection = collectionPageJsonLd(
    "OpenClaw Skills Hub",
    "Independent install guides and safety checks for OpenClaw skills published on ClawHub.",
    "/",
    checkedSkills.length
  );
  const jsonLd = [websiteJsonLd(), organizationJsonLd(), collection, ...(faq ? [faq] : [])];

  return (
    <div className="min-h-screen bg-background">
      <SEOHead title={homepage.title} description={homepage.description} canonical="https://openclaw-skillshub.com/" jsonLd={jsonLd} />
      <Navbar />
      <HeroSection />

      {/* Latest OpenClaw release: fresh, verifiable, links to the full history */}
      <div className="container mx-auto px-4 sm:px-6 mt-4 relative z-10">
        <Link
          to="/versions/"
          className="glass rounded-2xl px-4 sm:px-6 py-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-muted-foreground hover:border-primary/40 transition-colors"
        >
          <span className="inline-flex items-center gap-2 text-foreground font-medium">
            <span className="relative flex w-2 h-2"><span className="absolute inline-flex h-full w-full rounded-full bg-primary opacity-60 animate-ping" /><span className="relative inline-flex w-2 h-2 rounded-full bg-primary" /></span>
            Latest OpenClaw: <code className="font-mono text-primary">{latestRelease.stable.version}</code>
          </span>
          <span>{latestRelease.stableLast30} stable releases in the last 30 days</span>
          <span className="inline-flex items-center gap-1 text-primary">Version history <ArrowRight className="w-3.5 h-3.5" /></span>
        </Link>
      </div>

      {/* Start here: the site's most-used guides */}
      <section className="py-20 relative" aria-labelledby="start-here">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 id="start-here" className="text-3xl md:text-4xl font-bold text-foreground mb-4">Start here</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">The guides people use most on this site: installing skills, understanding SKILL.md, and checking a skill before it runs.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
            {startHere.map((g) => (
              <Link key={g.to} to={g.to} className="group glass rounded-xl p-5 flex items-start gap-4 card-hover block">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <g.icon className="w-5 h-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors text-sm">{g.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{g.text}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Skills checked against the ClawHub registry */}
      <section className="py-20 relative" aria-labelledby="checked-skills">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 id="checked-skills" className="text-3xl md:text-4xl font-bold text-foreground mb-4">Skill pages checked against ClawHub</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Each page lists every publisher of that skill name on ClawHub, its downloads and ClawHub's own review, and the install command for each owner. Registry data checked {REGISTRY_CHECKED}. We have not run these skills ourselves.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
            {checkedSkills.map(({ skill, top, owners }) => (
              <Link key={skill.slug} to={skillPath(skill.categorySlug, skill.slug)} className="group glass rounded-xl p-5 card-hover block">
                <div className="flex items-center justify-between mb-3 gap-2">
                  <Badge variant="secondary" className="text-[10px]">{skill.category}</Badge>
                  {owners > 1 && <span className="text-[10px] font-medium text-amber-400">{owners} publishers share this name</span>}
                </div>
                <h3 className="font-bold text-foreground group-hover:text-primary transition-colors mb-1">{skill.name}</h3>
                <p className="text-xs text-muted-foreground mb-3">
                  Most downloaded: <span className="font-mono">@{top.owner}</span> · {fmt(top.downloads)} downloads
                </p>
                <span className="text-xs text-primary group-hover:underline flex items-center gap-1">Publishers, requirements and install <ArrowRight className="w-3 h-3" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Browse by use case */}
      <section className="py-20 relative" aria-labelledby="use-cases">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 id="use-cases" className="text-3xl md:text-4xl font-bold text-foreground mb-4">Browse by use case</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Guides to choosing skills for a job, with install commands and what to check first.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
            {intentHubs.map((hub) => {
              const Icon = useCaseIcons[hub.slug] || Zap;
              return (
                <Link key={hub.slug} to={`/use-cases/${hub.slug}/`} className="group glass rounded-xl p-5 flex items-start gap-4 card-hover block">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground group-hover:text-primary transition-colors text-sm">{hub.title}</p>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{hub.metaDescription.slice(0, 80)}…</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <CategoriesSection />
      <LazySection component={ArticlesSection} minHeight={1500} />
      <TutorialsSection />

      {/* FAQ */}
      <section className="py-20 relative" aria-labelledby="faq">
        <div className="container mx-auto px-6 max-w-3xl">
          <div className="text-center mb-10">
            <h2 id="faq" className="text-3xl font-bold text-foreground mb-4">Frequently asked questions</h2>
          </div>
          <div className="space-y-4">
            {homepageFaqs.map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.03 }} className="glass rounded-xl p-6">
                <h3 className="font-semibold text-foreground mb-2 text-sm">{f.question}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.answer}</p>
              </motion.div>
            ))}
          </div>
          <p className="text-sm text-muted-foreground text-center mt-8">
            Want the checks done for you? The <Link to="/pro-bundle/" className="text-primary hover:underline">OpenClaw Skill Safety Kit</Link> ($7.99) runs them from the command line and includes a scanned catalogue of the 1,000 most-downloaded skills.
          </p>
        </div>
      </section>

      <NewsletterSection />
      <Footer />
    </div>
  );
};

export default Index;

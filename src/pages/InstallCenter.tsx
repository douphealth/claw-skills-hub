import { useState, useCallback, useMemo, Fragment } from "react";
import { m as motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Terminal, Copy, Check, ShieldCheck, ChevronDown, ArrowRight, Download, Wrench, BookOpen, Package, ExternalLink,
} from "lucide-react";
import {
  Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import checkedSkills from "@/data/generated/checkedSkills.json";
import { installCommand } from "@/lib/clawhub";
import guide from "@/data/installGuide.json";
import { breadcrumbJsonLd, webPageJsonLd, faqJsonLd } from "@/utils/jsonLd";
import installHero from "@/assets/install-center-hero.webp";
import { skillPath } from "@/lib/routeUrls";
import SemanticRelated from "@/components/SemanticRelated";

/** Renders `code` and **bold** inside guide text. */
const Rich = ({ text }: { text: string }) => (
  <>
    {text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, i) =>
      part.startsWith("`") ? (
        <code key={i} className="font-mono text-[0.9em] text-primary bg-primary/10 rounded px-1 py-0.5">{part.slice(1, -1)}</code>
      ) : part.startsWith("**") ? (
        <strong key={i} className="text-foreground"><Rich text={part.slice(2, -2)} /></strong>
      ) : (
        <Fragment key={i}>{part}</Fragment>
      ),
    )}
  </>
);

const CommandLine = ({ cmd, copied, onCopy }: { cmd: string; copied: boolean; onCopy: (cmd: string) => void }) => (
  <div className="flex items-center gap-2 rounded-lg bg-background/70 border border-border p-3">
    <Terminal className="w-4 h-4 text-primary shrink-0 hidden sm:block" aria-hidden="true" />
    <code className="font-mono text-xs sm:text-sm text-foreground flex-1 overflow-x-auto whitespace-nowrap">{cmd}</code>
    <button
      onClick={() => onCopy(cmd)}
      className="-my-3 -mr-3 p-3.5 text-muted-foreground hover:text-foreground transition-colors shrink-0"
      aria-label={`Copy command: ${cmd}`}
    >
      {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
    </button>
  </div>
);

const SLUG_RE = /^[a-z0-9][a-z0-9-]*$/i;

// Already sorted by downloads (scripts/generate-data-split.mjs).
const documentedSkills = checkedSkills.map((s) => ({ skill: s, top: s.top, owners: s.owners }));

const InstallCenter = () => {
  const [platform, setPlatform] = useState(guide.platforms[0].id);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);
  const [owner, setOwner] = useState("openclaw");
  const [slug, setSlug] = useState("demo");
  const [version, setVersion] = useState("");
  const [global, setGlobal] = useState(false);

  const handleCopy = useCallback((cmd: string) => {
    navigator.clipboard?.writeText(cmd);
    setCopiedCmd(cmd);
    setTimeout(() => setCopiedCmd(null), 2000);
  }, []);

  const builtSteps = useMemo(() => {
    const o = owner.replace(/^@/, "").trim();
    const s = slug.trim();
    const valid = SLUG_RE.test(o) && SLUG_RE.test(s);
    const ref = valid ? `@${o}/${s}` : "@owner/slug";
    const v = version.trim() && /^[\w.-]+$/.test(version.trim()) ? ` --version ${version.trim()}` : "";
    return guide.skillSteps.map((step) => ({
      ...step,
      cmd: step.cmd
        .replace("{query}", valid ? s.replace(/-/g, " ") : "calendar")
        .replace("{ref}", ref)
        .replace("{version}", v)
        .replace("{scope}", global ? " --global" : ""),
    }));
  }, [owner, slug, version, global]);

  const steps = guide.platforms.find((p) => p.id === platform)?.steps ?? guide.platforms[0].steps;

  const jsonLd = [
    breadcrumbJsonLd([
      { name: "Home", url: "/" },
      { name: "Install guide", url: "/install/" },
    ]),
    webPageJsonLd(guide.title, guide.description, "/install/"),
    ...(faqJsonLd(guide.faqs) ? [faqJsonLd(guide.faqs)!] : []),
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEOHead title={guide.title} description={guide.description} canonical="https://openclaw-skillshub.com/install/" jsonLd={jsonLd} />
      <Navbar />
      <main id="main-content">

      <section className="relative pt-28 pb-12 overflow-hidden">
        <div className="absolute inset-0">
          <img src={installHero} alt="" aria-hidden="true" className="w-full h-full object-cover opacity-20" loading="eager" fetchPriority="high" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/70 to-background" />
        </div>
        <div className="relative z-10 container mx-auto px-4 sm:px-6 max-w-5xl">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem><BreadcrumbLink asChild><Link to="/">Home</Link></BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbPage>Install guide</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <h1 className="mt-8 text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-5 leading-tight">{guide.h1}</h1>
          <div className="glass rounded-2xl p-5 sm:p-6 border-l-4 border-primary max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-2">Short answer</p>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed"><Rich text={guide.answer} /></p>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Checked against the official OpenClaw and ClawHub docs on {guide.checked}. Independent guide, not affiliated with OpenClaw or ClawHub.
          </p>
        </div>
      </section>

      {/* Command builder */}
      <section className="pb-14" aria-labelledby="builder">
        <div className="container mx-auto px-4 sm:px-6 max-w-5xl">
          <h2 id="builder" className="text-2xl font-bold text-foreground mb-2 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-primary" /> Install a skill safely: your commands
          </h2>
          <p className="text-muted-foreground mb-5 text-sm sm:text-base">
            Type the publisher and skill name from its ClawHub page. The five commands below update as you type.
          </p>
          <div className="glass rounded-2xl p-4 sm:p-6">
            <div className="grid sm:grid-cols-4 gap-3 mb-5">
              <label className="text-xs text-muted-foreground">Publisher (owner)
                <input value={owner} onChange={(e) => setOwner(e.target.value)} className="mt-1 w-full h-10 rounded-lg bg-secondary border border-border px-3 text-sm text-foreground font-mono" spellCheck={false} />
              </label>
              <label className="text-xs text-muted-foreground">Skill (slug)
                <input value={slug} onChange={(e) => setSlug(e.target.value)} className="mt-1 w-full h-10 rounded-lg bg-secondary border border-border px-3 text-sm text-foreground font-mono" spellCheck={false} />
              </label>
              <label className="text-xs text-muted-foreground">Version (optional)
                <input value={version} onChange={(e) => setVersion(e.target.value)} placeholder="latest" className="mt-1 w-full h-10 rounded-lg bg-secondary border border-border px-3 text-sm text-foreground font-mono" spellCheck={false} />
              </label>
              <label className="text-xs text-muted-foreground flex items-end gap-2 pb-2.5 cursor-pointer">
                <input type="checkbox" checked={global} onChange={(e) => setGlobal(e.target.checked)} className="accent-[hsl(var(--primary))] w-4 h-4" />
                Install for every agent (--global)
              </label>
            </div>
            <ol className="space-y-4">
              {builtSteps.map((step, i) => (
                <li key={step.title} className="flex gap-3">
                  <span className="flex items-center justify-center w-7 h-7 rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0 mt-0.5">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-foreground mb-2">{step.title}</h3>
                    <CommandLine cmd={step.cmd} copied={copiedCmd === step.cmd} onCopy={handleCopy} />
                    {step.note && <p className="text-xs text-muted-foreground mt-2">{step.note}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Install OpenClaw */}
      <section className="pb-14" aria-labelledby="setup">
        <div className="container mx-auto px-4 sm:px-6 max-w-5xl">
          <h2 id="setup" className="text-2xl font-bold text-foreground mb-2 flex items-center gap-2">
            <Download className="w-5 h-5 text-primary" /> No OpenClaw yet? Install it first
          </h2>
          <p className="text-muted-foreground mb-5 text-sm sm:text-base">
            Official commands. The full walkthrough is in the <Link to="/articles/openclaw-setup-guide-2026/" className="text-primary hover:underline">OpenClaw setup guide</Link>.
          </p>
          <div className="flex flex-wrap gap-2 mb-5" role="tablist" aria-label="Platform">
            {guide.platforms.map((p) => (
              <button
                key={p.id}
                role="tab"
                aria-selected={platform === p.id}
                onClick={() => setPlatform(p.id)}
                className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${platform === p.id ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" : "glass text-muted-foreground hover:text-foreground"}`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <ol className="space-y-4">
            {steps.map((step, i) => (
              <motion.li key={`${platform}-${i}`} initial={false} animate={{ opacity: 1 }} className="glass rounded-xl p-4 sm:p-5 flex gap-3">
                <span className="flex items-center justify-center w-7 h-7 rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0 mt-0.5">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-foreground mb-2">{step.title}</h3>
                  <CommandLine cmd={step.cmd} copied={copiedCmd === step.cmd} onCopy={handleCopy} />
                  {"note" in step && step.note && <p className="text-xs text-muted-foreground mt-2">{step.note}</p>}
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      {/* ClawHub CLI */}
      <section className="pb-14" aria-labelledby="clawhub-cli">
        <div className="container mx-auto px-4 sm:px-6 max-w-5xl">
          <h2 id="clawhub-cli" className="text-2xl font-bold text-foreground mb-2 flex items-center gap-2">
            <Terminal className="w-5 h-5 text-primary" /> {guide.clawhubCli.heading}
          </h2>
          <p className="text-sm text-muted-foreground mb-5"><Rich text={guide.clawhubCli.intro} /></p>
          <ol className="space-y-3">
            {guide.clawhubCli.steps.map((step, i) => (
              <li key={step.cmd} className="glass rounded-xl p-4">
                <p className="text-sm font-semibold text-foreground mb-2">{i + 1}. {step.title}</p>
                <CommandLine cmd={step.cmd} copied={copiedCmd === step.cmd} onCopy={handleCopy} />
                {step.note && <p className="text-xs text-muted-foreground mt-2">{step.note}</p>}
              </li>
            ))}
          </ol>
          <p className="text-sm text-muted-foreground mt-4"><Rich text={guide.clawhubCli.after} /></p>
        </div>
      </section>

      {/* Which command + lifecycle */}
      <section className="pb-14" aria-labelledby="which">
        <div className="container mx-auto px-4 sm:px-6 max-w-5xl">
          <h2 id="which" className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" /> openclaw skills or clawhub?
          </h2>
          <div className="overflow-x-auto glass rounded-xl">
            <table className="w-full text-sm">
              <caption className="text-left text-xs text-muted-foreground p-3">{guide.which.caption}</caption>
              <thead>
                <tr className="border-b border-border">
                  {guide.which.headers.map((h) => <th key={h} scope="col" className="text-left p-3 font-semibold text-foreground">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {guide.which.rows.map((row) => (
                  <tr key={row[0]} className="border-b border-border/50 last:border-0 align-top">
                    <th scope="row" className="text-left p-3 font-medium text-foreground">{row[0]}</th>
                    <td className="p-3"><code className="font-mono text-xs text-primary">{row[1]}</code></td>
                    <td className="p-3 text-muted-foreground">{row[2]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 className="text-lg font-semibold text-foreground mt-8 mb-3">Update, list and remove skills</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {guide.lifecycle.map((item) => (
              <div key={item.task}>
                <p className="text-xs font-semibold text-muted-foreground mb-1.5">{item.task}</p>
                <CommandLine cmd={item.cmd} copied={copiedCmd === item.cmd} onCopy={handleCopy} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Troubleshooting */}
      <section className="pb-14" aria-labelledby="fixes">
        <div className="container mx-auto px-4 sm:px-6 max-w-5xl">
          <h2 id="fixes" className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
            <Wrench className="w-5 h-5 text-primary" /> Common install errors and fixes
          </h2>
          <div className="space-y-3">
            {guide.troubleshooting.map((t) => (
              <details key={t.problem} className="glass rounded-xl group">
                <summary className="p-4 cursor-pointer list-none flex items-center justify-between text-sm font-semibold text-foreground hover:text-primary transition-colors">
                  <code className="font-mono">{t.problem}</code>
                  <ChevronDown className="w-4 h-4 text-muted-foreground group-open:rotate-180 transition-transform shrink-0 ml-2" />
                </summary>
                <p className="px-4 pb-4 text-sm text-muted-foreground leading-relaxed">{t.fix}</p>
              </details>
            ))}
          </div>
          <p className="text-sm text-muted-foreground mt-4">
            Still stuck? See <Link to="/articles/openclaw-skill-not-loading-fixes/" className="text-primary hover:underline">skill not loading: fixes</Link>.
          </p>
        </div>
      </section>

      {/* Documented skills */}
      <section className="pb-14" aria-labelledby="documented">
        <div className="container mx-auto px-4 sm:px-6 max-w-5xl">
          <h2 id="documented" className="text-2xl font-bold text-foreground mb-2">Install commands for documented skills</h2>
          <p className="text-muted-foreground mb-5 text-sm">Most-downloaded publisher on ClawHub for each name. Check the skill page for the other publishers before you pick one.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {documentedSkills.map(({ skill, top, owners }) => {
              const cmd = installCommand(top.owner, skill.slug);
              return (
                <div key={skill.slug} className="glass rounded-xl p-4">
                  <div className="flex items-baseline justify-between gap-2 mb-2">
                    <Link to={skillPath(skill.categorySlug, skill.slug)} className="text-sm font-semibold text-foreground hover:text-primary">{skill.name}</Link>
                    <span className="text-[11px] text-muted-foreground shrink-0">
                      {top.downloads.toLocaleString("en-US")} downloads{owners > 1 ? ` · ${owners} publishers` : ""}
                    </span>
                  </div>
                  <CommandLine cmd={cmd} copied={copiedCmd === cmd} onCopy={handleCopy} />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="pb-14" aria-labelledby="faq">
        <div className="container mx-auto px-4 sm:px-6 max-w-5xl">
          <h2 id="faq" className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" /> Questions
          </h2>
          <div className="space-y-3">
            {guide.faqs.map((faq) => (
              <div key={faq.question} className="glass rounded-xl p-4 sm:p-5">
                <h3 className="text-sm sm:text-base font-semibold text-foreground mb-2">{faq.question}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid sm:grid-cols-2 gap-3">
            {[
              { to: "/articles/how-to-audit-skill-md/", label: "How to audit a SKILL.md before installing" },
              { to: "/glossary/what-is-clawhub/", label: "What is ClawHub?" },
              { to: "/articles/openclaw-skills-security/", label: "Verify a skill before installing" },
              { to: "/articles/openclaw-skills-vs-plugins-vs-mcp/", label: "Skills vs plugins vs MCP" },
            ].map((l) => (
              <Link key={l.to} to={l.to} className="glass rounded-xl p-4 text-sm text-foreground hover:text-primary flex items-center justify-between">
                {l.label} <ArrowRight className="w-4 h-4" />
              </Link>
            ))}
          </div>

          <div className="mt-8 text-xs text-muted-foreground">
            <p className="font-semibold mb-1">Sources</p>
            <ul className="space-y-1">
              {guide.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="hover:text-primary inline-flex items-center gap-1">
                    {s.label} <ExternalLink className="w-3 h-3" />
                  </a>
                </li>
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

export default InstallCenter;

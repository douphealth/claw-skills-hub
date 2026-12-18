import { useState } from "react";
import { m as motion } from "framer-motion";
import { ArrowRight, Terminal, Sparkles, Copy, Check, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import heroBg from "@/assets/hero-bg.webp";
import stats from "@/data/proBundleStats.json";

const INSTALL_CLI = "openclaw skills install @owner/slug";
const fmt = (n: number) => n.toLocaleString("en-US");

const HeroSection = () => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(INSTALL_CLI);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      <div className="absolute inset-0">
        <img src={heroBg} alt="OpenClaw AI agent skills directory — abstract technology background" className="w-full h-full object-cover opacity-40" loading="eager" fetchPriority="high" decoding="async" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/80 to-background" />
      </div>
      <div className="absolute inset-0 grid-pattern opacity-30" />
      <div className="hidden md:block absolute top-1/3 left-1/4 w-[500px] h-[500px] rounded-full bg-glow opacity-[0.04] blur-[120px]" />
      <div className="hidden md:block absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-glow opacity-[0.06] blur-[100px]" />

      <div className="relative z-10 container mx-auto px-4 sm:px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 mb-6 sm:mb-8"
        >
          <Sparkles className="w-3.5 h-3.5 text-primary" />
          <span className="text-xs font-medium text-muted-foreground">Independent guide · not affiliated with ClawHub or OpenClaw</span>
        </motion.div>

        <h1
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold leading-[0.95] tracking-tight mb-4 sm:mb-6"
        >
          <span className="text-foreground">Discover, Install &</span><br />
          <span className="text-gradient">Audit OpenClaw Skills</span><br className="hidden sm:block" />
          <span className="text-foreground"> Before You Ship</span>
        </h1>

        <p
          className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed px-2"
        >
          Install guides and safety checks for OpenClaw skills published on ClawHub.{" "}<br className="hidden sm:block" />
          Know who publishes a skill, what ClawHub's scanners found, and the exact command to install the right one.
        </p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-8 sm:mb-12 px-4"
        >
          <Link to="/skills/" className="w-full sm:w-auto">
            <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold text-base px-8 h-12 gap-2 w-full sm:w-auto">
              Browse Documented Skills <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link to="/pro-bundle/" onClick={() => window.gtag?.('event', 'pro_bundle_cta_click', { currency: 'USD', value: 7.99, item_name: 'OpenClaw Skill Safety Kit', placement: 'homepage_hero' })} className="w-full sm:w-auto">
            <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold text-base px-8 h-12 gap-2 w-full sm:w-auto">
              Skill Safety Kit — $7.99 <Sparkles className="w-4 h-4" />
            </Button>
          </Link>
          <Link to="/install/" className="w-full sm:w-auto">
            <Button size="lg" variant="outline" className="border-border text-foreground hover:bg-secondary font-medium text-base px-8 h-12 gap-2 w-full sm:w-auto">
              <Download className="w-4 h-4" /> Install Free
            </Button>
          </Link>
        </motion.div>

        {/* Interactive install command */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass rounded-xl p-3 sm:p-4 max-w-xl mx-auto group cursor-pointer hover:border-primary/30 transition-colors"
          onClick={handleCopy}
        >
          <div className="flex items-center gap-3">
            <Terminal className="w-4 h-4 text-primary shrink-0" />
            <code className="font-mono text-xs sm:text-sm text-muted-foreground flex-1 text-left overflow-x-auto">
              <span className="text-primary">openclaw</span> skills install <span className="text-foreground">@owner/slug</span>
            </code>
            <button type="button" aria-label="Copy the install command" className="text-muted-foreground hover:text-foreground transition-colors shrink-0">
              {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />}
            </button>
          </div>
          <p className="text-[10px] text-muted-foreground/70 mt-1.5 text-center">Name the publisher: several people can share a skill name. <Link to="/install/" className="underline hover:text-primary" onClick={(e) => e.stopPropagation()}>Step-by-step</Link></p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="mt-12 sm:mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8 max-w-3xl mx-auto"
        >
          {[
            { value: fmt(stats.skills), label: "most-downloaded ClawHub skills checked" },
            { value: fmt(stats.sharedSlugSkills), label: "share their name with another publisher" },
            { value: fmt(stats.scannerDoNotInstall), label: "flagged critical by a ClawHub scanner" },
            { value: fmt(stats.okToEvaluate), label: "passed every check" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground">{stat.value}</div>
              <div className="text-[10px] sm:text-xs text-muted-foreground mt-1">{stat.label}</div>
            </div>
          ))}
        </motion.div>
        <p className="text-[11px] text-muted-foreground/70 mt-4 max-w-xl mx-auto">
          Source: ClawHub's public registry and scanner results for its {fmt(stats.skills)} most-downloaded skills, {stats.snapshot}.{" "}
          <Link to="/pro-bundle/" className="underline hover:text-primary">How these were counted</Link>
        </p>
      </div>
    </section>
  );
};

export default HeroSection;

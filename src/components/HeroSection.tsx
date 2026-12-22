import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import heroBg from "@/assets/hero-bg.webp";
import SkillCheckPanel from "@/components/SkillCheckPanel";

const HeroSection = () => (
  <section className="relative overflow-hidden pt-16">
    <div className="absolute inset-0">
      <img src={heroBg} alt="" className="h-full w-full object-cover opacity-40" loading="eager" fetchPriority="high" decoding="async" />
      <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/75 to-background" />
    </div>

    <div className="container relative z-10 mx-auto grid items-center gap-12 px-4 pb-16 pt-12 sm:px-6 sm:pt-20 lg:min-h-[calc(100svh-9rem)] lg:grid-cols-[1.25fr_1fr] lg:gap-16 lg:py-16">
      <div>
        <h1 className="text-[2.6rem] font-bold leading-[1.04] tracking-tight text-foreground sm:text-6xl lg:text-5xl xl:text-6xl">
          Discover, Install & <br className="hidden sm:block" />
          <span className="text-primary">Audit OpenClaw Skills</span> <br className="hidden sm:block" />
          Before You Ship
        </h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-secondary-foreground sm:text-lg">
          OpenClaw Skills Hub is an independent guide to the skills on ClawHub, OpenClaw's official registry.{" "}
          Know who publishes a skill, what ClawHub's scanners found, and the exact command to install the right one.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg" className="h-12 gap-2 px-7 text-base font-semibold">
            <Link to="/skills/">Browse skills <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-12 bg-background/60 px-7 text-base font-medium hover:bg-secondary hover:text-foreground">
            <Link to="/install/">Read the install guide</Link>
          </Button>
        </div>
        <p className="mt-6 text-sm text-muted-foreground">Free to use. Not affiliated with ClawHub or OpenClaw.</p>
      </div>
      <SkillCheckPanel />
    </div>
  </section>
);

export default HeroSection;

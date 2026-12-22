import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import tutorials from "@/data/generated/tutorialIndex.json";

const TutorialsSection = () => (
  <section id="tutorials" className="border-y border-border bg-card/40 py-16 sm:py-24" aria-labelledby="tutorials-heading">
    <div className="container mx-auto px-4 sm:px-6">
      <SectionHeading id="tutorials-heading" title="Learn how to use OpenClaw" link={{ to: "/tutorials/", label: "View all tutorials" }}>
        Step-by-step walkthroughs for writing with a skill and for sharing skills between agents.
      </SectionHeading>
      <ul className="divide-y divide-border border-y border-border">
        {tutorials.map((t) => (
          <li key={t.slug}>
            <Link to={`/tutorials/${t.slug}/`} className="group grid gap-x-8 gap-y-1.5 py-5 md:grid-cols-[1fr_1.2fr_7rem_1rem] md:items-center">
              <h3 className="font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">{t.title}</h3>
              <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{t.heroDescription}</p>
              <span className="text-sm text-muted-foreground md:text-right">{t.difficulty}</span>
              <ArrowRight className="hidden h-4 w-4 text-muted-foreground transition-all group-hover:translate-x-0.5 group-hover:text-primary md:block" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default TutorialsSection;

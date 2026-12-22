import { Link } from "react-router-dom";
import {
  Brain, Search, Globe, Cloud, Monitor, ListChecks,
  Megaphone, Code2, BookOpen, HeartPulse, ArrowRight,
} from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import { categories } from "@/data/categories";
import { intentHubs, hubPath } from "@/data/intentHubs";
import { categoryPath } from "@/lib/routeUrls";
import categoryGuides from "@/data/categoryGuides.json";

const guides = categoryGuides as Record<string, { path: string; title: string }>;

const iconMap: Record<string, React.ElementType> = {
  Brain, Search, Globe, Cloud, Monitor, ListChecks, Megaphone, Code2, BookOpen, HeartPulse,
};

/** Two ways in: by the job to do, or by category. Plain links, so readers and crawlers reach every guide. */
const CategoriesSection = () => (
  <section id="skills" className="py-16 sm:py-24" aria-labelledby="find-a-skill">
    <div className="container mx-auto px-4 sm:px-6">
      <SectionHeading id="find-a-skill" title="Find a skill for the job" link={{ to: "/skills/", label: "Browse the skills directory" }}>
        Guides to choosing skills for a job or a category, with install commands and what to check first.
      </SectionHeading>

      <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <h3 className="mb-3 text-lg font-semibold text-foreground">By job</h3>
          <ul className="divide-y divide-border border-y border-border">
            {intentHubs.map((hub) => (
              <li key={hub.slug}>
                <Link to={hubPath(hub)} className="group flex items-center gap-4 py-4">
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-foreground transition-colors group-hover:text-primary">{hub.title}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{hub.bestFor}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-all group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-lg font-semibold text-foreground">By category</h3>
          <ul className="grid gap-3 sm:grid-cols-2">
            {categories.map((cat) => {
              const Icon = iconMap[cat.icon] || Brain;
              const guide = guides[cat.slug];
              return (
                <li key={cat.slug} className="flex items-start gap-3 rounded-xl border border-border bg-card/60 p-4">
                  <Icon className="mt-1 h-5 w-5 shrink-0" style={{ color: `hsl(${cat.color})` }} aria-hidden="true" />
                  <div className="min-w-0">
                    <Link to={categoryPath(cat.slug)} className="block py-0.5 font-medium text-foreground hover:text-primary hover:underline">{cat.name}</Link>
                    {guide && (
                      <Link to={guide.path} aria-label={`Full guide: ${cat.name}`} className="block py-1 text-sm text-muted-foreground hover:text-primary hover:underline">
                        Full guide
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  </section>
);

export default CategoriesSection;

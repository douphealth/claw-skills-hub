import { Link } from "react-router-dom";
import SectionHeading from "@/components/SectionHeading";
import articles from "@/data/generated/articleIndex.json";
import { ArrowRight } from "lucide-react";

/** Guides readers find most from search (GSC, Sep–Dec 2026), shown first. */
const HOMEPAGE_ARTICLES = [
  "best-openclaw-skills-2026",
  "openclaw-skills-vs-plugins-vs-mcp",
  "how-to-audit-skill-md",
  "best-openclaw-skills-for-developers",
  "best-coding-agent-skills-openclaw",
  "openclaw-setup-guide-2026",
  "openclaw-gmail-skill",
  "paperclip-vs-openclaw",
  "best-web-frontend-skills-openclaw",
];

const picked = HOMEPAGE_ARTICLES.map((slug) => articles.find((a) => a.slug === slug)).filter(
  (a): a is (typeof articles)[number] => Boolean(a),
);
const homepageArticles = picked.length >= 5 ? picked : articles.slice(0, 9);

const ArticlesSection = () => {
  const [featured, ...rest] = homepageArticles;

  return (
    <section id="articles" className="py-16 sm:py-24" aria-labelledby="articles-heading">
      <div className="container mx-auto px-4 sm:px-6">
        <SectionHeading id="articles-heading" title="Guides people read most" link={{ to: "/articles/", label: `View all ${articles.length} articles` }}>
          Setup, security and skill picks, checked against the official OpenClaw and ClawHub docs.
        </SectionHeading>

        <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
          <Link to={`/articles/${featured.slug}/`} className="group flex flex-col self-stretch rounded-2xl border border-border bg-card p-7 transition-colors hover:border-primary/40 sm:p-10">
            <h3 className="text-balance text-2xl font-bold leading-tight text-foreground transition-colors group-hover:text-primary sm:text-4xl">{featured.title}</h3>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{featured.heroDescription}</p>
            <p className="mt-auto flex items-center justify-between gap-4 pt-10 text-sm text-muted-foreground">
              {featured.readTime}
              <span className="inline-flex items-center gap-1.5 font-medium text-primary">Read the guide <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" /></span>
            </p>
          </Link>

          <ul className="divide-y divide-border border-y border-border">
            {rest.map((article) => (
              <li key={article.slug}>
                <Link to={`/articles/${article.slug}/`} className="group flex items-baseline justify-between gap-5 py-4">
                  <h3 className="font-medium leading-snug text-foreground transition-colors group-hover:text-primary">{article.title}</h3>
                  <span className="shrink-0 text-sm text-muted-foreground">{article.readTime}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default ArticlesSection;

import { useParams, Link } from "react-router-dom";
import { m as motion } from "framer-motion";
import { Clock, Calendar, RefreshCw, BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import NewsletterSection from "@/components/NewsletterSection";
import SEOHead from "@/components/SEOHead";
import { getTutorialBySlug, tutorials } from "@/data/tutorials";
import { howToJsonLd, breadcrumbJsonLd } from "@/utils/jsonLd";
import SemanticRelated from "@/components/SemanticRelated";
import { tutorialBlocks } from "@/lib/tutorialMarkup";

const difficultyColor: Record<string, string> = {
  Beginner: "bg-green-400/10 text-green-400 border-green-400/20",
  Intermediate: "bg-yellow-400/10 text-yellow-400 border-yellow-400/20",
  Advanced: "bg-red-400/10 text-red-400 border-red-400/20",
  "All Levels": "bg-primary/10 text-primary border-primary/20",
};

const TutorialPage = () => {
  const { tutorialSlug } = useParams<{ tutorialSlug: string }>();
  const tutorial = getTutorialBySlug(tutorialSlug || "");

  if (!tutorial) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main id="main-content">
        <div className="container mx-auto px-6 pt-32 text-center">
          <h1 className="text-4xl font-bold text-foreground mb-4">Tutorial Not Found</h1>
          <Button asChild><Link to="/tutorials/">Browse All Tutorials</Link></Button>
        </div>
        </main>
        <Footer />
      </div>
    );
  }

  const otherTutorials = tutorials.filter((t) => t.slug !== tutorial.slug).slice(0, 3);
  const tJsonLd = howToJsonLd(tutorial);
  const bJsonLd = breadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "Tutorials", url: "/tutorials/" },
    { name: tutorial.title, url: `/tutorials/${tutorial.slug}` },
  ]);

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={tutorial.metaTitle || tutorial.title}
        description={tutorial.metaDescription || tutorial.heroDescription}
        canonical={`https://openclaw-skillshub.com/tutorials/${tutorial.slug}/`}
        jsonLd={[tJsonLd, bJsonLd]}
      />
      <Navbar />
      <main id="main-content">

      {/* Hero */}
      <section className="relative pt-28 pb-16 overflow-hidden">
        <div className="absolute inset-0 dot-pattern opacity-15" />
        <div className="absolute top-1/4 left-1/3 w-[500px] h-[500px] rounded-full bg-glow opacity-[0.04] blur-[120px]" />

        <div className="relative z-10 container mx-auto px-6 max-w-4xl">
          <motion.div initial={false} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem><BreadcrumbLink asChild><Link to="/">Home</Link></BreadcrumbLink></BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem><BreadcrumbLink asChild><Link to="/tutorials/">Tutorials</Link></BreadcrumbLink></BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem><BreadcrumbPage className="truncate max-w-[200px]">{tutorial.title}</BreadcrumbPage></BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </motion.div>

          <motion.div initial={false} animate={{ opacity: 1, y: 0 }}>
            <Badge className={`mb-4 ${difficultyColor[tutorial.difficulty]}`}>{tutorial.difficulty}</Badge>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
              {tutorial.title}
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed mb-8">
              {tutorial.heroDescription}
            </p>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" />{tutorial.readTime}</span>
              <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" />{tutorial.publishedDate}</span>
              <span className="flex items-center gap-1.5"><RefreshCw className="w-3.5 h-3.5" />Updated <time dateTime={tutorial.updatedDate}>{tutorial.updatedDate}</time></span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* TL;DR Summary for AI extraction */}
      <section className="pb-4">
        <div className="container mx-auto px-6 max-w-4xl">
          <motion.div initial={false} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="glass rounded-xl p-6 border-l-4 border-primary"
          >
            <h2 className="text-sm font-bold text-primary uppercase tracking-wider mb-2">TL;DR — What You'll Learn</h2>
            <p className="text-muted-foreground leading-relaxed">
              {tutorial.metaDescription || tutorial.heroDescription}{" "}
              This {tutorial.difficulty.toLowerCase()}-level tutorial covers {tutorial.sections.length} steps
              including {tutorial.sections.slice(0, 3).map(s => s.heading).join(", ")}
              {tutorial.sections.length > 3 ? `, and ${tutorial.sections.length - 3} more` : ""}.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Table of Contents */}
      <section className="pb-8">
        <div className="container mx-auto px-6 max-w-4xl">
          <motion.div initial={false} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="glass rounded-xl p-6">
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-primary" /> Table of Contents
            </h3>
            <ol className="space-y-2">
              {tutorial.sections.map((section, i) => (
                <li key={i}>
                  <a href={`#section-${i}`} className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-2">
                    <span className="text-xs text-primary font-mono w-5">{String(i + 1).padStart(2, "0")}</span>
                    {section.heading}
                  </a>
                </li>
              ))}
            </ol>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="pb-16">
        <div className="container mx-auto px-6 max-w-4xl">
          <div className="space-y-16">
            {tutorial.sections.map((section, i) => (
              <motion.div
                key={i}
                id={`section-${i}`}
                initial={false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-sm font-bold text-primary bg-primary/10 w-8 h-8 rounded-lg flex items-center justify-center">
                    {i + 1}
                  </span>
                  <h2 className="text-2xl font-bold text-foreground">{section.heading}</h2>
                </div>

                <div className="text-muted-foreground leading-relaxed space-y-4 pl-11">
                  {tutorialBlocks(section.content).map((b, j) =>
                    b.kind === "p" ? (
                      <p key={j} dangerouslySetInnerHTML={{ __html: b.html }} />
                    ) : b.kind === "ul" ? (
                      <ul key={j} className="list-disc pl-5 space-y-2">{b.items.map((h, k) => <li key={k} dangerouslySetInnerHTML={{ __html: h }} />)}</ul>
                    ) : (
                      <ol key={j} className="list-decimal pl-5 space-y-2">{b.items.map((h, k) => <li key={k} dangerouslySetInnerHTML={{ __html: h }} />)}</ol>
                    )
                  )}
                </div>

                {section.codeBlock && (
                  <div className="mt-6 ml-11">
                    <div className="glass rounded-xl overflow-hidden">
                      <div className="flex items-center justify-between px-4 py-2 border-b border-border">
                        <span className="text-[10px] font-mono text-muted-foreground uppercase">{section.codeBlock.language}</span>
                      </div>
                      <pre className="p-4 overflow-x-auto">
                        <code className="font-mono text-sm text-foreground whitespace-pre-wrap">
                          {section.codeBlock.code}
                        </code>
                      </pre>
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* More Tutorials */}
      <section className="pb-16">
        <div className="container mx-auto px-6 max-w-4xl">
          <h2 className="text-2xl font-bold text-foreground mb-6">More Tutorials</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {otherTutorials.map((t) => (
              <Link key={t.slug} to={`/tutorials/${t.slug}/`} className="group glass rounded-xl p-5 card-hover">
                <Badge className={`text-[10px] mb-3 ${difficultyColor[t.difficulty]}`}>{t.difficulty}</Badge>
                <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors mb-2 line-clamp-2">{t.title}</h3>
                <span className="flex items-center gap-1 text-[10px] text-muted-foreground"><Clock className="w-2.5 h-2.5" />{t.readTime}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <SemanticRelated />
      <NewsletterSection />
      </main>
      <Footer />
    </div>
  );
};

export default TutorialPage;

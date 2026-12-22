import { useParams, Link } from "react-router-dom";
import { m as motion } from "framer-motion";
import { Search, ArrowRight } from "lucide-react";
import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { documentedSkills, getCategoryBySlug, registryBadge } from "@/data/skills";
import categoryGuides from "@/data/categoryGuides.json";
import { tutorialInline } from "@/lib/tutorialMarkup";
import { itemListJsonLd, breadcrumbJsonLd, faqJsonLd } from "@/utils/jsonLd";
import { categoryPath, categoryUrl, skillPath } from "@/lib/routeUrls";

const CategoryLanding = () => {
  const { categorySlug } = useParams<{ categorySlug: string }>();
  const [search, setSearch] = useState("");
  const category = getCategoryBySlug(categorySlug || "");
  const allSkills = useMemo(() => documentedSkills.filter((s) => s.categorySlug === categorySlug), [categorySlug]);
  const guide = (categoryGuides as Record<string, { path: string; title: string; takeaways: string[] }>)[categorySlug || ""];

  const filtered = useMemo(() => {
    if (!search) return allSkills;
    const q = search.toLowerCase();
    return allSkills.filter(
      (s) => s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)
    );
  }, [allSkills, search]);


  if (!category) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main id="main-content">
        <div className="container mx-auto px-6 pt-32 text-center">
          <h1 className="text-4xl font-bold text-foreground mb-4">Category Not Found</h1>
          <p className="text-muted-foreground mb-8">This category doesn't exist.</p>
          <Button asChild><Link to="/skills/">Browse All Skills</Link></Button>
        </div>
        </main>
        <Footer />
      </div>
    );
  }

  const bJsonLd = breadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "Skills", url: "/skills/" },
    { name: category.name, url: categoryPath(category.slug) },
  ]);

  const listJsonLd = itemListJsonLd(
    allSkills.slice(0, 50).map((s, i) => ({
      name: s.name,
      url: skillPath(s.categorySlug, s.slug),
      position: i + 1,
    }))
  );

  const categoryFaqs = [
    { question: `How many ${category.name} skills does OpenClaw have?`, answer: `ClawHub, the official registry, lists far more than any directory can review. This page documents ${allSkills.length} ${category.name} skill${allSkills.length === 1 ? "" : "s"} from ClawHub registry data${guide ? `, and our guide "${guide.title}" compares more real listings` : ""}. Search the full registry from the terminal with openclaw skills search "<topic>".` },
    { question: `How do I install a ${category.name} skill?`, answer: `Name the publisher: openclaw skills install @owner/skill-name. Run openclaw skills verify @owner/skill-name first to see ClawHub's scan result, then openclaw skills check to confirm the skill loaded. Several publishers can share a skill name, so copy the owner from the ClawHub listing.` },
    { question: `Are ${category.name} skills free?`, answer: `Yes. ClawHub publishes every skill under the MIT-0 licence, so installing one costs nothing. Some skills call paid APIs or need an account with a third-party service; the SKILL.md says which.` },
  ];
  const faq = faqJsonLd(categoryFaqs);

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={`${category.name} — OpenClaw Skills`}
        description={category.description}
        canonical={categoryUrl(category.slug)}
        jsonLd={[bJsonLd, listJsonLd, ...(faq ? [faq] : [])]}
      />
      <Navbar />
      <main id="main-content">

      <section className="relative pt-28 pb-12 overflow-hidden">
        <div className="absolute inset-0 dot-pattern opacity-15" />
        <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] rounded-full bg-glow opacity-[0.04] blur-[120px]" />

        <div className="relative z-10 container mx-auto px-6">
          <motion.div initial={false} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem><BreadcrumbLink asChild><Link to="/">Home</Link></BreadcrumbLink></BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem><BreadcrumbLink asChild><Link to="/skills/">Skills</Link></BreadcrumbLink></BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem><BreadcrumbPage>{category.name}</BreadcrumbPage></BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </motion.div>

          <motion.div initial={false} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <span className="text-xs font-semibold uppercase tracking-widest text-primary mb-3 block">{category.name}</span>
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-4">
              Best <span className="text-gradient">{category.name}</span> Skills
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-2">
              {category.description}
            </p>
            <p className="text-sm text-muted-foreground">
              {allSkills.length} documented from ClawHub registry data · install with the owner-qualified command.
            </p>
          </motion.div>

          <motion.div initial={false} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="max-w-2xl mx-auto mb-10">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder={`Search ${category.name} skills...`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-12 h-13 bg-secondary border-border text-foreground text-base"
              />
            </div>
          </motion.div>
        </div>
      </section>

      <section className="pb-32">
        <div className="container mx-auto px-6">
          {guide && (
            <div className="glass rounded-xl p-6 mb-10 max-w-3xl mx-auto">
              <h2 className="text-xl font-bold text-foreground mb-3">
                Our guide: <Link to={guide.path} className="text-primary hover:underline">{guide.title}</Link>
              </h2>
              <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">
                {guide.takeaways.map((t) => <li key={t} dangerouslySetInnerHTML={{ __html: tutorialInline(t) }} />)}
              </ul>
            </div>
          )}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((skill, i) => (
              <motion.div
                key={skill.slug}
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.03, 0.3) }}
              >
                <Link
                  to={skillPath(skill.categorySlug, skill.slug)}
                  className="group glass rounded-xl p-6 card-hover flex flex-col h-full"
                >
                  <div className="flex items-center justify-between mb-3">
                    <Badge variant="outline" className="text-[10px] uppercase tracking-wider border-border text-muted-foreground">
                      {skill.category}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{registryBadge(skill)}</span>
                  </div>
                  <h3 className="text-base font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                    {skill.name}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 flex-1">
                    {skill.description}
                  </p>
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                    <code className="text-[10px] font-mono text-muted-foreground truncate mr-2">
                      {skill.installCmd}
                    </code>
                    <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-20">
              <p className="text-muted-foreground text-lg">No skills found matching your search.</p>
              <Button variant="outline" className="mt-4" onClick={() => setSearch("")}>
                Clear Search
              </Button>
            </div>
          )}
        </div>
      </section>

      </main>

      <Footer />
    </div>
  );
};

export default CategoryLanding;

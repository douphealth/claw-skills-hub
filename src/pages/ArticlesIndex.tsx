import { Link } from "react-router-dom";
import { m as motion } from "framer-motion";
import { Clock, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import articles from "@/data/generated/articleIndex.json";
import { articleHeroImages } from "@/data/articleImages";
import { breadcrumbJsonLd, itemListJsonLd, collectionPageJsonLd } from "@/utils/jsonLd";

const ArticlesIndex = () => {
  const bJsonLd = breadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "Articles", url: "/articles/" },
  ]);

  const listJsonLd = itemListJsonLd(
    articles.map((a, i) => ({
      name: a.title,
      url: `/articles/${a.slug}`,
      position: i + 1,
    }))
  );

  const pageJsonLd = collectionPageJsonLd(
    "OpenClaw Skills Articles & Reviews",
    "In-depth curated lists, reviews, and comparisons to help you find the right OpenClaw skills for AI, DevOps, productivity, and more.",
    "/articles/",
    articles.length
  );

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Best OpenClaw Skills — In-Depth Reviews & Comparisons"
        description="In-depth curated lists and reviews to help you find exactly the right OpenClaw skills for AI, DevOps, productivity, and more."
        canonical="https://openclaw-skillshub.com/articles/"
        jsonLd={[bJsonLd, listJsonLd, pageJsonLd]}
      />
      <Navbar />
      <main id="main-content">

      <section className="relative pt-28 pb-12 overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-15" />
        <div className="absolute top-1/3 left-1/4 w-[400px] h-[400px] rounded-full bg-glow opacity-[0.04] blur-[100px]" />

        <div className="relative z-10 container mx-auto px-6">
          <motion.div initial={false} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem><BreadcrumbLink asChild><Link to="/">Home</Link></BreadcrumbLink></BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem><BreadcrumbPage>Articles</BreadcrumbPage></BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </motion.div>

          <motion.div initial={false} animate={{ opacity: 1, y: 0 }} className="text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-primary mb-3 block">Guides & Articles</span>
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-4">
              Best Skills for <span className="text-gradient">Every Use Case</span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              In-depth curated lists and reviews to help you find exactly the right OpenClaw skills.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="pb-32">
        <div className="container mx-auto px-6 max-w-4xl">
          <div className="space-y-6">
            {articles.map((article, i) => (
              <motion.div
                key={article.slug}
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  to={`/articles/${article.slug}/`}
                  className="group glass rounded-2xl p-4 sm:p-8 card-hover flex flex-col sm:flex-row gap-4 sm:gap-6 items-start overflow-hidden"
                >
                  {articleHeroImages[article.slug] && (
                    <div className="w-full sm:w-40 h-32 sm:h-28 rounded-xl overflow-hidden shrink-0">
                      <img
                        src={articleHeroImages[article.slug]}
                        alt={article.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <Badge className="mb-2 sm:mb-3 bg-primary/10 text-primary border-primary/20 text-[10px]">{article.tag}</Badge>
                    <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground group-hover:text-primary transition-colors mb-2 sm:mb-3">
                      {article.title}
                    </h2>
                    <p className="text-muted-foreground leading-relaxed text-xs sm:text-sm line-clamp-2">
                      {article.heroDescription}
                    </p>
                    <div className="flex items-center gap-3 sm:gap-4 mt-3 sm:mt-4 text-[10px] sm:text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{article.readTime}</span>
                      <span>{article.skillCount} skills reviewed</span>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors mt-1 shrink-0 hidden sm:block" />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      </main>

      <Footer />
    </div>
  );
};

export default ArticlesIndex;

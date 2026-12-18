import { useLocation } from "react-router-dom";
import RelatedContent from "@/components/RelatedContent";
import semantic from "@/data/semanticLinks.json";

type Entry = { cluster: string; topic: string; pillar: string; related: { path: string; title: string }[] };
const PAGES = semantic.pages as Record<string, Entry>;

/** Related links chosen by the MiniLM + BGE semantic audit; scripts/prerender.mjs renders the same list for crawlers. */
export const semanticRelated = (path: string) => PAGES[path.endsWith("/") ? path : `${path}/`]?.related ?? [];

const SemanticRelated = ({ wrap = true }: { wrap?: boolean }) => {
  const { pathname } = useLocation();
  const links = semanticRelated(pathname).map((r) => ({ title: r.title, url: r.path }));
  if (!links.length) return null;
  const block = <RelatedContent title="Related reading" links={links} />;
  return wrap ? (
    <section className="pb-12">
      <div className="container mx-auto px-4 sm:px-6 max-w-4xl">{block}</div>
    </section>
  ) : block;
};

export default SemanticRelated;

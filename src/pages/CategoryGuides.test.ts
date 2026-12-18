import { it, expect } from "vitest";
import { categories } from "@/data/skills";
import { articles } from "@/data/articles";
import guides from "@/data/categoryGuides.json";

// Category pages show their guide's title and takeaways from categoryGuides.json (kept small so category pages
// do not load every article). Regenerate it with `node scripts/generate-category-guides.mjs` after a build.
it("categoryGuides.json matches each category's guide article", () => {
  const table = guides as Record<string, { path: string; title: string; takeaways: string[] }>;
  for (const cat of categories) {
    if (!cat.guideSlug) continue;
    const article = articles.find((a) => a.slug === cat.guideSlug);
    expect(article, `${cat.slug}: guide ${cat.guideSlug} is not a live article`).toBeTruthy();
    expect(table[cat.slug], `${cat.slug}: missing from categoryGuides.json`).toEqual({
      path: `/articles/${article!.slug}/`,
      title: article!.title,
      takeaways: article!.guide?.keyTakeaways ?? [],
    });
  }
});

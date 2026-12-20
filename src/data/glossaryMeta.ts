// Last full review of the glossary (all entries rewritten 18 Dec 2026).
// One source (glossaryMeta.json, also read by scripts/prerender.mjs) for the visible
// "Updated" date, the WebPage dateModified and the sitemap lastmod: bump it on revisions.
import meta from "./glossaryMeta.json";

export const GLOSSARY_UPDATED: string = meta.updated;

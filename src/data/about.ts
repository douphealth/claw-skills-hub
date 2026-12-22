// About page data. Copy lives in about.json, shared with scripts/prerender.mjs (/about/).
// Keep every statement checkable: no awards, credentials or numbers that are not on the site.
import about from "./about.json";

const SITE_URL = "https://openclaw-skillshub.com";
export const CONTACT_EMAIL = about.email;
export const founder = about.founder;
export const aboutMeta = about.meta;
export const aboutSections: { title: string; paragraphs: string[] }[] = about.sections;

export const aboutJsonLd = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  "@id": `${SITE_URL}/about/#webpage`,
  name: about.meta.title,
  url: `${SITE_URL}/about/`,
  description: about.meta.description,
  inLanguage: "en-US",
  dateModified: about.updated,
  isPartOf: { "@id": `${SITE_URL}/#website` },
  about: { "@id": `${SITE_URL}/#organization` },
  mainEntity: { "@id": `${SITE_URL}/#organization` },
};

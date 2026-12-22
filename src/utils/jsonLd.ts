import type { Skill } from "@/data/skills";
import type { Article } from "@/data/articles";
import type { Tutorial } from "@/data/tutorials";
import { skillUrl } from "@/lib/routeUrls";

const SITE_URL = "https://openclaw-skillshub.com";
/** Absolute canonical URL for a site path: page URLs end in "/" (the no-slash form 301s). */
const abs = (p: string) => `${SITE_URL}${/[.?#]/.test(p) || p.endsWith("/") ? p : `${p}/`}`;

/** The site's one Organization and WebSite: index.html declares them on every page; these refer to them by @id. */
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export function collectionPageJsonLd(
  name: string,
  description: string,
  url: string,
  numberOfItems: number
) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url: abs(url),
    numberOfItems,
    inLanguage: "en-US",
    isPartOf: { "@id": WEBSITE_ID },
  };
}

export function webPageJsonLd(
  name: string,
  description: string,
  url: string,
  dateModified?: string
) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name,
    description,
    url: abs(url),
    inLanguage: "en-US",
    isPartOf: { "@id": WEBSITE_ID },
    ...(dateModified && { dateModified }),
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["h1", ".tl-dr", "[data-speakable]"],
    },
  };
}

export function skillJsonLd(skill: Skill) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: skill.name,
    description: skill.description,
    applicationCategory: "DeveloperApplication",
    applicationSubCategory: "AI Agent Skill",
    operatingSystem: "Cross-platform (macOS, Linux, Windows WSL)",
    author: { "@type": "Person", name: skill.author },
    softwareVersion: skill.version,
    dateModified: skill.lastUpdated,
    url: skillUrl(skill.categorySlug, skill.slug),
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    },
    isPartOf: { "@id": WEBSITE_ID },
  };
}

export function faqJsonLd(faqs: { question: string; answer: string }[]) {
  if (!faqs.length) return undefined;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

/** A free tool that runs in the browser. */
export function webAppJsonLd(name: string, description: string, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name,
    description,
    url: abs(url),
    applicationCategory: "SecurityApplication",
    operatingSystem: "Any",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": ORGANIZATION_ID },
  };
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: abs(item.url),
    })),
  };
}

export function articleJsonLd(article: Article) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.metaDescription,
    datePublished: article.publishedDate,
    dateModified: article.updatedDate,
    wordCount: article.readTime ? parseInt(article.readTime) * 200 : undefined,
    inLanguage: "en-US",
    author: { "@type": "Organization", "@id": ORGANIZATION_ID, name: "OpenClaw Skills Hub", url: `${SITE_URL}/about/` },
    publisher: {
      "@id": ORGANIZATION_ID,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": abs(`/articles/${article.slug}`),
    },
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["h1", ".tl-dr", "[data-speakable]"],
    },
    isPartOf: { "@id": WEBSITE_ID },
  };
}

export function howToJsonLd(tutorial: Tutorial) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: tutorial.title,
    description: tutorial.metaDescription,
    totalTime: `PT${parseInt(tutorial.readTime || "10")}M`,
    step: tutorial.sections.map((section, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: section.heading,
      text: section.content.slice(0, 200),
    })),
  };
}

export function itemListJsonLd(items: { name: string; url: string; position: number }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    numberOfItems: items.length,
    itemListElement: items.map((item) => ({
      "@type": "ListItem",
      position: item.position,
      name: item.name,
      url: abs(item.url),
    })),
  };
}

export function definedTermJsonLd(term: string, definition: string, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    name: term,
    description: definition,
    url: abs(url),
    inDefinedTermSet: {
      "@type": "DefinedTermSet",
      name: "OpenClaw Glossary",
      url: `${SITE_URL}/glossary/`,
    },
  };
}

export function glossaryWebPageJsonLd(term: string, title: string, url: string, dateModified: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    url: abs(url),
    name: title,
    dateModified,
    about: { "@type": "DefinedTerm", name: term },
    isPartOf: { "@type": "WebSite", name: "OpenClaw Skills Hub", url: `${SITE_URL}/` },
  };
}

export function videoObjectJsonLd(
  videoId: string,
  name: string,
  articleTitle: string,
  uploadDate: string
) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name,
    description: `Video related to ${articleTitle}`,
    thumbnailUrl: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
    uploadDate,
    contentUrl: `https://www.youtube.com/watch?v=${videoId}`,
    embedUrl: `https://www.youtube.com/embed/${videoId}`,
  };
}

export function profilePageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Organization",
      name: "OpenClaw Skills Hub",
      url: SITE_URL,
      description: "Independent guides to OpenClaw skills: owner-specific install commands, ClawHub's security scans explained, and tutorials. Not affiliated with ClawHub.",
    },
  };
}

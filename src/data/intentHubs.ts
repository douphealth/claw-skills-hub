// Type-only: the homepage imports this file, and the skill catalogue must not ride along.
import type { Skill } from "./skills";
import mergedPages from "./mergedPages.json";

export interface IntentHub {
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  h1: string;
  directAnswer: string;
  keyFacts: string[];
  categoryFilters?: string[];
  skillSlugs?: string[];
  /** Guides to read next. Rendered on the page and in the prerendered HTML. */
  relatedLinks?: { label: string; path: string }[];
  bestFor: string;
  icon: string;
  faqs: { question: string; answer: string }[];
}

export const intentHubs: IntentHub[] = [
  {
    slug: "best-openclaw-skills-for-coding",
    title: "Best OpenClaw Skills for Coding",
    seoTitle: "Best OpenClaw Skills for Coding in 2026: Tested Picks by Workflow",
    metaDescription: "Discover the top 10 OpenClaw skills for coding — code generation, test automation, refactoring, and more. Verified picks with install commands.",
    h1: "Best OpenClaw Skills for Coding in 2026",
    directAnswer: "The best OpenClaw coding skills are Code Reviewer, Test Generator, and GPT Prompt Chainer. They automate code review, generate tests from specs, and chain complex dev workflows — all installable in one command via ClawHub.",
    keyFacts: [
      "10+ verified coding skills available",
      "One-command install via npx clawhub@latest",
      "Works with VS Code, JetBrains, and terminal workflows",
      "Compatible with macOS, Linux, and Windows WSL",
    ],
    categoryFilters: ["coding-agents", "ai-llms"],
    bestFor: "Developers who want to automate repetitive coding tasks, improve code quality, and accelerate development cycles.",
    icon: "Code2",
    faqs: [
      { question: "What are the best OpenClaw skills for coding?", answer: "The top picks are Code Reviewer (automated PR reviews), Test Generator (spec-to-test automation), GPT Prompt Chainer (multi-step AI workflows), and Prompt Optimizer (better AI outputs). All are verified and free to install." },
      { question: "Can OpenClaw skills replace my IDE?", answer: "No — they enhance your existing IDE. Skills integrate with VS Code, JetBrains, and terminal workflows to add AI-powered capabilities like code review, test generation, and refactoring." },
      { question: "Are coding skills safe to use on production code?", answer: "Not automatically. The labels on this site are not security audits. Read each skill's SKILL.md and scripts, check what it can access and where it sends data, and test it away from production code first." },
    ],
  },
  {
    slug: "best-openclaw-skills-for-productivity",
    title: "Best OpenClaw Skills for Productivity",
    seoTitle: "Best OpenClaw Skills for Productivity: Automate Tasks & Save Hours",
    metaDescription: "Top OpenClaw productivity skills for task management, calendar sync, note-taking, and workflow automation. Free, verified, one-click install.",
    h1: "Best OpenClaw Skills for Productivity",
    directAnswer: "The best OpenClaw productivity skills are Notion Sync, Calendar Manager, and Todoist Sync. They sync your notes, calendar and task list with OpenClaw so the agent can create, schedule and organize work for you.",
    keyFacts: [
      "14 productivity and note-taking skills listed below",
      "Integrates with Notion, Google Calendar, Outlook, Todoist, Slack, and more",
      "Most skills are verified and free to use",
    ],
    categoryFilters: ["productivity", "notes-pkm"],
    bestFor: "Knowledge workers, managers, and freelancers who want to automate repetitive tasks and streamline daily workflows.",
    icon: "ListChecks",
    faqs: [
      { question: "What OpenClaw skills help with productivity?", answer: "Top picks include Notion Sync (bi-directional Notion sync), Calendar Manager (Google Calendar and Outlook scheduling), Todoist Sync (AI task prioritization), and Slack Connector (messages and channels)." },
      { question: "Do productivity skills work with my existing tools?", answer: "Yes — most integrate with popular tools like Notion, Google Workspace, Todoist, Slack, and Microsoft 365 via official APIs." },
    ],
  },
  {
    slug: "best-openclaw-skills-for-beginners",
    title: "Best OpenClaw Skills for Beginners",
    seoTitle: "OpenClaw Skills for Beginners: Start Here (2026 Guide)",
    metaDescription: "New to OpenClaw? These 7 beginner-friendly skills are easy to install, well-documented, and verified safe. Perfect starting point.",
    h1: "OpenClaw Skills for Beginners: Where to Start",
    directAnswer: "Start with GPT Prompt Chainer, Deep Research, Browser Pilot, Notion Sync, and LLM Router. These five verified skills cover the most common AI agent use cases, have excellent documentation, and are safe to install on any system.",
    keyFacts: [
      "All recommended skills are security-verified",
      "Average setup time: under 2 minutes per skill",
      "No coding required for basic usage",
      "Works on macOS, Linux, and Windows WSL",
    ],
    skillSlugs: ["gpt-prompt-chainer", "deep-research", "browser-pilot", "notion-sync", "llm-router"],
    relatedLinks: [
      { label: "Getting started with OpenClaw skills", path: "/articles/getting-started-openclaw-skills-beginner/" },
      { label: "What are OpenClaw skills?", path: "/articles/what-are-openclaw-skills/" },
      { label: "What to check before installing a skill", path: "/articles/openclaw-skills-security/" },
    ],
    bestFor: "First-time OpenClaw users who want a safe, guided introduction to AI agent skills.",
    icon: "GraduationCap",
    faqs: [
      { question: "What is the easiest OpenClaw skill to start with?", answer: "GPT Prompt Chainer is the easiest to start with. Install it with one command, and it immediately lets you build multi-step AI workflows without any configuration." },
      { question: "Are beginner skills safe?", answer: "No skill is safe by default, and the labels on this site are not code audits. Before installing, read the skill's SKILL.md and any scripts it ships, and check which permissions it asks for." },
      { question: "Do I need to know how to code?", answer: "No. Most beginner skills work through natural language instructions. You describe what you want, and the skill handles the technical execution." },
    ],
  },
  {
    slug: "safe-openclaw-skills",
    title: "Safest OpenClaw Skills to Install",
    seoTitle: "Safer OpenClaw Skills: How to Choose and What to Check (2026)",
    metaDescription: "How to pick safer OpenClaw skills: what directory labels do and do not mean, which permissions to check, and how to read a skill before installing it.",
    h1: "Safer OpenClaw Skills: How to Choose Before You Install",
    directAnswer: "No OpenClaw skill is safe by default. The verified / community / unreviewed labels on this site are directory labels, not code audits. The safer choice is a skill whose SKILL.md and scripts you have read, that asks only for the permissions its job needs, and that you have tried in a sandbox first.",
    keyFacts: [
      "Directory labels are not security audits",
      "Read the SKILL.md and any bundled scripts before installing",
      "Be most careful with skills that run shell commands, read files or call the network",
      "Try new skills in a sandbox or throwaway environment first",
    ],
    relatedLinks: [
      { label: "What to check before installing a skill", path: "/articles/openclaw-skills-security/" },
      { label: "Are OpenClaw skills safe?", path: "/articles/openclaw-skills-security/" },
      { label: "OpenClaw security audit checklist", path: "/articles/security-audit-checklist-openclaw-skills/" },
      { label: "How we check skills (sources and limits)", path: "/methodology/" },
    ],
    bestFor: "Developers and teams who want a repeatable check before installing third-party skills.",
    icon: "ShieldCheck",
    faqs: [
      { question: "How do I know if an OpenClaw skill is safe?", answer: "You can't tell from a label alone. Read the skill's SKILL.md and any scripts it ships, check which tools and permissions it requests, and test it in a sandbox before giving it real data or credentials." },
      { question: "Does this site audit skills?", answer: "No. Where we show security results they are ClawHub's own scan results, and older directory labels are not a review of a skill's code. The methodology page explains what we check and what we don't." },
      { question: "Can I audit skills myself?", answer: "Yes. Every skill's SKILL.md file is open-source. Review the permissions section, check which tools it requests, and test in a sandbox before using in production." },
    ],
  },
  {
    slug: "best-openclaw-skills-for-research",
    title: "Best OpenClaw Skills for Research",
    seoTitle: "Best OpenClaw Skills for Research & Knowledge Synthesis (2026)",
    metaDescription: "Top OpenClaw research skills for deep web search, academic analysis, and knowledge synthesis. Verified, free, instant install.",
    h1: "Best OpenClaw Skills for Research & Knowledge Synthesis",
    directAnswer: "The best research skills are Deep Research (multi-source synthesis), Academic Search (Google Scholar, arXiv, PubMed and Semantic Scholar), and Web Scraper Pro (structured data extraction). Together they cover web, academic and data-extraction research.",
    keyFacts: [
      "8 research-focused skills listed below",
      "Academic, web, and data extraction workflows covered",
    ],
    categoryFilters: ["search-research"],
    bestFor: "Researchers, analysts, journalists, and students who need to gather and synthesize information from multiple sources quickly.",
    icon: "Search",
    faqs: [
      { question: "Can OpenClaw skills replace manual research?", answer: "They can speed up gathering and summarizing sources, but they do not replace checking them. Verify important findings against the original sources before relying on them." },
      { question: "Do research skills work with academic databases?", answer: "Academic Search covers Google Scholar, arXiv, PubMed, and Semantic Scholar. ArXiv Explorer focuses on arXiv papers, and Web Scraper Pro can extract data from publicly accessible pages." },
    ],
  },
  {
    slug: "best-openclaw-skills-for-marketing",
    title: "Best OpenClaw Skills for Marketing",
    seoTitle: "Best OpenClaw Skills for Marketing & Sales in 2026",
    metaDescription: "Top OpenClaw marketing skills for SEO, email campaigns, social media, and sales pipelines. AI-powered automation for growth teams.",
    h1: "Best OpenClaw Skills for Marketing & Sales",
    directAnswer: "The best marketing skills are SEO Optimizer (on-page and technical SEO audits), Email Campaign (AI-written campaigns with A/B testing), Social Media Manager (multi-platform posting via Postiz), and Lead Scorer (AI lead qualification).",
    keyFacts: [
      "6 marketing and sales skills listed below",
      "Covers SEO, email, social media, and lead management",
      "Integrates with HubSpot, Salesforce, Pipedrive, Google Analytics 4, and Postiz",
      "Most skills are verified or community-reviewed",
    ],
    categoryFilters: ["marketing-sales"],
    bestFor: "Marketing teams, growth hackers, solopreneurs, and sales teams who want to automate campaigns and scale outreach.",
    icon: "Megaphone",
    faqs: [
      { question: "Can OpenClaw skills help with SEO?", answer: "Yes. SEO Optimizer handles keyword research, content scoring, and technical SEO audits, and GA4 Analytics lets you query Google Analytics 4 in plain language. Combined with Deep Research, you can speed up competitor and content-gap research." },
      { question: "Do marketing skills integrate with my CRM?", answer: "CRM Connector works with HubSpot, Salesforce, and Pipedrive, and Lead Scorer prioritizes the leads you pull in. Email Campaign designs, sends, and analyzes campaigns." },
    ],
  },
];

/** Hubs still served as pages. All six were merged into their articles (thin duplicates, see mergedPages.json). */
export const liveIntentHubs = intentHubs.filter((h) => !(`/use-cases/${h.slug}/` in mergedPages));

/** Where a hub's URL now lives: its own page, or the article it was merged into. */
export const hubPath = (h: IntentHub): string => (mergedPages as Record<string, string>)[`/use-cases/${h.slug}/`] ?? `/use-cases/${h.slug}/`;

export function getHubBySlug(slug: string): IntentHub | undefined {
  return intentHubs.find((h) => h.slug === slug);
}

export function getHubSkills(hub: IntentHub, skills: Skill[]): Skill[] {
  if (hub.skillSlugs?.length) {
    return hub.skillSlugs.map((s) => skills.find((sk) => sk.slug === s)).filter(Boolean) as Skill[];
  }
  if (hub.categoryFilters?.length) {
    return skills.filter((s) => hub.categoryFilters!.includes(s.categorySlug));
  }
  return [];
}

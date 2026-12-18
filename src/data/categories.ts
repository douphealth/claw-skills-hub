// Skill categories: kept apart from skills.ts so the header, footer and homepage don't load the skill catalogue.
export interface Category {
  name: string;
  slug: string;
  count: number;
  icon: string;
  color: string;
  description: string;
  /** Slug of the reviewed guide article for this category (see categoryGuides.json). */
  guideSlug?: string;
}

export const categories: Category[] = [
  { name: "AI & LLMs", slug: "ai-llms", count: 287, icon: "Brain", color: "174 100% 45%", description: "Skills for integrating large language models, prompt engineering, and AI-powered automation into your workflows.", guideSlug: "best-ai-llm-skills-openclaw" },
  { name: "Search & Research", slug: "search-research", count: 253, icon: "Search", color: "200 90% 50%", description: "Deep research, web scraping, academic search, and knowledge synthesis skills.", guideSlug: "best-search-research-skills-openclaw" },
  { name: "Web & Frontend Dev", slug: "web-frontend", count: 202, icon: "Globe", color: "260 80% 60%", description: "Build, deploy, and manage web applications with frontend framework integrations.", guideSlug: "best-web-frontend-skills-openclaw" },
  { name: "DevOps & Cloud", slug: "devops-cloud", count: 212, icon: "Cloud", color: "30 95% 55%", description: "Infrastructure management, CI/CD, container orchestration, and cloud provider skills.", guideSlug: "best-devops-cloud-skills-openclaw" },
  { name: "Browser & Automation", slug: "browser-automation", count: 139, icon: "Monitor", color: "340 80% 55%", description: "Browser control, web scraping, form filling, and UI testing automation.", guideSlug: "best-browser-automation-skills-openclaw" },
  { name: "Productivity & Tasks", slug: "productivity", count: 135, icon: "ListChecks", color: "140 70% 45%", description: "Task management, calendar sync, note-taking, and workflow optimization skills.", guideSlug: "best-productivity-skills-openclaw" },
  { name: "Marketing & Sales", slug: "marketing-sales", count: 143, icon: "Megaphone", color: "50 90% 55%", description: "Email campaigns, social media management, analytics, and sales pipeline skills.", guideSlug: "best-marketing-sales-skills-openclaw" },
  { name: "Coding Agents & IDEs", slug: "coding-agents", count: 133, icon: "Code2", color: "210 90% 55%", description: "Code generation, refactoring, IDE integrations, and developer tooling skills.", guideSlug: "best-openclaw-skills-coding-devops" },
  { name: "Notes & PKM", slug: "notes-pkm", count: 100, icon: "BookOpen", color: "280 70% 55%", description: "Personal knowledge management, note-taking apps, and second brain tools.", guideSlug: "best-notes-pkm-skills-openclaw" },
  { name: "Health & Fitness", slug: "health-fitness", count: 55, icon: "HeartPulse", color: "0 80% 55%", description: "Health tracking, workout planning, nutrition analysis, and wellness automation.", guideSlug: "best-health-fitness-skills-openclaw" },
];

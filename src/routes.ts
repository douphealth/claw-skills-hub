import { lazyWithPreload } from "@/lib/lazyWithPreload";

// Every route is its own chunk; the prerendered HTML modulepreloads the chunk its page needs.
export const Index = lazyWithPreload(() => import("./pages/Index"));
export const NotFound = lazyWithPreload(() => import("./pages/NotFound"));
export const SkillsDirectory = lazyWithPreload(() => import("./pages/SkillsDirectory"));
export const CategoryLanding = lazyWithPreload(() => import("./pages/CategoryLanding"));
export const SkillDetail = lazyWithPreload(() => import("./pages/SkillDetail"));
export const SkillChecker = lazyWithPreload(() => import("./pages/SkillChecker"));
export const SkillCompare = lazyWithPreload(() => import("./pages/SkillCompare"));
export const ArticlesIndex = lazyWithPreload(() => import("./pages/ArticlesIndex"));
export const ArticlePage = lazyWithPreload(() => import("./pages/ArticlePage"));
export const TutorialsIndex = lazyWithPreload(() => import("./pages/TutorialsIndex"));
export const TutorialPage = lazyWithPreload(() => import("./pages/TutorialPage"));
export const GlossaryIndex = lazyWithPreload(() => import("./pages/GlossaryIndex"));
export const GlossaryPage = lazyWithPreload(() => import("./pages/GlossaryPage"));
export const Privacy = lazyWithPreload(() => import("./pages/Privacy"));
export const Terms = lazyWithPreload(() => import("./pages/Terms"));
export const InstallCenter = lazyWithPreload(() => import("./pages/InstallCenter"));
export const Versions = lazyWithPreload(() => import("./pages/Versions"));
export const IntentHubPage = lazyWithPreload(() => import("./pages/IntentHubPage"));
export const Methodology = lazyWithPreload(() => import("./pages/Methodology"));
export const About = lazyWithPreload(() => import("./pages/About"));
export const ProBundle = lazyWithPreload(() => import("./pages/ProBundle"));
export const ProBundleAccess = lazyWithPreload(() => import("./pages/ProBundleAccess"));

type Preload = (m: RegExpMatchArray) => Promise<unknown>;
// Keep in step with the <Routes> in App.tsx (paths here allow an optional trailing slash).
const ROUTES: [RegExp, Preload][] = [
  [/^\/$/, () => Index.preload()],
  [/^\/skills\/?$/, () => SkillsDirectory.preload()],
  [/^\/check\/?$/, () => SkillChecker.preload()],
  [/^\/skills\/compare\/?$/, () => SkillCompare.preload()],
  [/^\/skills\/[^/]+\/?$/, () => CategoryLanding.preload()],
  [/^\/skills\/[^/]+\/[^/]+\/?$/, () => SkillDetail.preload()],
  [/^\/articles\/?$/, () => ArticlesIndex.preload()],
  [/^\/articles\/([^/]+)\/?$/, (m) => Promise.all([ArticlePage.preload(), import("@/data/articleLoader").then((l) => l.preloadArticle(m[1]))])],
  [/^\/tutorials\/?$/, () => TutorialsIndex.preload()],
  [/^\/tutorials\/[^/]+\/?$/, () => TutorialPage.preload()],
  [/^\/glossary\/?$/, () => GlossaryIndex.preload()],
  [/^\/glossary\/([^/]+)\/?$/, (m) => Promise.all([GlossaryPage.preload(), import("@/data/glossaryLoader").then((l) => l.preloadGlossaryEntry(m[1]))])],
  [/^\/install\/?$/, () => InstallCenter.preload()],
  [/^\/versions\/?$/, () => Versions.preload()],
  [/^\/use-cases\/[^/]+\/?$/, () => IntentHubPage.preload()],
  [/^\/(trust-)?methodology\/?$/, () => Methodology.preload()],
  [/^\/about\/?$/, () => About.preload()],
  [/^\/pro-bundle\/?$/, () => ProBundle.preload()],
  [/^\/pro-bundle\/(success|restore)\/?$/, () => ProBundleAccess.preload()],
  [/^\/privacy\/?$/, () => Privacy.preload()],
  [/^\/terms\/?$/, () => Terms.preload()],
];

/** True for paths the app renders itself (not files such as /llms.txt or /sitemap.xml). */
export const isAppRoute = (path: string) => ROUTES.some(([re]) => re.test(path));

const started = new Set<string>();

/** Loads the code and data for the page at `path`. Resolves when they are in memory; never rejects. */
export function loadRoute(path: string): Promise<void> {
  for (const [re, load] of ROUTES) {
    const m = path.match(re);
    if (m) return load(m).then(() => undefined, () => undefined);
  }
  return Promise.resolve();
}

/** Starts loading the code and data for the page at `path` (once per path). Never rejects. */
export function prefetchRoute(path: string): void {
  if (started.has(path)) return;
  started.add(path);
  for (const [re, load] of ROUTES) {
    const m = path.match(re);
    if (m) {
      load(m).catch(() => started.delete(path));
      return;
    }
  }
}

/**
 * Prefetches a page when the reader shows intent to open it: pointer over a link, touch start or
 * keyboard focus. By the time the click lands, the page's code and text are usually in memory.
 */
export function prefetchOnIntent(): () => void {
  const onIntent = (e: Event) => {
    const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
    if (!a || a.target === "_blank" || a.origin !== window.location.origin) return;
    if (a.pathname === window.location.pathname) return;
    prefetchRoute(a.pathname);
  };
  const opts = { passive: true, capture: true } as const;
  document.addEventListener("pointerover", onIntent, opts);
  document.addEventListener("touchstart", onIntent, opts);
  document.addEventListener("focusin", onIntent, opts);
  return () => {
    document.removeEventListener("pointerover", onIntent, opts);
    document.removeEventListener("touchstart", onIntent, opts);
    document.removeEventListener("focusin", onIntent, opts);
  };
}

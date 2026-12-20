import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { LazyMotion, type FeatureBundle } from "framer-motion";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import ErrorBoundary from "@/components/ErrorBoundary";
import NavigationManager from "@/components/NavigationManager";
import {
  Index, NotFound, SkillsDirectory, CategoryLanding, SkillDetail, SkillCompare, ArticlesIndex, ArticlePage,
  TutorialsIndex, TutorialPage, GlossaryIndex, GlossaryPage, Privacy, Terms, InstallCenter, Versions,
  IntentHubPage, Methodology, About, ProBundle, ProBundleAccess, prefetchOnIntent,
} from "@/routes";


// Lazy load all other routes for code splitting
// The assistant button is not needed for first paint.
const ChatWidget = lazy(() => import("@/components/ChatWidget"));
// Only the newsletter form shows toasts; the toaster loads after first paint.
const Sonner = lazy(() => import("@/components/ui/sonner").then((m) => ({ default: m.Toaster })));
// Animation features load after first paint; content renders without waiting for them.
const loadMotionFeatures = () => import("@/lib/motionFeatures").then((m) => m.default);


// The crawler-ready HTML the server sent for this URL (captured in main.tsx before React mounts).
// While the first route chunk loads, keep showing it instead of a blank spinner.
const initialPath = typeof window !== "undefined" ? window.location.pathname : "";
const PageLoader = () =>
  typeof window !== "undefined" && window.__PRERENDERED__ && window.location.pathname === initialPath ? (
    <div className="prerendered-content" dangerouslySetInnerHTML={{ __html: window.__PRERENDERED__ }} />
  ) : (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

/** Renders its children only after the first client render, so server HTML and hydration match. */
const AfterMount = ({ children }: { children: ReactNode }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? <>{children}</> : null;
};

/** The whole site below the router. Rendered by BrowserRouter here and by StaticRouter in src/entry-server.tsx. */
export const AppContent = ({ motionFeatures }: { motionFeatures?: FeatureBundle }) => {
  useEffect(prefetchOnIntent, []);
  return (
    // `m` components + async domAnimation instead of `motion`: same animations, less JS up front.
    // When hydrating, main.tsx passes the features already loaded: loading them later would update
    // LazyMotion's context above server-rendered sections that have not hydrated yet, and React would
    // discard their HTML (error #421).
    <LazyMotion features={motionFeatures ?? loadMotionFeatures}>
      <AfterMount>
        <Suspense fallback={null}>
          <Sonner />
        </Suspense>
      </AfterMount>
      <ErrorBoundary>
        <NavigationManager />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/skills" element={<SkillsDirectory />} />
            <Route path="/skills/compare" element={<SkillCompare />} />
            <Route path="/skills/:categorySlug" element={<CategoryLanding />} />
            <Route path="/skills/:categorySlug/:skillSlug" element={<SkillDetail />} />
            <Route path="/articles" element={<ArticlesIndex />} />
            <Route path="/articles/:articleSlug" element={<ArticlePage />} />
            <Route path="/tutorials" element={<TutorialsIndex />} />
            <Route path="/tutorials/:tutorialSlug" element={<TutorialPage />} />
            <Route path="/glossary" element={<GlossaryIndex />} />
            <Route path="/glossary/:glossarySlug" element={<GlossaryPage />} />
            <Route path="/install" element={<InstallCenter />} />
            <Route path="/versions" element={<Versions />} />
            <Route path="/use-cases/:hubSlug" element={<IntentHubPage />} />
            <Route path="/methodology" element={<Methodology />} />
            <Route path="/trust-methodology" element={<Methodology />} />
            <Route path="/about" element={<About />} />
            <Route path="/pro-bundle" element={<ProBundle />} />
            <Route path="/pro-bundle/success" element={<ProBundleAccess mode="success" />} />
            <Route path="/pro-bundle/restore" element={<ProBundleAccess mode="restore" />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/index" element={<Navigate to="/" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
        <AfterMount>
          <Suspense fallback={null}>
            <ChatWidget />
          </Suspense>
        </AfterMount>
      </ErrorBoundary>
    </LazyMotion>
  );
};

const App = ({ motionFeatures }: { motionFeatures?: FeatureBundle }) => (
  <BrowserRouter>
    <AppContent motionFeatures={motionFeatures} />
  </BrowserRouter>
);

export default App;

import { lazy, Suspense, useEffect } from "react";
import { LazyMotion } from "framer-motion";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import ErrorBoundary from "@/components/ErrorBoundary";
import NavigationManager from "@/components/NavigationManager";
import {
  Index, NotFound, SkillsDirectory, CategoryLanding, SkillDetail, SkillCompare, ArticlesIndex, ArticlePage,
  TutorialsIndex, TutorialPage, GlossaryIndex, GlossaryPage, Privacy, Terms, InstallCenter, Versions,
  IntentHubPage, Methodology, ProBundle, ProBundleAccess, prefetchOnIntent,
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
  window.__PRERENDERED__ && window.location.pathname === initialPath ? (
    <div className="prerendered-content" dangerouslySetInnerHTML={{ __html: window.__PRERENDERED__ }} />
  ) : (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

const App = () => {
  useEffect(prefetchOnIntent, []);
  return (
    // `m` components + async domAnimation instead of `motion`: same animations, less JS up front.
    <LazyMotion features={loadMotionFeatures}>
        <Suspense fallback={null}>
          <Sonner />
        </Suspense>
        <ErrorBoundary>
          <BrowserRouter>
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
                <Route path="/pro-bundle" element={<ProBundle />} />
                <Route path="/pro-bundle/success" element={<ProBundleAccess mode="success" />} />
                <Route path="/pro-bundle/restore" element={<ProBundleAccess mode="restore" />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/index" element={<Navigate to="/" replace />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
            <Suspense fallback={null}>
              <ChatWidget />
            </Suspense>
          </BrowserRouter>
        </ErrorBoundary>
    </LazyMotion>
  );
};

export default App;

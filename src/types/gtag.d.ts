// Google Analytics gtag.js is loaded in index.html; calls are optional (window.gtag?.(...)).
export {};
declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    /** Prerendered page HTML, captured before React mounts (main.tsx). */
    __PRERENDERED__?: string;
  }
}

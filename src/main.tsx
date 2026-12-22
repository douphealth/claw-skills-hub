import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.tsx";
import { loadRoute } from "./routes";
import "./index.css";

const CHUNK_RELOAD_FLAG = "__clawskills_chunk_reload__";
const CHUNK_ERROR_REGEX =
  /Failed to fetch dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk\s+\d+\s+failed/i;

const recoverFromChunkError = (message: string) => {
  const alreadyReloaded = window.sessionStorage.getItem(CHUNK_RELOAD_FLAG) === "1";
  if (alreadyReloaded) {
    console.error("Chunk load failed after retry:", message);
    return;
  }

  window.sessionStorage.setItem(CHUNK_RELOAD_FLAG, "1");
  const url = new URL(window.location.href);
  url.searchParams.set("_v", Date.now().toString());
  window.location.replace(url.toString());
};

window.addEventListener(
  "error",
  (event) => {
    const message = event.error instanceof Error ? event.error.message : String(event.message || "");
    if (CHUNK_ERROR_REGEX.test(message)) recoverFromChunkError(message);
  },
  true,
);

window.addEventListener("unhandledrejection", (event) => {
  const reason = event.reason;
  const message = reason instanceof Error ? reason.message : String(reason || "");
  if (CHUNK_ERROR_REGEX.test(message)) recoverFromChunkError(message);
});

window.sessionStorage.removeItem(CHUNK_RELOAD_FLAG);

// AI agents in the browser (WebMCP): offer the site's read-only tools where the browser supports them.
const { modelContext } = document as Document & { modelContext?: Parameters<typeof import("./agent/webmcp").registerWebMcpTools>[0] };
if (modelContext) {
  const ready = import("./agent/webmcp").then((m) => m.registerWebMcpTools(modelContext)).catch(() => undefined);
  modelContext.waitForToolsUntil?.(ready);
}

const root = document.getElementById("root")!;
if (root.hasAttribute("data-ssr")) {
  // The page was rendered by React at build time (scripts/ssr-inject.mjs) and is already on screen.
  // Load the route's code and data and the animation features first (all modulepreloaded), so
  // hydration reuses that DOM in one pass instead of suspending and rebuilding parts of it.
  Promise.all([
    loadRoute(window.location.pathname),
    import("./lib/motionFeatures").then((m) => m.default, () => undefined),
  ]).then(([, motionFeatures]) => hydrateRoot(root, <App motionFeatures={motionFeatures} />));
} else {
  // Keep the prerendered page so the first <Suspense> fallback can show it (see PageLoader in App.tsx).
  window.__PRERENDERED__ = root.querySelector(".prerendered-content")?.innerHTML;
  createRoot(root).render(<App />);
}

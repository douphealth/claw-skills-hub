// Build-time renderer: scripts/ssr-inject.mjs renders every prerendered page with the real React tree,
// so the browser hydrates that HTML (src/main.tsx) instead of throwing it away and rebuilding the page.
import { Writable } from "node:stream";
import { renderToPipeableStream } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { AppContent } from "./App";

/** Full HTML of the page at `url`, with every lazy route chunk and data chunk resolved. */
export function render(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    let html = "";
    let error: unknown;
    const sink = new Writable({
      write(chunk, _enc, cb) {
        html += chunk.toString();
        cb();
      },
      final(cb) {
        if (error) reject(error);
        else resolve(html);
        cb();
      },
    });
    const stream = renderToPipeableStream(
      <StaticRouter location={url}>
        <AppContent />
      </StaticRouter>,
      {
        onAllReady: () => stream.pipe(sink),
        onShellError: reject,
        onError: (e) => {
          error = e;
        },
      },
    );
  });
}

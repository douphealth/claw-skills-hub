/**
 * Inlines the CSS rules each prerendered page uses and loads the full stylesheet without
 * blocking first paint (beasties, the maintained critters fork). Runs after prerender.mjs.
 * Rules for React-only UI (menus, dialogs) arrive with the async stylesheet, which is far
 * smaller than the JS that renders that UI, so it is in place first.
 */
import Beasties from "beasties";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist");

const htmlFiles = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "assets" ? [] : htmlFiles(p);
    return e.name.endsWith(".html") ? [p] : [];
  });

const beasties = new Beasties({
  path: DIST,
  publicPath: "/",
  preload: "media", // <link media="print" onload="this.media='all'"> + <noscript> fallback
  pruneSource: false, // the shared stylesheet stays whole and cached across pages
  inlineFonts: false,
  preloadFonts: false,
  reduceInlineStyles: false,
  logLevel: "warn",
});

let done = 0;
let inlined = 0;
for (const file of htmlFiles(DIST)) {
  const html = fs.readFileSync(file, "utf8");
  if (!html.includes('rel="stylesheet"')) continue;
  const out = await beasties.process(html);
  if (!out.includes("<style")) throw new Error(`no critical CSS inlined: ${path.relative(DIST, file)}`);
  inlined += out.length - html.length;
  fs.writeFileSync(file, out);
  done++;
}
console.log(`critical CSS inlined in ${done} pages (avg +${Math.round(inlined / Math.max(done, 1) / 1024)} KB raw HTML)`);

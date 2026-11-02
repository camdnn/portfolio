// Reads the static HTML that `next build` prerenders for each route.
// This is the single test seam for the site: assert only on what a reviewer
// or assistive technology would observe in the shipped HTML.
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const APP_DIR = join(import.meta.dirname, "..", ".next", "server", "app");

/** Prerendered routes under test. Later tickets add `/work/<slug>` here. */
export const ROUTES = ["/"];

export function readPage(route) {
  const file = join(APP_DIR, route === "/" ? "index.html" : `${route}.html`);
  if (!existsSync(file)) {
    throw new Error(`No prerendered HTML for ${route} at ${file}. Run \`npm run build\` first.`);
  }
  return readFileSync(file, "utf8");
}

/** Number of opening tags named `tag` in `html`. */
export function countTags(html, tag) {
  return html.match(new RegExp(`<${tag}[\\s>]`, "gi"))?.length ?? 0;
}

/** Opening tag of the first focusable element (link, button or form control) in <body>. */
export function firstFocusable(html) {
  const body = html.slice(html.search(/<body[\s>]/i));
  return body.match(/<(a\s[^>]*href|button|input|select|textarea)[^>]*>/i)?.[0];
}

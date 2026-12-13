// Reads the static HTML that `next build` prerenders for each route.
// This is the single test seam for the site: assert only on what a reviewer
// or assistive technology would observe in the shipped HTML.
// One exception: tests/ui-rules.test.mjs also reads source (globals.css tokens, and
// classes in branches the server never renders), because the shipped output can't show them.
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const NEXT_DIR = join(import.meta.dirname, "..", ".next");
const APP_DIR = join(NEXT_DIR, "server", "app");

/** Every prerendered Case Study route, `/work/<slug>`. */
export const CASE_STUDY_ROUTES = existsSync(join(APP_DIR, "work"))
  ? readdirSync(join(APP_DIR, "work"))
      .filter((f) => f.endsWith(".html"))
      .map((f) => `/work/${f.slice(0, -".html".length)}`)
  : [];

/** Prerendered routes under test. */
export const ROUTES = ["/", ...CASE_STUDY_ROUTES];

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

/** Text content of an HTML fragment, tags stripped and whitespace collapsed. */
export function textOf(html) {
  return html
    .replace(/<(script|style)[\s>][\s\S]*?<\/\1>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

/** Every `<a>` in `html` as { attrs, href, text }, where `text` is its accessible text. */
export function anchors(html) {
  return [...html.matchAll(/<a\s([^>]*)>([\s\S]*?)<\/a>/gi)].map(([, attrs, inner]) => ({
    attrs,
    href: attrs.match(/href="([^"]*)"/)?.[1],
    text: attrs.match(/aria-label="([^"]*)"/)?.[1] ?? textOf(inner),
  }));
}

/** The redirects `next build` compiled from next.config, as { source, destination, statusCode }. */
export function redirects() {
  return JSON.parse(readFileSync(join(NEXT_DIR, "routes-manifest.json"), "utf8")).redirects;
}

/** Every class name used in `html`'s class attributes. */
export function classNames(html) {
  return [...html.matchAll(/\sclass="([^"]*)"/gi)].flatMap(([, value]) => value.split(/\s+/).filter(Boolean));
}

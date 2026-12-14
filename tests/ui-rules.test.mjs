// The visual design rules in docs/ui-rules.md. Tokens are checked in the source
// stylesheet (the build lowers OKLCH to hex fallbacks); classes in the shipped HTML.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ROUTES, readPage, classNames, anchors } from "./build-output.mjs";

const GLOBALS_CSS = readFileSync(join(import.meta.dirname, "..", "src", "app", "globals.css"), "utf8");

const TOKENS = ["bg", "surface", "chip", "line", "fg", "muted", "accent", "media"];

test("every color token is defined in OKLCH, in both themes", () => {
  const css = GLOBALS_CSS;
  for (const token of TOKENS) {
    const values = [...css.matchAll(new RegExp(`--${token}:([^;}]+)`, "g"))].map(([, v]) => v.trim());
    assert.ok(values.length >= 2, `--${token} is not defined for both themes`);
    for (const value of values) assert.match(value, /^oklch\(/, `--${token}: ${value} is not OKLCH`);
  }
});

test("borders are black (light) or white (dark) alpha, so they blend into any surface", () => {
  const values = [...GLOBALS_CSS.matchAll(/--line:([^;]+);/g)].map(([, v]) => v.trim());
  assert.ok(values.length >= 2);
  for (const value of values) assert.match(value, /^oklch\((0|100)% 0 0 \/ 0?\.\d+\)$/, `--line: ${value}`);
});

test("the site loads at most two font families", () => {
  const layout = readFileSync(join(import.meta.dirname, "..", "src", "app", "layout.tsx"), "utf8");
  const fonts = [...layout.matchAll(/import \{([^}]*)\} from "next\/font\/[a-z]+"/g)].flatMap(([, names]) => names.split(",").map((n) => n.trim()).filter(Boolean));
  assert.ok(fonts.length >= 1 && fonts.length <= 2, `loads ${fonts.join(", ")}`);
});

/** Every shipped route, plus the 404 page. */
const PAGES = [...ROUTES, "/_not-found"];

/** A utility with its variant prefixes (`md:`, `hover:`) and `!`/`-` stripped. */
const utility = (cls) => cls.split(":").at(-1).replace(/^!?-?/, "");

/** Each checkable rule as the utilities that break it. Shared by the shipped-HTML and source checks. */
const CLASS_RULES = [
  {
    rule: "uses color tokens, never hard-coded colors",
    breaks: (u) =>
      /^(bg|text|border|ring|from|via|to|fill|stroke|decoration|outline|divide|shadow)-(black|white|(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d+)(\/\d+)?$|-\[#/.test(u),
  },
  {
    rule: "spaces and sizes only on the 4/8/12/16/24/32/48/64px scale",
    breaks: (u) =>
      /^(p[xytrblse]?|m[xytrblse]?|gap(-[xy])?|space-[xy]|inset(-[xy])?|top|right|bottom|left|scroll-m[xytrbl]?|size|(min-|max-)?[wh])-(\d+(\.\d+)?|\[.*\]|px)$/.test(u) &&
      !/-(0|1|2|3|4|6|8|12|16)$/.test(u),
  },
  {
    rule: "rounds corners only on the 4/8/12/16px scale",
    breaks: (u) => /^rounded(-|$)/.test(u) && !/^rounded(-[trblse]{1,2})?(-(none|sm|lg|xl|2xl))?$/.test(u),
  },
  {
    rule: "uses four text sizes: 14, 16, 20 and 48px (36px on mobile)",
    breaks: (u) => /^text-(xs|sm|base|lg|[0-9]?xl|\[)/.test(u) && !/^text-(sm|base|xl|4xl|5xl)$/.test(u),
  },
  { rule: "sizes full-height sections with dvh, never vh", breaks: (u) => /(^|-)screen$|\d+vh\b/.test(u) },
];

for (const route of PAGES) {
  for (const { rule, breaks } of CLASS_RULES) {
    test(`${route} ${rule}`, () => {
      assert.deepEqual(classNames(readPage(route)).map(utility).filter(breaks), []);
    });
  }

  test(`${route} has no inline style that hard-codes a color or uses vh`, () => {
    const styles = [...readPage(route).matchAll(/\sstyle="([^"]*)"/gi)].map(([, v]) => v).join(";");
    assert.doesNotMatch(styles, /#[0-9a-f]{3,8}\b|rgb|hsl|\d+vh\b/i);
  });

  test(`${route} sizes icons at 16px, with strokes matched to the weight of their text`, () => {
    const html = readPage(route);
    for (const [svg] of html.matchAll(/<svg\s[^>]*>/gi)) assert.match(svg, /class="[^"]*\bsize-4\b/, svg);
    // A stroked icon that leads a link, button or label: 1.75 beside medium text, 2 beside semibold.
    const STROKE = { medium: "1.75", semibold: "2" };
    for (const [, cls, svg] of html.matchAll(/<(?:a|button|span)\s[^>]*class="([^"]*)"[^>]*>\s*(<svg\s[^>]*>)/gi)) {
      const weight = cls.match(/\bfont-(medium|semibold)\b/)?.[1];
      if (!weight || !/stroke="currentColor"/.test(svg)) continue;
      assert.match(svg, new RegExp(`stroke-width="${STROKE[weight].replace(".", "\\.")}"`), `${weight} text: ${svg}`);
    }
  });
}

// The shipped HTML only shows what the server renders. Classes in branches that appear
// after a click (the playing video, its error state) are checked in the source instead.
const SRC_DIR = join(import.meta.dirname, "..", "src");
const SOURCES = readdirSync(SRC_DIR, { recursive: true })
  .filter((f) => /\.(tsx?|mjs)$/.test(f) && !f.startsWith("content"))
  .map((f) => [f, readFileSync(join(SRC_DIR, f), "utf8")]);

/** Every whitespace-separated word inside a string or template literal in `code`. */
const literalWords = (code) =>
  [...code.matchAll(/"([^"\n]*)"|`([^`]*)`/g)].flatMap(([, quoted, template]) =>
    (quoted ?? template.replace(/\$\{[^}]*\}/g, " ")).split(/\s+/).filter(Boolean),
  );

for (const [file, code] of SOURCES) {
  test(`src/${file} only uses classes that follow the UI rules`, () => {
    const words = literalWords(code).map(utility);
    for (const { rule, breaks } of CLASS_RULES) assert.deepEqual(words.filter(breaks), [], rule);
  });
}

/** Elements in `html` using the accent in any utility: text, background, border, ring, decoration… (focus rings use the token in CSS, not a class). */
const accents = (html) => classNames(html).filter((c) => /-accent(\/\d+)?$/.test(utility(c))).length;

/** The outer HTML of every `<tag>` in `html` whose attributes match `attrs` (non-nesting tags only). */
const elements = (html, tag, attrs = "") =>
  [...html.matchAll(new RegExp(`<${tag}\\s[^>]*${attrs}[^>]*>[\\s\\S]*?</${tag}>`, "gi"))].map(([m]) => m);

test("the landing, each Selected Work card and Contact each have exactly one accent action", () => {
  const html = readPage("/");
  const [intro] = elements(html, "section", 'id="intro"');
  const [contact] = elements(html, "section", 'id="contact"');
  const cards = elements(html, "article");
  assert.ok(cards.length >= 3);
  for (const area of [intro, contact, ...cards]) assert.equal(accents(area), 1);
});

test("Other work, the header and the footer use no accent", () => {
  const html = readPage("/");
  for (const area of [...elements(html, "section", 'id="other-work"'), ...elements(html, "header"), ...elements(html, "footer")]) {
    assert.equal(accents(area), 0);
  }
});

for (const route of ROUTES.filter((r) => r.startsWith("/work/"))) {
  test(`${route} has one accent action: View Source in its header`, () => {
    const [article] = elements(readPage(route), "article");
    const [header] = elements(article, "header");
    assert.equal(accents(header), 1);
    assert.match(header, /text-accent[^>]*>[\s\S]*?View Source/);
    assert.equal(accents(article), 1);
  });
}

test("the 404 page is designed: a heading and a way back to Selected Work", () => {
  const html = readPage("/_not-found");
  assert.match(html, /<h1[^>]*>Page not found<\/h1>/);
  assert.ok(anchors(html).some(({ href, text }) => href === "/#work" && text === "Back to Selected Work"));
  assert.equal(accents(elements(html, "main")[0]), 1);
});

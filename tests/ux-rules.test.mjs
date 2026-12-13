// The behavior rules in docs/ux-rules.md that the shipped HTML can show.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CASE_STUDY_ROUTES, ROUTES, anchors, readPage } from "./build-output.mjs";

/** Every shipped route, plus the 404 page. */
const PAGES = [...ROUTES, "/_not-found"];

const MIN_TARGET = 44;

/** Line height in px of each text size the UI rules allow; 14px text is the smallest, so it's the default. */
const LINE_HEIGHT = { "text-sm": 20, "text-base": 24, "text-xl": 28, "text-4xl": 40, "text-5xl": 48 };

/** Tailwind spacing step `n` in px. */
const px = (n) => Number(n) * 4;

/** The largest `p`/`py`/`pt`/`pb` (vertical padding) step among `words`, in px per side. */
function vertical(words) {
  const steps = words.map((w) => w.match(/^(?:p|py|pt|pb)-(\d+)$/)?.[1]).filter(Boolean);
  return steps.length ? Math.max(...steps.map(px)) : 0;
}

/**
 * Estimated hit height of a link or button in px, from its classes: its line (or a lone
 * icon's 16px), its vertical padding, and how far a `before:` pseudo-element extends it
 * (counted only when the pseudo-element is positioned against the target).
 * A full-width block (the poster play button) is as tall as its image.
 */
function hitHeight(cls, inner) {
  const words = cls.split(/\s+/);
  if (words.includes("w-full")) return Infinity;
  // Padding that only applies on focus (the skip link) counts: that is when it can be hit.
  const shown = words.map((w) => w.replace(/^focus:/, ""));
  const iconOnly = !inner.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, "").trim();
  const size = shown.find((w) => w in LINE_HEIGHT);
  const line = iconOnly ? 16 : (LINE_HEIGHT[size] ?? LINE_HEIGHT["text-sm"]);
  const positioned = shown.includes("relative") && shown.includes("before:absolute");
  const extend = !positioned ? 0 : Math.max(
    0,
    ...shown.map((w) => w.match(/^before:-inset(?:-y)?-(\d+)$/)?.[1]).filter(Boolean).map(px),
  );
  return line + 2 * vertical(shown) + 2 * extend;
}

for (const page of PAGES) {
  test(`${page}: every link and button is at least ${MIN_TARGET}px tall to touch`, () => {
    const body = readPage(page).replace(/^[\s\S]*?<body[\s>]/i, "");
    const small = [...body.matchAll(/<(a|button)\s([^>]*)>([\s\S]*?)<\/\1>/gi)]
      .map(([, , attrs, inner]) => ({ cls: attrs.match(/class="([^"]*)"/)?.[1] ?? "", inner }))
      .filter(({ cls, inner }) => hitHeight(cls, inner) < MIN_TARGET)
      .map(({ cls, inner }) => `${hitHeight(cls, inner)}px: ${inner.replace(/<[^>]+>/g, "").trim() || cls}`);
    assert.deepEqual(small, []);
  });
}

// Peak-end rule: a Case Study finishes with somewhere to go, not on its last section.
test("each Case Study ends by linking the next one, so following them visits every Case Study", () => {
  const next = new Map();
  for (const route of CASE_STUDY_ROUTES) {
    const [article] = readPage(route).match(/<article[\s>][\s\S]*<\/article>/);
    const ending = article.match(/<nav\s[^>]*>[\s\S]*?<\/nav>\s*<\/article>$/)?.[0];
    assert.ok(ending, `${route} doesn't end with a nav`);
    const links = anchors(ending);
    const onward = links.find((a) => /^Next case study: /.test(a.text));
    assert.ok(onward && CASE_STUDY_ROUTES.includes(onward.href) && onward.href !== route, `${route}: ${JSON.stringify(links)}`);
    assert.ok(links.some((a) => a.href === "/#work" && a.text === "Back to Selected Work"));
    next.set(route, onward.href);
  }
  const visited = new Set();
  for (let r = CASE_STUDY_ROUTES[0]; !visited.has(r); r = next.get(r)) visited.add(r);
  assert.equal(visited.size, CASE_STUDY_ROUTES.length);
});

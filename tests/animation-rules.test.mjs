// The motion rules in docs/animation-rules.md that the shipped HTML and the source can show.
// Motion props and the classes of branches rendered after a click never reach the HTML,
// so timing, easing and property checks read the source (as tests/ui-rules.test.mjs does).
// Not tested: purpose and staging, which a class string can't show.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ROUTES, readPage } from "./build-output.mjs";

const SRC_DIR = join(import.meta.dirname, "..", "src");
/** A source file's text, or "" if it doesn't exist yet (so each check fails on its own). */
const read = (file) => (existsSync(join(SRC_DIR, file)) ? readFileSync(join(SRC_DIR, file), "utf8") : "");

const GLOBALS_CSS = read("app/globals.css");
const MOTION_TS = read("components/motion.ts");

/** `code` without its comments, which may name the things they rule out. */
const uncommented = (code) => code.replace(/\/\*[\s\S]*?\*\/|(^|[^:])\/\/.*$/gm, "$1");

/** Every source file that can carry motion (components, pages, the stylesheet), comments removed. */
const SOURCES = readdirSync(SRC_DIR, { recursive: true })
  .filter((f) => /\.(tsx?|css)$/.test(f) && !f.startsWith("content"))
  .map((f) => [f, uncommented(read(f))]);

const MAX_MS = 300;

/** The four numbers of `name: [a, b, c, d]` in motion.ts. */
function tsCurve(name) {
  const m = MOTION_TS.match(new RegExp(`\\b${name}:\\s*\\[([^\\]]*)\\]`));
  assert.ok(m, `motion.ts defines ease.${name}`);
  return m[1].split(",").map(Number);
}

/** The four numbers of `--<name>: cubic-bezier(a, b, c, d)` in globals.css. */
function cssCurve(name) {
  const m = GLOBALS_CSS.match(new RegExp(`--${name}:\\s*cubic-bezier\\(([^)]*)\\)`));
  assert.ok(m, `globals.css defines --${name}`);
  return m[1].split(",").map(Number);
}

test("motion.ts and globals.css define the same curves and default duration", () => {
  assert.deepEqual(cssCurve("ease-out"), tsCurve("out"));
  assert.deepEqual(cssCurve("ease-in-out"), tsCurve("inOut"));
  const fast = Number(MOTION_TS.match(/\bfast:\s*([\d.]+)/)?.[1]);
  const css = Number(GLOBALS_CSS.match(/--default-transition-duration:\s*(\d+)ms/)?.[1]);
  assert.equal(css, fast * 1000, "--default-transition-duration is duration.fast");
  assert.match(GLOBALS_CSS, /--default-transition-timing-function:\s*var\(--ease-out\)/);
});

for (const [file, code] of SOURCES) {
  test(`src/${file} keeps every animation under ${MAX_MS}ms`, () => {
    const long = [
      ...[...code.matchAll(/\bduration-(\d+)\b/g)].map(([w, n]) => [w, Number(n)]),
      ...[...code.matchAll(/\bduration-\[(\d+)ms\]/g)].map(([w, n]) => [w, Number(n)]),
      ...[...code.matchAll(/\bduration:\s*([\d.]+)\b(?!ms)/g)].map(([w, s]) => [w, Number(s) * 1000]),
      ...[...code.matchAll(/(?:duration|delay)[\w-]*:\s*(\d+)ms/g)].map(([w, n]) => [w, Number(n)]),
      // CSS shorthand, e.g. `transition: color 400ms` or `animation: spin 0.4s`.
      ...[...code.matchAll(/(?:transition|animation):[^;]*?(\d*\.?\d+)(ms|s)\b/g)].map(([w, n, unit]) => [
        w,
        Number(n) * (unit === "s" ? 1000 : 1),
      ]),
    ].filter(([, ms]) => ms > MAX_MS);
    assert.deepEqual(long.map(([w]) => w), []);
  });

  test(`src/${file} never eases UI motion with linear or ease-in`, () => {
    const bad = code.match(/\b(?:ease-linear|ease-in|easeIn|linear)\b(?![-(])|"linear"/g) ?? [];
    assert.deepEqual(bad, []);
  });

  test(`src/${file} only uses curves from the motion tokens`, () => {
    if (file === "app/globals.css" || file === "components/motion.ts") return;
    assert.deepEqual(code.match(/cubic-bezier|ease-\[|\bease:\s*\[/g) ?? [], []);
  });

  test(`src/${file} never starts an entrance from scale 0`, () => {
    assert.deepEqual(code.match(/\bscale:\s*0(?![.\d])|scale\(0\)|\bscale-0\b/g) ?? [], []);
  });

  test(`src/${file} animates no layout properties`, () => {
    const layout = "width|height|top|left|right|bottom|margin|padding|inset";
    const bad = [
      ...(code.match(/\btransition-all\b/g) ?? []),
      ...(code.match(new RegExp(`transition-\\[[^\\]]*\\b(${layout})`, "g")) ?? []),
      ...(code.match(new RegExp(`(?:initial|animate|exit|while\\w+)=\\{\\{[^}]*\\b(${layout})\\s*:`, "g")) ?? []),
      ...(code.match(new RegExp(`transition(?:-property)?:[^;]*\\b(${layout}|all)\\b`, "g")) ?? []),
    ];
    assert.deepEqual(bad, []);
  });

  test(`src/${file} uses Motion's lazy m.* components, never motion.*`, () => {
    const bad = code.match(/<motion\.\w+|\bmotion\.\w+\s*\(|import\s*\{[^}]*\bmotion\b[^}]*\}\s*from\s*"motion\/react"|from\s*"framer-motion"/g) ?? [];
    assert.deepEqual(bad, []);
  });
}

test("hover styles apply only on devices with a fine pointer that can hover", () => {
  assert.match(
    GLOBALS_CSS,
    /@custom-variant hover\s*\{[^}]*@media\s*\(hover:\s*hover\)\s*and\s*\(pointer:\s*fine\)/,
  );
});

test("reduced motion turns off CSS transitions and Motion's movement", () => {
  assert.match(GLOBALS_CSS, /prefers-reduced-motion:\s*reduce[\s\S]*?transition:\s*none\s*!important/);
  const provider = read("components/motion-provider.tsx");
  assert.match(provider, /reducedMotion="user"/);
  assert.match(provider, /<LazyMotion\s+features=\{\w+\}\s+strict/);
  assert.match(provider, /import\("\.\/motion-features"\)/, "the animation features load in their own chunk");
  assert.match(read("components/motion-features.ts"), /export default domAnimation/);
  assert.match(read("app/layout.tsx"), /<MotionProvider>/);
});

/** Classes that change a color on hover or keyboard focus (for itself or its group). `focus:` alone is the skip link appearing, not a color change. */
const COLOR_CHANGE =
  /^(?:group-)?(?:hover|focus-visible):(?:text|bg|decoration|border|ring|fill|stroke)-(?:fg|muted|accent|bg|surface|chip|line|media|current)(?:\/\d+)?$/;

for (const route of [...ROUTES, "/_not-found"]) {
  test(`${route}: everything that changes color on hover or focus fades it`, () => {
    const body = readPage(route).replace(/^[\s\S]*?<body[\s>]/i, "");
    const snaps = [...body.matchAll(/<(\w+)\s[^>]*?class="([^"]*)"/g)]
      .map(([, tag, cls]) => [tag, cls.split(/\s+/)])
      .filter(([, words]) => words.some((w) => COLOR_CHANGE.test(w)) && !words.includes("transition-colors"))
      .map(([tag, words]) => `<${tag}> ${words.filter((w) => COLOR_CHANGE.test(w)).join(" ")}`);
    assert.deepEqual(snaps, []);
  });
}

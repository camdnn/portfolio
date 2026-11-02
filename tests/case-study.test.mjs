import { test } from "node:test";
import assert from "node:assert/strict";
import { CASE_STUDY_ROUTES, readPage, anchors, textOf } from "./build-output.mjs";

const REQUIRED_SECTIONS = [
  "What it does",
  "Why it matters",
  "What Camden built",
  "Code excerpt",
  "Evidence",
  "Known limitations",
];

/** Each <section> of a page as { heading, html, text }. */
function sections(html) {
  return [...html.matchAll(/<section[\s>][\s\S]*?<\/section>/g)].map(([section]) => ({
    heading: textOf(section.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)?.[1] ?? ""),
    html: section,
    text: textOf(section),
  }));
}

const sectionOf = (route, heading) => {
  const found = sections(readPage(route)).find((s) => s.heading === heading);
  assert.ok(found, `${route}: no "${heading}" section`);
  return found;
};

// A GitHub file URL pinned to a full commit SHA and anchored to a line range.
const LINE_ANCHORED = /^https:\/\/github\.com\/[^/]+\/[^/]+\/blob\/[0-9a-f]{40}\/[^#]+#L\d+-L\d+$/;

test("Case Study pages are generated for Flagship Projects only", () => {
  assert.deepEqual(CASE_STUDY_ROUTES, ["/work/factory-edge-gateway"]);
});

for (const route of CASE_STUDY_ROUTES) {
  test(`${route} has every required section, in order`, () => {
    const headings = sections(readPage(route)).map((s) => s.heading);
    assert.deepEqual(headings.filter((h) => REQUIRED_SECTIONS.includes(h)), REQUIRED_SECTIONS);
  });

  test(`${route}: the excerpt shows code and links to its exact lines at a pinned commit`, () => {
    const excerpt = sectionOf(route, "Code excerpt");
    assert.match(excerpt.html, /<pre[\s>][\s\S]*<code[\s>]/);
    const sources = anchors(excerpt.html).filter((a) => LINE_ANCHORED.test(a.href));
    assert.equal(sources.length, 1, "exactly one line-anchored source link");
  });

  test(`${route} has an Evidence list of links`, () => {
    const evidence = sectionOf(route, "Evidence");
    assert.match(evidence.html, /<ul[\s>]/);
    assert.ok(anchors(evidence.html).length >= 1);
  });

  test(`${route} links back to Selected Work`, () => {
    assert.ok(anchors(readPage(route)).some((a) => a.href === "/#work" && /Selected Work/.test(a.text)));
  });
}

const FEG = "/work/factory-edge-gateway";

test("the Factory Edge Gateway card links to its Case Study", () => {
  assert.ok(anchors(readPage("/")).some((a) => a.href === FEG && /Factory Edge Gateway/.test(a.text)));
});

test("Factory Edge Gateway's excerpt is the commit-after-write consumer loop", () => {
  const excerpt = sectionOf(FEG, "Code excerpt");
  const [source] = anchors(excerpt.html).filter((a) => LINE_ANCHORED.test(a.href));
  assert.equal(
    source.href,
    "https://github.com/camdnn/factory-edge-gateway/blob/5799909aa78c28cbb9379dc49b9e0f166611d1d0/cmd/consumer/main.go#L151-L164",
  );
  const write = excerpt.text.indexOf("store.Insert(obs)");
  const commit = excerpt.text.indexOf("kc.CommitRecords(ctx, records...)");
  assert.ok(write >= 0 && commit > write, "the SQLite write comes before the offset commit");
  assert.match(excerpt.text, /INSERT OR IGNORE/);
});

test("Factory Edge Gateway's Evidence covers the README, ADR, tests, deployment and history", () => {
  const labels = anchors(sectionOf(FEG, "Evidence").html).map((a) => a.text);
  for (const expected of [/README/, /ADR 0001/, /replay test/i, /client edge-case test/i, /Pi deployment/i, /commit history/i]) {
    assert.ok(labels.some((l) => expected.test(l)), `missing ${expected} in ${labels.join(" | ")}`);
  }
});

test("Factory Edge Gateway states its known limitations plainly", () => {
  const { text } = sectionOf(FEG, "Known limitations");
  assert.match(text, /designed and containerized for a Raspberry Pi 4; hardware deployment in progress/);
  assert.match(text, /No CI/);
  assert.match(text, /single Kafka broker/i);
  assert.match(text, /No Kafka integration test/);
});

test("Factory Edge Gateway doesn't mention AI-assisted commits", () => {
  assert.doesNotMatch(textOf(readPage(FEG)), /\bAI\b|Claude|Copilot|assisted/i);
});

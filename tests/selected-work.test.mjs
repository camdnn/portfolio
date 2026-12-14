import { test } from "node:test";
import assert from "node:assert/strict";
import { readPage, anchors, textOf } from "./build-output.mjs";

function selectedWork() {
  const html = readPage("/");
  const start = html.search(/<section[^>]*\sid="work"/);
  assert.ok(start >= 0, "no Selected Work section");
  return html.slice(start, html.indexOf("</section>", start));
}

/** Each Selected Work card as { title, text, links }. */
function entries() {
  return [...selectedWork().matchAll(/<article[\s>][\s\S]*?<\/article>/g)].map(([card]) => ({
    title: textOf(card.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)[1]),
    text: textOf(card),
    links: anchors(card),
  }));
}

const viewSourceLinks = (entry) => entry.links.filter((a) => /^View Source\b/.test(a.text));

test("Selected Work shows the three Flagship Projects in order", () => {
  assert.deepEqual(entries().map((e) => e.title), ["Factory Edge Gateway", "CalPolyScheduler", "Constryke"]);
});

test("every Selected Work entry has a Case Study", () => {
  for (const entry of entries()) {
    assert.ok(entry.links.some((a) => /^\/work\//.test(a.href)), `${entry.title} links to no Case Study`);
  }
});

test("Selected Work has 3–5 entries", () => {
  const count = entries().length;
  assert.ok(count >= 3 && count <= 5, `${count} entries`);
});

test("every public entry has exactly one View Source link; a private repo has none", () => {
  for (const entry of entries()) {
    const expected = /Private repo/.test(entry.text) ? 0 : 1;
    assert.equal(viewSourceLinks(entry).length, expected, entry.title);
  }
});

test("no View Source link points at the bare GitHub profile", () => {
  for (const entry of entries()) {
    for (const a of viewSourceLinks(entry)) {
      const url = new URL(a.href.replace(/&amp;/g, "&"));
      assert.equal(url.hostname, "github.com", entry.title);
      // github.com/<owner>, with any query or fragment, is a profile, not a repository.
      assert.ok(url.pathname.split("/").filter(Boolean).length >= 2, `${entry.title}: ${a.href}`);
    }
  }
});

test("Constryke links to the site owner's branch and commits", () => {
  const constryke = entries().find((e) => e.title === "Constryke");
  assert.equal(viewSourceLinks(constryke)[0].href, "https://github.com/sawyervalin/irvinehacks2026/tree/pdf-text-parsing");
  assert.ok(constryke.links.some((a) => /^My commits\b/.test(a.text)));
});

test("CalPolyScheduler states its sourced metric and live demo", () => {
  const scheduler = entries().find((e) => e.title === "CalPolyScheduler");
  assert.match(scheduler.text, /2,500\+ users and 15,000\+ visits in its first month \(source: Cloudflare Analytics\)/);
  assert.ok(scheduler.links.some((a) => /^Live site\b/.test(a.text)));
  assert.match(scheduler.text, /compact-day sort/);
  assert.doesNotMatch(scheduler.text, /first 100|backtracking/);
});

test("Factory Edge Gateway names the public demo feed and drops the Pi \"in progress\" sentence", () => {
  const gateway = entries().find((e) => e.title === "Factory Edge Gateway");
  assert.match(gateway.text, /MTConnect Institute's public Okuma and Mazak demo feed/);
  assert.doesNotMatch(gateway.text, /in progress/);
});

test("team projects name their co-developers", () => {
  const byTitle = Object.fromEntries(entries().map((e) => [e.title, e.text]));
  assert.match(byTitle["Constryke"], /Sawyer Valin/);
  assert.match(byTitle["Constryke"], /Seth/);
});

test("unsupported claims are gone", () => {
  const text = textOf(readPage("/"));
  assert.doesNotMatch(text, /consistent high scores/i);
  assert.doesNotMatch(text, /actively used by/i);
  assert.doesNotMatch(text, /users with saved schedules/i);
});

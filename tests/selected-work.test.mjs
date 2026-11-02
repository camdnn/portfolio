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

test("Selected Work shows the five approved projects in order", () => {
  assert.deepEqual(
    entries().map((e) => e.title),
    ["Factory Edge Gateway", "CalPoly Scheduler", "Distributed Kafka Taskflow", "Constryke", "NEAT Dino"],
  );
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

test("NEAT Dino is marked as a private repo", () => {
  const dino = entries().find((e) => e.title === "NEAT Dino");
  assert.match(dino.text, /Private repo/);
});

test("Constryke links to the site owner's branch and commits", () => {
  const constryke = entries().find((e) => e.title === "Constryke");
  assert.equal(viewSourceLinks(constryke)[0].href, "https://github.com/sawyervalin/irvinehacks2026/tree/pdf-text-parsing");
  assert.ok(constryke.links.some((a) => /^My commits\b/.test(a.text)));
});

test("CalPoly Scheduler states its sourced metric and live demo", () => {
  const scheduler = entries().find((e) => e.title === "CalPoly Scheduler");
  assert.match(scheduler.text, /15,000\+ users with saved schedules \(source: production database\)/);
  assert.ok(scheduler.links.some((a) => /^Live site\b/.test(a.text)));
});

test("team projects name their co-developers", () => {
  const byTitle = Object.fromEntries(entries().map((e) => [e.title, e.text]));
  assert.match(byTitle["Distributed Kafka Taskflow"], /Roan Morgan/);
  assert.match(byTitle["Constryke"], /Sawyer Valin/);
  assert.match(byTitle["Constryke"], /Seth/);
});

test("unsupported claims are gone", () => {
  const text = textOf(readPage("/"));
  assert.doesNotMatch(text, /consistent high scores/i);
  assert.doesNotMatch(text, /actively used by/i);
});

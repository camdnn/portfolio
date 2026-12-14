// The Other work list on the home page: one first-person line per project.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readPage, anchors, textOf } from "./build-output.mjs";

function otherWork() {
  const html = readPage("/");
  const start = html.search(/<section[^>]*\sid="other-work"/);
  assert.ok(start >= 0, "no Other work section");
  return html.slice(start, html.indexOf("</section>", start));
}

/** Each Other work entry as { title, text, links, html }. */
function entries() {
  return [...otherWork().matchAll(/<li[\s>][\s\S]*?<\/li>/g)].map(([item]) => ({
    title: textOf(item.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)[1]),
    text: textOf(item),
    links: anchors(item),
    html: item,
  }));
}

const byTitle = (title) => entries().find((e) => e.title === title);
const viewSourceLinks = (entry) => entry.links.filter((a) => /^View Source\b/.test(a.text));

test("Other work comes after Selected Work and before Contact", () => {
  const html = readPage("/");
  const at = (id) => html.search(new RegExp(`<section[^>]*\\sid="${id}"`));
  assert.ok(at("work") < at("other-work") && at("other-work") < at("contact"));
});

test("Other work lists the five projects in order", () => {
  assert.deepEqual(entries().map((e) => e.title), [
    "Distributed Kafka Taskflow",
    "Security Vulnerability Analyzer",
    "NEAT Dino",
    "Online Ordering Platform",
    "Algebra Learning Platform",
  ]);
});

test("only Taskflow and the Security Vulnerability Analyzer link to source", () => {
  assert.deepEqual(viewSourceLinks(byTitle("Distributed Kafka Taskflow")).map((a) => a.href), [
    "https://github.com/camdnn/distributed-kafka-taskflow",
  ]);
  const [analyzer] = viewSourceLinks(byTitle("Security Vulnerability Analyzer"));
  assert.match(analyzer.href, /^https:\/\/github\.com\/camdnn\/security-skills\/tree\/[0-9a-f]{40}\/eval$/);
  for (const title of ["NEAT Dino", "Online Ordering Platform", "Algebra Learning Platform"]) {
    assert.equal(viewSourceLinks(byTitle(title)).length, 0, title);
  }
});

test("team entries name their co-developers and my part", () => {
  assert.match(byTitle("Distributed Kafka Taskflow").text, /Roan Morgan/);
  const analyzer = byTitle("Security Vulnerability Analyzer").text;
  assert.match(analyzer, /Curren Sebastian/);
  assert.match(analyzer, /evaluation harness/);
  assert.match(byTitle("NEAT Dino").text, /fork of Roan Morgan's dinogameevo/);
  assert.match(byTitle("NEAT Dino").text, /Private repo/);
  assert.match(byTitle("Algebra Learning Platform").text, /The Codebase/);
  assert.match(byTitle("Algebra Learning Platform").text, /led 5 developers/);
});

test("the two demos are click-to-play buttons", () => {
  for (const title of ["Online Ordering Platform", "Algebra Learning Platform"]) {
    assert.match(byTitle(title).html, new RegExp(`<button[^>]*aria-label="Play demo video of ${title}, `), title);
  }
});

test("coursework and unlisted projects are not shown", () => {
  const text = otherWork();
  for (const name of ["LLEAP", "MapReduce", "crawler", "freelance"]) assert.doesNotMatch(text, new RegExp(name, "i"));
});

test("a nav link reaches Other work", () => {
  assert.ok(anchors(readPage("/")).some((a) => a.href === "/#other-work"));
});

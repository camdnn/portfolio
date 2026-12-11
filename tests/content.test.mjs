import { test } from "node:test";
import assert from "node:assert/strict";
import { ROUTES, readPage, textOf } from "./build-output.mjs";

// Banned Claims (spec, Further Notes): unsupported by the repositories.
const BANNED_CLAIMS = [
  "sub-millisecond",
  "78 sections per group",
  "consistent high scores",
  "MIT 6.824",
  "distributed search engine",
  "containerized worker cluster",
  "replicates output files",
  "6 seed URLs",
  "hardware abstraction layer",
  "goroutine per machine",
  "race detector",
];

for (const route of ROUTES) {
  test(`${route} shows no phone number`, () => {
    const html = readPage(route);
    assert.doesNotMatch(html, /href="tel:/);
    assert.doesNotMatch(textOf(html), /\(?\b\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}\b/);
  });

  test(`${route} uses none of the banned words`, () => {
    assert.doesNotMatch(
      textOf(readPage(route)),
      /passionate|innovative|cutting-edge|world-class|crafting digital experiences|\bI build/i,
    );
  });

  test(`${route} makes none of the Banned Claims`, () => {
    const text = textOf(readPage(route)).toLowerCase();
    for (const claim of BANNED_CLAIMS) assert.ok(!text.includes(claim.toLowerCase()), `banned claim: "${claim}"`);
  });

  test(`${route} speaks in the first person: "Camden" appears only in the full name`, () => {
    // Visible text, attributes, titles and metadata; scripts only carry the same copy again.
    const html = readPage(route).replace(/<script[\s>][\s\S]*?<\/script>/gi, "");
    assert.doesNotMatch(html, /Camden(?! Mann)/);
  });

  test(`${route} ships no "[Needs:" placeholder when STRICT_CONTENT is set`, { skip: !process.env.STRICT_CONTENT }, () => {
    assert.doesNotMatch(textOf(readPage(route)), /\[Needs:/);
  });
}

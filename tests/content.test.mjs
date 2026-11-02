import { test } from "node:test";
import assert from "node:assert/strict";
import { ROUTES, readPage, textOf } from "./build-output.mjs";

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

  test(`${route} speaks in the first person: "Camden" appears only in the full name`, () => {
    // Visible text, attributes, titles and metadata; scripts only carry the same copy again.
    const html = readPage(route).replace(/<script[\s>][\s\S]*?<\/script>/gi, "");
    assert.doesNotMatch(html, /Camden(?! Mann)/);
  });

  test(`${route} ships no "[Needs:" placeholder when STRICT_CONTENT is set`, { skip: !process.env.STRICT_CONTENT }, () => {
    assert.doesNotMatch(textOf(readPage(route)), /\[Needs:/);
  });
}

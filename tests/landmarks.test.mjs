import { test } from "node:test";
import assert from "node:assert/strict";
import { ROUTES, readPage, countTags, firstFocusable } from "./build-output.mjs";

for (const route of ROUTES) {
  test(`${route} has exactly one <h1>`, () => {
    assert.equal(countTags(readPage(route), "h1"), 1);
  });

  test(`${route} has <main> and <nav> landmarks`, () => {
    const html = readPage(route);
    assert.equal(countTags(html, "main"), 1);
    assert.ok(countTags(html, "nav") >= 1);
  });

  test(`${route} starts with a skip link to the main content`, () => {
    const html = readPage(route);
    const first = firstFocusable(html);
    const target = first?.match(/href="#([^"]+)"/)?.[1];
    assert.ok(target, `first focusable element is not an in-page link: ${first}`);
    assert.match(html, new RegExp(`<main[^>]*\\sid="${target}"`));
  });
}

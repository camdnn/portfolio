import { test } from "node:test";
import assert from "node:assert/strict";
import { ROUTES, readPage, anchors } from "./build-output.mjs";

for (const route of ROUTES) {
  test(`${route}: every link has an accessible name`, () => {
    for (const a of anchors(readPage(route))) {
      assert.ok(a.text, `link to ${a.href} has no accessible name`);
    }
  });

  test(`${route}: links that open a new tab say so`, () => {
    for (const a of anchors(readPage(route)).filter((a) => /target="_blank"/.test(a.attrs))) {
      assert.match(a.text, /opens in a new tab/, `link to ${a.href}`);
    }
  });

  test(`${route}: links to a PDF say so`, () => {
    for (const a of anchors(readPage(route)).filter((a) => /\.pdf$/i.test(a.href ?? ""))) {
      assert.match(a.text, /\bPDF\b/, `link to ${a.href}`);
    }
  });
}

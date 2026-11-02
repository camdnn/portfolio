import { test } from "node:test";
import assert from "node:assert/strict";
import { ROUTES, readPage } from "./build-output.mjs";

function meta(html, key) {
  const tag = html.match(new RegExp(`<meta[^>]*(?:name|property)="${key}"[^>]*>`));
  return tag?.[0].match(/content="([^"]*)"/)?.[1];
}

for (const route of ROUTES) {
  test(`${route} has a title, description, Open Graph and Twitter metadata`, () => {
    const html = readPage(route);
    assert.match(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "", /Camden Mann/);
    for (const key of ["description", "og:title", "og:description", "og:type", "twitter:card"]) {
      assert.ok(meta(html, key), `missing <meta> ${key}`);
    }
  });

  test(`${route} has a favicon`, () => {
    assert.match(readPage(route), /<link[^>]*rel="icon"/);
  });
}

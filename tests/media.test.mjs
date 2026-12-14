// Demo videos load only when the visitor chooses to play them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ROUTES, readPage, countTags } from "./build-output.mjs";

for (const route of ROUTES) {
  test(`${route} ships no <video> element and no autoplay before interaction`, () => {
    const html = readPage(route);
    assert.equal(countTags(html, "video"), 0);
    assert.doesNotMatch(html, /\bautoplay\b/i);
  });
}

for (const name of ["constryke", "PretzlDemo", "MuchoMathDemo", "calpolyscheduler"]) {
  test(`the ${name} demo video is re-encoded under 4 MB, with faststart`, () => {
    const video = readFileSync(new URL(`../public/videos/${name}.mp4`, import.meta.url));
    assert.ok(video.length < 4 * 1024 * 1024, `${video.length} bytes`);
    assert.ok(video.indexOf("moov") < video.indexOf("mdat"), "the moov atom precedes mdat");
  });
}

// The build-time content rules, exercised directly: a broken rule must fail
// the build, which the build-output tests can't observe.
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkSelectedWork, needs } from "../src/content/content-rules.ts";

const PROFILE = "https://github.com/camdnn";
const entry = (title, viewSource = `https://github.com/camdnn/${title}`) => ({ title, viewSource });
const three = [entry("a"), entry("b"), entry("c")];

test("accepts 3–5 entries with repository links or a private repo", () => {
  assert.doesNotThrow(() => checkSelectedWork(three, PROFILE));
  assert.doesNotThrow(() => checkSelectedWork([...three, entry("d", "private"), entry("e")], PROFILE));
});

test("rejects fewer than 3 or more than 5 entries", () => {
  assert.throws(() => checkSelectedWork(three.slice(0, 2), PROFILE), /3–5 entries/);
  assert.throws(() => checkSelectedWork([...three, ...three], PROFILE), /3–5 entries/);
});

test("rejects a View Source that is not a GitHub URL", () => {
  assert.throws(
    () => checkSelectedWork([...three, entry("x", "https://gitlab.com/camdnn/x")], PROFILE),
    /"x".*GitHub/,
  );
  assert.throws(() => checkSelectedWork([...three, entry("y", "#")], PROFILE), /"y"/);
});

test("rejects a View Source that is the GitHub profile", () => {
  assert.throws(() => checkSelectedWork([...three, entry("p", PROFILE)], PROFILE), /"p".*profile/);
  assert.throws(() => checkSelectedWork([...three, entry("q", `${PROFILE}/`)], PROFILE), /"q".*profile/);
});

test("pending facts pass by default and fail in strict mode", () => {
  const pending = [...three, { ...entry("d"), result: needs("approved lesson") }];
  assert.doesNotThrow(() => checkSelectedWork(pending, PROFILE));
  assert.throws(() => checkSelectedWork(pending, PROFILE, { strict: true }), /"d".*approved lesson/);
  assert.doesNotThrow(() => checkSelectedWork(three, PROFILE, { strict: true }));
});

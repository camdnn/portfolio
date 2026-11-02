// The build-time content rules, exercised directly: a broken rule must fail
// the build, which the build-output tests can't observe.
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkSelectedWork, needs } from "../src/content/content-rules.ts";

const PROFILE = "https://github.com/camdnn";
const entry = (title, viewSource = `https://github.com/camdnn/${title}`) => ({ title, viewSource });
const three = [entry("a"), entry("b"), entry("c")];

test("accepts 3–5 entries with repository links or a private repo", () => {
  assert.doesNotThrow(() => checkSelectedWork(three));
  assert.doesNotThrow(() => checkSelectedWork([...three, entry("d", "private"), entry("e")]));
});

test("rejects fewer than 3 or more than 5 entries", () => {
  assert.throws(() => checkSelectedWork(three.slice(0, 2)), /3–5 entries/);
  assert.throws(() => checkSelectedWork([...three, ...three]), /3–5 entries/);
});

test("rejects a View Source that is not a GitHub URL", () => {
  assert.throws(
    () => checkSelectedWork([...three, entry("x", "https://gitlab.com/camdnn/x")]),
    /"x".*GitHub/,
  );
  assert.throws(() => checkSelectedWork([...three, entry("y", "#")]), /"y"/);
});

test("rejects a View Source that is the GitHub profile", () => {
  assert.throws(() => checkSelectedWork([...three, entry("p", PROFILE)]), /"p".*profile/);
  assert.throws(() => checkSelectedWork([...three, entry("q", `${PROFILE}/`)]), /"q".*profile/);
  assert.throws(
    () => checkSelectedWork([...three, entry("r", `${PROFILE}/?tab=repositories`)]),
    /"r".*profile/,
  );
  assert.throws(() => checkSelectedWork([...three, entry("s", `${PROFILE}#readme`)]), /"s".*profile/);
});

test("pending facts pass by default and fail in strict mode", () => {
  const pending = [...three, { ...entry("d"), result: needs("approved lesson") }];
  assert.doesNotThrow(() => checkSelectedWork(pending));
  assert.throws(() => checkSelectedWork(pending, { strict: true }), /"d".*approved lesson/);
  assert.doesNotThrow(() => checkSelectedWork(three, { strict: true }));
});

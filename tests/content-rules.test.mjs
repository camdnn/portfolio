// The build-time content rules, exercised directly: a broken rule must fail
// the build, which the build-output tests can't observe.
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkOtherWork, checkSelectedWork, needs } from "../src/content/content-rules.ts";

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

const SOURCE = "https://github.com/camdnn/a/blob/5799909aa78c28cbb9379dc49b9e0f166611d1d0/main.go#L10-L11";
const caseStudy = (overrides = {}) => ({
  whatItDoes: "Does a thing.",
  whyItMatters: "It matters.",
  whatIBuilt: "All of it.",
  excerpt: { code: "line one\nline two", language: "go", sourceUrl: SOURCE, explanation: "Why." },
  evidence: [{ label: "README", href: "https://github.com/camdnn/a#readme" }],
  limitations: ["No CI."],
  ...overrides,
});
const withCaseStudy = (cs) => [...three, { ...entry("f"), flagship: true, caseStudy: cs }];

test("accepts a complete Case Study", () => {
  assert.doesNotThrow(() => checkSelectedWork(withCaseStudy(caseStudy())));
});

test("rejects a Case Study missing a required section", () => {
  for (const section of ["whatItDoes", "whyItMatters", "whatIBuilt"]) {
    assert.throws(() => checkSelectedWork(withCaseStudy(caseStudy({ [section]: "" }))), new RegExp(`"f".*${section}`));
    assert.throws(() => checkSelectedWork(withCaseStudy(caseStudy({ [section]: undefined }))), new RegExp(`"f".*${section}`));
  }
  assert.throws(() => checkSelectedWork(withCaseStudy(caseStudy({ evidence: [] }))), /"f".*Evidence/);
  assert.throws(() => checkSelectedWork(withCaseStudy(caseStudy({ limitations: [] }))), /"f".*limitations/);
  assert.throws(() => checkSelectedWork(withCaseStudy(caseStudy({ excerpt: undefined }))), /"f".*excerpt/);
  const noExplanation = caseStudy({ excerpt: { ...caseStudy().excerpt, explanation: "" } });
  assert.throws(() => checkSelectedWork(withCaseStudy(noExplanation)), /"f".*explanation/);
});

test("rejects an excerpt that isn't line-anchored at a pinned commit", () => {
  const withSource = (sourceUrl) => caseStudy({ excerpt: { ...caseStudy().excerpt, sourceUrl } });
  for (const url of [
    "https://github.com/camdnn/a/blob/main/main.go#L10-L11", // branch, not a commit
    "https://github.com/camdnn/a/blob/5799909aa78c28cbb9379dc49b9e0f166611d1d0/main.go", // no lines
    "https://github.com/camdnn/a/blob/5799909/main.go#L10-L11", // abbreviated SHA
  ]) {
    assert.throws(() => checkSelectedWork(withCaseStudy(withSource(url))), /"f".*pinned commit/, url);
  }
});

test("rejects an excerpt whose line count doesn't match its line range", () => {
  const threeLines = caseStudy({ excerpt: { ...caseStudy().excerpt, code: "a\nb\nc" } });
  assert.throws(() => checkSelectedWork(withCaseStudy(threeLines)), /"f".*3 lines.*L10-L11/);
});

test("rejects a Flagship Project without a Case Study, and a Case Study on a non-Flagship Project", () => {
  assert.throws(() => checkSelectedWork([...three, { ...entry("g"), flagship: true }]), /"g".*Flagship Project.*no Case Study/);
  assert.throws(() => checkSelectedWork(withCaseStudy(caseStudy()).map((e) => ({ ...e, flagship: undefined }))), /"f".*not a Flagship Project/);
});

const words = (n) => Array(n).fill("word").join(" ");

test("rejects card copy over its word budget, counting a pending value's draft", () => {
  const card = (fields) => [...three, { ...entry("w"), ...fields }];
  assert.doesNotThrow(() => checkSelectedWork(card({ problem: words(20), role: words(25), result: words(25) })));
  assert.throws(() => checkSelectedWork(card({ problem: words(21) })), /"w": problem has 21 words, over 20/);
  assert.throws(() => checkSelectedWork(card({ role: `${words(25)} 15,000+` })), /"w": role has 26 words, over 25/);
  assert.throws(() => checkSelectedWork(card({ result: needs("x", words(26)) })), /"w": result has 26 words, over 25/);
  assert.doesNotThrow(() => checkSelectedWork(card({ result: needs(words(40)) })));
});

test("rejects Case Study copy over its word budget", () => {
  const over = (overrides) => () => checkSelectedWork(withCaseStudy(caseStudy(overrides)));
  assert.doesNotThrow(over({ whatItDoes: words(60), limitations: [words(20)] }));
  for (const section of ["whatItDoes", "whyItMatters", "whatIBuilt"]) {
    assert.throws(over({ [section]: words(61) }), new RegExp(`"f": Case Study ${section} has 61 words, over 60`));
  }
  assert.throws(over({ excerpt: { ...caseStudy().excerpt, explanation: words(81) } }), /"f": Case Study excerpt explanation has 81 words, over 80/);
  assert.throws(over({ limitations: ["Short.", words(21)] }), /"f": Case Study limitation 2 has 21 words, over 20/);
});

const other = (title, fields = {}) => ({ title, line: "I did a thing.", ...fields });

test("accepts Other work with a repository link, a private repo or neither", () => {
  assert.doesNotThrow(() =>
    checkOtherWork([other("a", { viewSource: "https://github.com/camdnn/a" }), other("b", { viewSource: "private" }), other("c")]),
  );
});

test("rejects an Other work View Source that is a profile or not a GitHub URL", () => {
  assert.throws(() => checkOtherWork([other("p", { viewSource: PROFILE })]), /"p".*profile/);
  assert.throws(() => checkOtherWork([other("x", { viewSource: "#" })]), /"x".*GitHub/);
});

test("rejects an Other work line over its word budget", () => {
  assert.doesNotThrow(() => checkOtherWork([other("w", { line: words(35) })]));
  assert.throws(() => checkOtherWork([other("w", { line: words(36) })]), /"w": line has 36 words, over 35/);
});

test("Other work pending facts fail only in strict mode", () => {
  const pending = [other("d", { line: needs("restaurant count", "I built it.") })];
  assert.doesNotThrow(() => checkOtherWork(pending));
  assert.throws(() => checkOtherWork(pending, { strict: true }), /"d".*restaurant count/);
});

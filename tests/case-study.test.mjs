import { test } from "node:test";
import assert from "node:assert/strict";
import { CASE_STUDY_ROUTES, readPage, anchors, textOf } from "./build-output.mjs";

const REQUIRED_SECTIONS = [
  "What it does",
  "Why it matters",
  "What I built",
  "Code excerpt",
  "Evidence",
  "Known limitations",
];

/** Each <section> of a page as { heading, html, text }. */
function sections(html) {
  return [...html.matchAll(/<section[\s>][\s\S]*?<\/section>/g)].map(([section]) => ({
    heading: textOf(section.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)?.[1] ?? ""),
    html: section,
    text: textOf(section),
  }));
}

const sectionOf = (route, heading) => {
  const found = sections(readPage(route)).find((s) => s.heading === heading);
  assert.ok(found, `${route}: no "${heading}" section`);
  return found;
};

// A GitHub file URL pinned to a full commit SHA and anchored to a line range.
const LINE_ANCHORED = /^https:\/\/github\.com\/[^/]+\/[^/]+\/blob\/[0-9a-f]{40}\/[^#]+#L\d+-L\d+$/;

test("Case Study pages are generated for Flagship Projects only", () => {
  assert.deepEqual(CASE_STUDY_ROUTES.toSorted(), ["/work/calpoly-scheduler", "/work/constryke", "/work/factory-edge-gateway"]);
});

for (const route of CASE_STUDY_ROUTES) {
  test(`${route} has every required section, in order`, () => {
    const headings = sections(readPage(route)).map((s) => s.heading);
    assert.deepEqual(headings.filter((h) => REQUIRED_SECTIONS.includes(h)), REQUIRED_SECTIONS);
  });

  test(`${route}: the excerpt shows code and links to its exact lines at a pinned commit`, () => {
    const excerpt = sectionOf(route, "Code excerpt");
    assert.match(excerpt.html, /<pre[\s>][\s\S]*<code[\s>]/);
    const sources = anchors(excerpt.html).filter((a) => LINE_ANCHORED.test(a.href));
    assert.equal(sources.length, 1, "exactly one line-anchored source link");
  });

  test(`${route} has an Evidence list of links`, () => {
    const evidence = sectionOf(route, "Evidence");
    assert.match(evidence.html, /<ul[\s>]/);
    assert.ok(anchors(evidence.html).length >= 1);
  });

  test(`the Selected Work card links to ${route}`, () => {
    assert.ok(anchors(readPage("/")).some((a) => a.href === route && /Case study/.test(a.text)));
  });

  test(`${route} links back to Selected Work`, () => {
    assert.ok(anchors(readPage(route)).some((a) => a.href === "/#work" && /Selected Work/.test(a.text)));
  });
}

const FEG = "/work/factory-edge-gateway";

test("Factory Edge Gateway's excerpt is the commit-after-write consumer loop", () => {
  const excerpt = sectionOf(FEG, "Code excerpt");
  const [source] = anchors(excerpt.html).filter((a) => LINE_ANCHORED.test(a.href));
  assert.equal(
    source.href,
    "https://github.com/camdnn/factory-edge-gateway/blob/5799909aa78c28cbb9379dc49b9e0f166611d1d0/cmd/consumer/main.go#L151-L164",
  );
  const write = excerpt.text.indexOf("store.Insert(obs)");
  const commit = excerpt.text.indexOf("kc.CommitRecords(ctx, records...)");
  assert.ok(write >= 0 && commit > write, "the SQLite write comes before the offset commit");
  assert.match(excerpt.text, /INSERT OR IGNORE/);
});

test("Factory Edge Gateway's Evidence covers the README, ADR, tests, deployment and history", () => {
  const labels = anchors(sectionOf(FEG, "Evidence").html).map((a) => a.text);
  for (const expected of [/README/, /ADR 0001/, /replay test/i, /client edge-case test/i, /Pi deployment/i, /commit history/i]) {
    assert.ok(labels.some((l) => expected.test(l)), `missing ${expected} in ${labels.join(" | ")}`);
  }
});

test("Factory Edge Gateway states its known limitations plainly", () => {
  const { text } = sectionOf(FEG, "Known limitations");
  assert.match(text, /designed and containerized for a Raspberry Pi 4; hardware deployment in progress/);
  assert.match(text, /No CI/);
  assert.match(text, /single Kafka broker/i);
  assert.match(text, /No Kafka integration test/);
});

test("Factory Edge Gateway doesn't mention AI-assisted commits", () => {
  assert.doesNotMatch(textOf(readPage(FEG)), /\bAI\b|Claude|Copilot|assisted/i);
});

const CPS = "/work/calpoly-scheduler";

test("CalPoly Scheduler's excerpt is the backtracking schedule generator", () => {
  const excerpt = sectionOf(CPS, "Code excerpt");
  const [source] = anchors(excerpt.html).filter((a) => LINE_ANCHORED.test(a.href));
  assert.equal(
    source.href,
    "https://github.com/camdnn/CalPolySchedule/blob/6f319e92d02c7740d411dc71b9392c5771384224/CalPolySchedule/EasyApps/backend/routes/schedule.js#L131-L154",
  );
  assert.match(excerpt.text, /function sectionsConflict\(a, b\)/);
  assert.match(excerpt.text, /function buildSchedules\(groups, idx, current, results, limit\)/);
  for (const idea of [/course component/, /locked sections/, /100/, /top 15/, /average professor rating/, /miss the best/]) {
    assert.match(excerpt.text, idea);
  }
});

test("CalPoly Scheduler states its metric exactly, with its source", () => {
  assert.match(textOf(readPage(CPS)), /15,000\+ users with saved schedules \(source: production database\)/);
});

test("CalPoly Scheduler links to its live site", () => {
  assert.ok(anchors(readPage(CPS)).some((a) => a.href === "https://www.calpolyscheduler.com/"));
});

test("CalPoly Scheduler's Evidence covers the live site, CI, schema, scrapers and history", () => {
  const labels = anchors(sectionOf(CPS, "Evidence").html).map((a) => a.text);
  for (const expected of [/live site/i, /CI workflow/, /database schema/i, /scrapers/i, /commit history/i]) {
    assert.ok(labels.some((l) => expected.test(l)), `missing ${expected} in ${labels.join(" | ")}`);
  }
});

test("CalPoly Scheduler states its known limitations plainly", () => {
  const { text } = sectionOf(CPS, "Known limitations");
  assert.match(text, /No automated tests/);
  assert.match(text, /substring match on last name/);
  assert.match(text, /daily scrape is not currently scheduled/);
});

test("CalPoly Scheduler shows an optimized screenshot with dimensions and alt text", () => {
  const img = readPage(CPS).match(/<img\s[^>]*>/)?.[0];
  assert.ok(img, "no <img>");
  assert.match(img, /alt="[^"]{20,}"/);
  assert.match(img, /width="\d+"/);
  assert.match(img, /height="\d+"/);
  assert.match(img, /src="\/_next\/image\?url=%2Fimages%2Fcalpolyscheduler/, "served through next/image");
});

const CON = "/work/constryke";
const CON_BRANCH = "https://github.com/sawyervalin/irvinehacks2026/tree/pdf-text-parsing";

test("Constryke's excerpt is the ABA checksum and lookalike-domain checks", () => {
  const excerpt = sectionOf(CON, "Code excerpt");
  const [source] = anchors(excerpt.html).filter((a) => LINE_ANCHORED.test(a.href));
  assert.equal(
    source.href,
    "https://github.com/sawyervalin/irvinehacks2026/blob/2dca4f05f54684d334cc3fcc342a6327c39f3f74/risk_scoring.py#L76-L93",
  );
  assert.match(excerpt.text, /def aba_checksum_valid\(routing: str\) -> bool:/);
  assert.match(excerpt.text, /def is_lookalike_domain\(domain: str\) -> bool:/);
});

test("Constryke's View Source is the site owner's branch, alongside a My commits link", () => {
  const links = anchors(readPage(CON));
  assert.ok(links.some((a) => a.href === CON_BRANCH && /View Source/.test(a.text)));
  assert.ok(
    links.some((a) => a.href === `${CON_BRANCH.replace("/tree/", "/commits/")}/?author=camdnn` && /My commits/.test(a.text)),
  );
});

test("Constryke separates what the site owner built from what the team built", () => {
  const { text } = sectionOf(CON, "What I built");
  for (const part of [/ABA routing checksum/, /lookalike-domain/, /FBI IC3/, /PDF/, /behavioral-context/, /39 scenario tests/]) {
    assert.match(text, part);
  }
  assert.match(text, /Sawyer Valin and Seth built most of the Next\.js frontend and the Chrome extension/);
});

test("Constryke states its known limitations plainly", () => {
  const { text } = sectionOf(CON, "Known limitations");
  assert.match(text, /copied into main rather than merged/);
  assert.match(text, /No evaluation set/);
  assert.match(text, /trusted-domain list is fixed/);
});

test("Constryke's demo is a poster with a play button labeled with its duration", () => {
  const html = readPage(CON);
  const button = html.match(/<button\s[^>]*>[\s\S]*?<\/button>/g)?.find((b) => /aria-label="Play[^"]*demo/.test(b));
  assert.ok(button, "no play button");
  assert.match(button, /type="button"/);
  assert.match(button, /aria-label="[^"]*1 minute 31 seconds/);
  const img = button.match(/<img\s[^>]*>/)?.[0];
  assert.ok(img, "the poster is inside the button");
  assert.match(img, /src="\/_next\/image\?url=%2Fimages%2Fconstryke/, "poster served through next/image");
});

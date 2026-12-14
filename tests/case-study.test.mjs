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

const FEG_COMMIT = "628192d87634e05e086885f635da6fff21951cbc";
const FEG_REPO = "https://github.com/camdnn/factory-edge-gateway";

test("Factory Edge Gateway's excerpt saves the edge cursor only after Kafka acknowledges the write", () => {
  const excerpt = sectionOf(FEG, "Code excerpt");
  const [source] = anchors(excerpt.html).filter((a) => LINE_ANCHORED.test(a.href));
  assert.equal(source.href, `${FEG_REPO}/blob/${FEG_COMMIT}/cmd/edge/main.go#L97-L114`);
  const produce = excerpt.text.indexOf("kc.ProduceSync(ctx, records...)");
  const save = excerpt.text.indexOf("saveCursor(*statePath, cur)");
  assert.ok(produce >= 0 && save > produce, "the Kafka write comes before the cursor save");
  // The explanation, not the code's own comments, says why and covers the reconnect.
  const explanation = textOf(excerpt.html.replace(/<pre[\s>][\s\S]*?<\/pre>/, ""));
  assert.match(explanation, /acknowledge/i);
  assert.match(explanation, /recreated/i);
});

test("Factory Edge Gateway's Evidence covers the README, ADRs, recovery, cycles, CI, deployment and history", () => {
  const evidence = sectionOf(FEG, "Evidence");
  const links = anchors(evidence.html);
  for (const href of [
    `${FEG_REPO}/blob/${FEG_COMMIT}/README.md`,
    `${FEG_REPO}/tree/${FEG_COMMIT}/docs/adr`,
    `${FEG_REPO}/blob/${FEG_COMMIT}/cmd/edge/recover.go`,
    `${FEG_REPO}/blob/${FEG_COMMIT}/cmd/consumer/cycles.go`,
    `${FEG_REPO}/blob/${FEG_COMMIT}/.github/workflows/check.yml`,
    `${FEG_REPO}/tree/${FEG_COMMIT}/deploy/pi`,
    `${FEG_REPO}/commits/main`,
  ]) {
    assert.ok(links.some((a) => a.href === href), `missing ${href}`);
  }
  assert.match(links.find((a) => a.href.endsWith("/docs/adr")).text, /six ADRs/i);
  assert.match(links.find((a) => a.href.endsWith("check.yml")).text, /scripts\/check\.sh/);
  assert.match(evidence.text, /2,852 lines of Go tests across 13 files/);
  // Every link but commit history is pinned to the same commit.
  for (const a of links.filter((a) => !a.href.endsWith("/commits/main"))) assert.ok(a.href.includes(FEG_COMMIT), a.href);
});

test("Factory Edge Gateway's prose makes the verified Claims", () => {
  const prose = ["What it does", "Why it matters", "What I built"].map((h) => sectionOf(FEG, h).text).join(" ");
  assert.match(prose, /MTConnect Institute's public demo feed/);
  assert.match(prose, /INSERT OR IGNORE/);
  assert.match(prose, /\(instance_id, epoch, sequence\)/);
  assert.match(prose, /offsets only after the database write/);
  assert.match(prose, /Gap/);
  assert.match(prose, /snapshot/);
  assert.match(prose, /recovers its position from Kafka/);
  assert.match(prose, /median of (its|a program's) first 10 uninterrupted cycles/);
  assert.match(prose, /"drifting"/);
  assert.match(prose, /Raspberry Pi 4/);
});

test("Factory Edge Gateway states its known limitations plainly", () => {
  const { text } = sectionOf(FEG, "Known limitations");
  // Both became false at 628192d: the stack runs on a Pi 4, and CI runs scripts/check.sh.
  assert.doesNotMatch(text, /hardware deployment in progress|real hardware/i);
  assert.doesNotMatch(text, /No CI/);
  assert.match(text, /single Kafka broker/i);
  assert.match(text, /No Kafka integration test/);
});

test("Factory Edge Gateway doesn't mention AI-assisted commits", () => {
  assert.doesNotMatch(textOf(readPage(FEG)), /\bAI\b|Claude|Copilot|assisted/i);
});

const CPS = "/work/calpoly-scheduler";

test("CalPolyScheduler's excerpt is the branch-and-bound top-15 search, pinned at 0e279e6", () => {
  const excerpt = sectionOf(CPS, "Code excerpt");
  const [source] = anchors(excerpt.html).filter((a) => LINE_ANCHORED.test(a.href));
  assert.equal(
    source.href,
    "https://github.com/camdnn/CalPolySchedule/blob/0e279e6548aebaf9234be73381a9dcb3f01e0e1b/CalPolySchedule/EasyApps/backend/lib/search.js#L92-L127",
  );
  assert.match(excerpt.text, /const bestRest = new Array\(options\.length \+ 1\)\.fill\(0\);/);
  assert.match(excerpt.text, /function promising\(i, sum, days\)/);
  for (const idea of [/lecture or lab/, /top 15/, /professor rating/, /200 ms/]) {
    assert.match(excerpt.text, idea);
  }
  assert.doesNotMatch(excerpt.text, /first 100/);
});

test("CalPolyScheduler says why I built it, as plain copy", () => {
  const { text } = sectionOf(CPS, "Why it matters");
  assert.match(text, /overhearing students complain about Cal Poly's official schedule builder while planning registration/);
  assert.doesNotMatch(text, /\[Needs:/);
});

test("CalPolyScheduler's What I built covers the scrape, ratings and ingest", () => {
  const { text } = sectionOf(CPS, "What I built");
  for (const part of [/all 6 colleges/, /PolyRatings API/, /upsert/, /replaced per term/, /branch-and-bound/]) {
    assert.match(text, part);
  }
});

test("CalPolyScheduler states its metric exactly, with its source", () => {
  const text = textOf(readPage(CPS));
  assert.match(text, /2,500\+ users and 15,000\+ visits in its first month \(source: Cloudflare Analytics\)/);
  assert.doesNotMatch(text, /users with saved schedules/);
});

test("CalPolyScheduler links to its live site", () => {
  assert.ok(anchors(readPage(CPS)).some((a) => a.href === "https://www.calpolyscheduler.com/"));
});

test("CalPolyScheduler's Evidence covers the live site, CI, schema, scrapers and history", () => {
  const labels = anchors(sectionOf(CPS, "Evidence").html).map((a) => a.text);
  for (const expected of [/live site/i, /CI workflow/, /database schema/i, /scrapers/i, /commit history/i]) {
    assert.ok(labels.some((l) => expected.test(l)), `missing ${expected} in ${labels.join(" | ")}`);
  }
});

test("CalPolyScheduler states its known limitations plainly", () => {
  const { text } = sectionOf(CPS, "Known limitations");
  assert.match(text, /compact-day sort/);
  assert.match(text, /Lectures and labs aren't linked/);
  assert.match(text, /CI runs the frontend tests but not the 40 backend tests/);
  for (const stale of [/No automated tests/, /last name/, /not currently scheduled/, /first 100/]) {
    assert.doesNotMatch(text, stale);
  }
});

test("CalPolyScheduler's demo is a poster with a play button labeled with its duration", () => {
  const html = readPage(CPS);
  const button = html.match(/<button\s[^>]*>[\s\S]*?<\/button>/g)?.find((b) => /aria-label="Play[^"]*demo/.test(b));
  assert.ok(button, "no play button");
  assert.match(button, /type="button"/);
  assert.match(button, /aria-label="[^"]*3 minutes 5 seconds/);
  const img = button.match(/<img\s[^>]*>/)?.[0];
  assert.ok(img, "the poster is inside the button");
  assert.match(img, /width="\d+"/);
  assert.match(img, /height="\d+"/);
  assert.match(img, /src="\/_next\/image\?url=%2Fimages%2Fcalpolyscheduler-poster/, "poster served through next/image");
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
  for (const part of [
    /fraud-detection and scoring engine/,
    /risk_scoring\.py/,
    /ABA checksum/,
    /wire_pdf_parser\.py/,
    /domain_verification\.py/,
    /extraction\//,
    /routing-number, domain-age and lookalike-domain/,
    /FBI IC3 business email compromise reports/,
    /39 scenario tests/,
    /clean to fraudulent/,
  ]) {
    assert.match(text, part);
  }
  assert.match(text, /Seth wrote the FastAPI server/);
  assert.match(text, /Sawyer Valin and Seth built most of the Next\.js frontend and the Chrome extension/);
});

test("Constryke states its known limitations plainly", () => {
  const { text } = sectionOf(CON, "Known limitations");
  assert.match(text, /copied into main rather than merged/);
  assert.match(text, /No evaluation set/);
  assert.match(text, /trusted-domain list is fixed/);
  assert.match(text, /Gemini's JSON format is enforced by the prompt only, not a response schema/);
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

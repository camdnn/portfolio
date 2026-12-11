import { test } from "node:test";
import assert from "node:assert/strict";
import { readPage, anchors, textOf, redirects } from "./build-output.mjs";

/** The landing section of `/`: from its opening tag to its first `</section>`. */
function landing() {
  const html = readPage("/");
  const start = html.search(/<section[^>]*\sid="intro"/);
  assert.ok(start >= 0, "no landing section with id=\"intro\"");
  return html.slice(start, html.indexOf("</section>", start));
}

function hrefs(html) {
  return anchors(html).map((a) => a.href);
}

test("landing links to the resume PDF, GitHub, LinkedIn and email", () => {
  const links = hrefs(landing());
  assert.ok(links.includes("/resume.pdf"), `resume missing: ${links}`);
  assert.ok(links.includes("https://github.com/camdnn"), `GitHub missing: ${links}`);
  assert.ok(links.includes("https://www.linkedin.com/in/camden-mann-461249328/"), `LinkedIn missing: ${links}`);
  assert.ok(links.includes("mailto:camden.mann0105@gmail.com"), `email missing: ${links}`);
});

test("landing shows the approved copy and no bio paragraph", () => {
  const html = landing();
  assert.equal(textOf(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]), "Camden Mann");
  const paragraphs = [...html.matchAll(/<p[\s>][\s\S]*?<\/p>/g)].map((m) => textOf(m[0]));
  assert.deepEqual(paragraphs, [
    "Computer Science, Cal Poly San Luis Obispo · Graduating June 2027",
    "Seeking SWE and backend internships for Summer 2027",
  ]);
});

test("contact section shows the email as text linked with mailto:", () => {
  const html = readPage("/");
  const start = html.search(/<section[^>]*\sid="contact"/);
  assert.ok(start >= 0, "no contact section");
  const contact = html.slice(start, html.indexOf("</section>", start));
  assert.ok(
    anchors(contact).some(
      (a) => a.href === "mailto:camden.mann0105@gmail.com" && a.text === "camden.mann0105@gmail.com",
    ),
  );
});

test("Skills section, Skills nav item and private-repo popup are gone", () => {
  const html = readPage("/");
  assert.doesNotMatch(html, /id="skills"|href="\/#skills"/);
  assert.doesNotMatch(html, /<h2[^>]*>\s*Skills\s*<\/h2>/);
  assert.doesNotMatch(textOf(html), /Private Repository/);
});

test("old resume URLs redirect permanently to /resume.pdf", () => {
  for (const source of ["/camden-mann-resume.pdf", "/images/Resume%20-%20Camden%20Mann.pdf"]) {
    const rule = redirects().find((r) => r.source === source);
    assert.ok(rule, `no redirect from ${source}`);
    assert.equal(rule.destination, "/resume.pdf");
    assert.equal(rule.statusCode, 308);
  }
});

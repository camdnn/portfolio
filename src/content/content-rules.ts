// Content rules enforced at build time (spec: Implementation Decisions).
// Kept free of path aliases and runtime imports so the tests can load it
// directly with Node's type stripping.

import type { CaseStudy } from "./projects";

/** A fact still waiting on Camden. Renders as a visible "[Needs: …]" label. */
export type Pending = { needs: string; draft?: string };

/** Display text that may still be pending. */
export type Text = string | Pending;

export function needs(what: string, draft?: string): Pending {
  return draft === undefined ? { needs: what } : { needs: what, draft };
}

export function isPending(value: unknown): value is Pending {
  return typeof value === "object" && value !== null && typeof (value as Pending).needs === "string";
}

/** The minimum shape of a Selected Work entry that the rules inspect. */
type Entry = { title: string; viewSource: string; flagship?: true; caseStudy?: CaseStudy };

/**
 * Throws, listing every violation, if Selected Work breaks the rules:
 * 3–5 entries, each View Source is either "private" or a GitHub
 * repository/branch/file URL, never a profile, every Flagship Project
 * (and only a Flagship Project) has a Case Study, and every Case Study is
 * complete. With `strict`, any pending fact is also a violation.
 */
export function checkSelectedWork(entries: Entry[], { strict = false } = {}) {
  const errors: string[] = [];

  if (entries.length < 3 || entries.length > 5) {
    errors.push(`Selected Work must have 3–5 entries, found ${entries.length}`);
  }

  for (const { title, viewSource } of entries) {
    if (viewSource === "private") continue;
    const problem = viewSourceProblem(viewSource);
    if (problem) errors.push(`"${title}": View Source ${problem}, got "${viewSource}"`);
  }

  for (const { title, flagship, caseStudy } of entries) {
    if (flagship && !caseStudy) errors.push(`"${title}": a Flagship Project needs a Case Study, found no Case Study`);
    if (!flagship && caseStudy) errors.push(`"${title}": has a Case Study but is not a Flagship Project`);
    if (caseStudy) errors.push(...caseStudyProblems(caseStudy).map((p) => `"${title}": Case Study ${p}`));
  }

  if (strict) {
    for (const entry of entries) {
      for (const pending of findPending(entry)) {
        errors.push(`"${entry.title}": pending fact: ${pending.needs}`);
      }
    }
  }

  if (errors.length > 0) {
    throw new Error(`Content rules failed:\n- ${errors.join("\n- ")}`);
  }
}

// A GitHub file URL pinned to a full commit SHA, anchored to lines L<start>-L<end>.
const PINNED_LINES = /^https:\/\/github\.com\/[^/]+\/[^/]+\/blob\/[0-9a-f]{40}\/[^#]+#L(\d+)-L(\d+)$/;

/** Every way `cs` falls short of a complete Case Study. Fields are re-checked at runtime, not trusted to the types. */
function caseStudyProblems(cs: Partial<CaseStudy>): string[] {
  const problems: string[] = [];
  const present = (value: unknown) => isPending(value) || (typeof value === "string" && value.trim() !== "");

  for (const section of ["whatItDoes", "whyItMatters", "whatCamdenBuilt"] as const) {
    if (!present(cs[section])) problems.push(`is missing ${section}`);
  }
  if (!cs.evidence?.length) problems.push("has no Evidence");
  if (!cs.limitations?.length) problems.push("has no known limitations");

  const excerpt = cs.excerpt;
  if (!excerpt) return [...problems, "has no excerpt"];
  if (!present(excerpt.code)) problems.push("excerpt has no code");
  if (!present(excerpt.explanation)) problems.push("excerpt has no explanation");
  const lines = excerpt.sourceUrl?.match(PINNED_LINES);
  if (!lines) {
    problems.push(`excerpt must link to a line range at a pinned commit, got "${excerpt.sourceUrl}"`);
  } else {
    const expected = Number(lines[2]) - Number(lines[1]) + 1;
    const actual = excerpt.code.split("\n").length;
    if (actual !== expected) problems.push(`excerpt has ${actual} lines but links to L${lines[1]}-L${lines[2]}`);
  }
  return problems;
}

function findPending(value: unknown): Pending[] {
  if (isPending(value)) return [value];
  if (typeof value !== "object" || value === null) return [];
  return Object.values(value).flatMap(findPending);
}

/** Why `url` can't be a View Source, or undefined if it's a GitHub repository URL. */
function viewSourceProblem(url: string): string | undefined {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return "must be a GitHub repository URL";
  }
  if (parsed.protocol !== "https:" || parsed.hostname !== "github.com") {
    return "must be a GitHub repository URL";
  }
  // github.com/<owner> (with any query or fragment) is a profile, not a repository.
  if (parsed.pathname.split("/").filter(Boolean).length < 2) {
    return "is a GitHub profile, not a repository";
  }
}

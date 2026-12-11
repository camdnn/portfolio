// Content rules enforced at build time (spec: Implementation Decisions).
// Kept free of path aliases and runtime imports so the tests can load it
// directly with Node's type stripping.

import type { CaseStudy, OtherWork, Project } from "./projects";

/** A fact still waiting on the site owner. Renders as a visible "[Needs: …]" label. */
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
type Entry = Pick<Project, "title" | "viewSource" | "flagship" | "caseStudy"> &
  Partial<Pick<Project, "problem" | "role" | "result">>;

/** Word budgets, sized for a recruiter's 15–30 second scan. */
const CARD_BUDGETS = { problem: 20, role: 25, result: 25 } as const;
const SECTION_BUDGET = 60;
const EXPLANATION_BUDGET = 80;
const LIMITATION_BUDGET = 20;
const OTHER_WORK_BUDGET = 35;

/** Words separated by whitespace; a pending value counts its draft, or nothing without one. */
function wordCount(value: unknown): number {
  const text = isPending(value) ? (value.draft ?? "") : typeof value === "string" ? value : "";
  return text.split(/\s+/).filter(Boolean).length;
}

/** A violation if `value` is longer than `budget` words. */
function overBudget(name: string, value: unknown, budget: number): string[] {
  const count = wordCount(value);
  return count > budget ? [`${name} has ${count} words, over ${budget}`] : [];
}

/**
 * Throws, listing every violation, if Selected Work breaks the rules:
 * 3–5 entries, each View Source is either "private" or a GitHub
 * repository/branch/file URL, never a profile, every Flagship Project
 * (and only a Flagship Project) has a Case Study, and every Case Study is
 * complete, and no copy is over its word budget. With `strict`, any
 * pending fact is also a violation.
 */
export function checkSelectedWork(entries: Entry[], { strict = false } = {}) {
  const errors: string[] = [];

  if (entries.length < 3 || entries.length > 5) {
    errors.push(`Selected Work must have 3–5 entries, found ${entries.length}`);
  }

  for (const { title, viewSource } of entries) errors.push(...viewSourceErrors(title, viewSource));

  for (const entry of entries) {
    for (const [field, budget] of Object.entries(CARD_BUDGETS) as [keyof typeof CARD_BUDGETS, number][]) {
      errors.push(...overBudget(field, entry[field], budget).map((p) => `"${entry.title}": ${p}`));
    }
  }

  for (const { title, flagship, caseStudy } of entries) {
    if (flagship && !caseStudy) errors.push(`"${title}": a Flagship Project needs a Case Study, found no Case Study`);
    if (!flagship && caseStudy) errors.push(`"${title}": has a Case Study but is not a Flagship Project`);
    if (caseStudy) errors.push(...caseStudyProblems(caseStudy).map((p) => `"${title}": Case Study ${p}`));
  }

  if (strict) for (const entry of entries) errors.push(...pendingErrors(entry.title, entry));

  throwIfAny(errors);
}

/** The minimum shape of an Other work entry that the rules inspect. */
type OtherEntry = Pick<OtherWork, "title" | "line" | "viewSource">;

/**
 * Throws, listing every violation, if Other work breaks the rules: any View
 * Source follows the same rule as Selected Work, and no line is over its
 * word budget. With `strict`, any pending fact is also a violation.
 */
export function checkOtherWork(entries: OtherEntry[], { strict = false } = {}) {
  const errors: string[] = [];

  for (const { title, line, viewSource } of entries) {
    if (viewSource !== undefined) errors.push(...viewSourceErrors(title, viewSource));
    errors.push(...overBudget("line", line, OTHER_WORK_BUDGET).map((p) => `"${title}": ${p}`));
    if (strict) errors.push(...pendingErrors(title, line));
  }

  throwIfAny(errors);
}

/** A violation unless `viewSource` is "private" or a GitHub repository URL. */
function viewSourceErrors(title: string, viewSource: string): string[] {
  const problem = viewSource === "private" ? undefined : viewSourceProblem(viewSource);
  return problem ? [`"${title}": View Source ${problem}, got "${viewSource}"`] : [];
}

/** A violation for every pending fact inside `value`. */
function pendingErrors(title: string, value: unknown): string[] {
  return findPending(value).map((p) => `"${title}": pending fact: ${p.needs}`);
}

function throwIfAny(errors: string[]) {
  if (errors.length > 0) throw new Error(`Content rules failed:\n- ${errors.join("\n- ")}`);
}

// A GitHub file URL pinned to a full commit SHA, anchored to lines L<start>-L<end>.
const PINNED_LINES = /^https:\/\/github\.com\/[^/]+\/[^/]+\/blob\/[0-9a-f]{40}\/[^#]+#L(\d+)-L(\d+)$/;

/** Every way `cs` falls short of a complete Case Study. Fields are re-checked at runtime, not trusted to the types. */
function caseStudyProblems(cs: Partial<CaseStudy>): string[] {
  const problems: string[] = [];
  const present = (value: unknown) => isPending(value) || (typeof value === "string" && value.trim() !== "");

  for (const section of ["whatItDoes", "whyItMatters", "whatIBuilt"] as const) {
    if (!present(cs[section])) problems.push(`is missing ${section}`);
    problems.push(...overBudget(section, cs[section], SECTION_BUDGET));
  }
  cs.limitations?.forEach((limitation, i) => problems.push(...overBudget(`limitation ${i + 1}`, limitation, LIMITATION_BUDGET)));
  if (!cs.evidence?.length) problems.push("has no Evidence");
  if (!cs.limitations?.length) problems.push("has no known limitations");

  const excerpt = cs.excerpt;
  if (!excerpt) return [...problems, "has no excerpt"];
  if (!present(excerpt.code)) problems.push("excerpt has no code");
  if (!present(excerpt.explanation)) problems.push("excerpt has no explanation");
  problems.push(...overBudget("excerpt explanation", excerpt.explanation, EXPLANATION_BUDGET));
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

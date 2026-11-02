// Content rules enforced at build time (spec: Implementation Decisions).
// Kept free of path aliases and runtime imports so the tests can load it
// directly with Node's type stripping.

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
type Entry = { title: string; viewSource: string };

/**
 * Throws, listing every violation, if Selected Work breaks the rules:
 * 3–5 entries, and each View Source is either "private" or a GitHub
 * repository/branch/file URL that isn't the profile. With `strict`, any
 * pending fact is also a violation.
 */
export function checkSelectedWork(entries: Entry[], profileUrl: string, { strict = false } = {}) {
  const errors: string[] = [];

  if (entries.length < 3 || entries.length > 5) {
    errors.push(`Selected Work must have 3–5 entries, found ${entries.length}`);
  }

  const profile = profileUrl.replace(/\/+$/, "");
  for (const { title, viewSource } of entries) {
    if (viewSource === "private") continue;
    if (viewSource.replace(/\/+$/, "") === profile) {
      errors.push(`"${title}": View Source is the GitHub profile, not a repository`);
    } else if (!/^https:\/\/github\.com\/[^/]+\/[^/]+/.test(viewSource)) {
      errors.push(`"${title}": View Source must be a GitHub repository URL, got "${viewSource}"`);
    }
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

function findPending(value: unknown): Pending[] {
  if (isPending(value)) return [value];
  if (typeof value !== "object" || value === null) return [];
  return Object.values(value).flatMap(findPending);
}

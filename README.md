# Camden Mann · Portfolio

A static, server-rendered portfolio built with Next.js (App Router), React, Tailwind CSS v4 and Geist. The home page shows the landing section, Selected Work, Other work and Contact. Each Flagship Project gets a Case Study page at `/work/<slug>`.

Terms used below (Selected Work, Flagship Project, Case Study, View Source, Evidence, Claim) are defined in [`GLOSSARY.md`](GLOSSARY.md). The design and its decisions are in [`.scratch/portfolio-redesign/spec.md`](.scratch/portfolio-redesign/spec.md).

## Commands

You need Node.js 22.18 or newer. The tests import the TypeScript content rules directly, which relies on Node's built-in type stripping.

```bash
npm install
npm run dev      # dev server at http://localhost:3000
npm run build    # production build; also runs the content rules
npm start        # serve the production build
npm run lint     # ESLint
npm test         # builds first (pretest), then runs tests/*.test.mjs
```

The tests use Node's built-in test runner and read the HTML that `next build` prerenders for `/` and each `/work/<slug>` (`tests/build-output.mjs`). They check only what a reviewer or a screen reader would see in that HTML: links, landmarks, headings, metadata, media and copy. To run one file against an existing build, use `node --test tests/case-study.test.mjs`.

## Where the content lives

All copy and links live in `src/content/`. Components never hard-code a Claim.

- `src/content/profile.ts`: name, education, the roles sought, email, GitHub, LinkedIn and the resume URL. The phone number is never added here.
- `src/content/projects.ts`:
  - `SELECTED_WORK`: the Flagship Projects in display order, each with its card fields, its `caseStudy` and its `media`.
  - `OTHER_WORK`: the one-line entries.
- `src/content/content-rules.ts`: the rules below, and `needs()` for facts that are still pending.

Static files live in `public/`:

- The resume is `public/resume.pdf`, served at `/resume.pdf`. The old URLs `/camden-mann-resume.pdf` and `/images/Resume - Camden Mann.pdf` redirect to it (`next.config.ts`).
- Posters go in `public/images/` and demo videos in `public/videos/`. Re-encode a video before adding it: H.264, about 720p, faststart, no audio, under 4 MB. `tests/media.test.mjs` checks the size and faststart.

## Content rules

`projects.ts` calls `checkSelectedWork` and `checkOtherWork` when it loads, so any `next build` fails if the content breaks a rule:

- Selected Work has 3–5 entries.
- Every View Source is a GitHub repository, branch, directory or file URL, or `"private"`, which is shown as a label with no link. It is never the bare profile (`github.com/camdnn`, with or without a query or fragment) and never `#`. Other work links follow the same rule. Linking only public repositories is up to you: the build can't see a repository's visibility, so check it in a private window.
- Every project marked `flagship: true` has a complete Case Study, and only Flagship Projects have one. A complete Case Study has:
  - what it does, why it matters and what I built;
  - one excerpt whose source URL is a GitHub blob URL at a full 40-character commit SHA, anchored `#L<start>-L<end>`, with exactly that many lines of code;
  - an explanation;
  - at least one Evidence link and at least one known limitation.
- Word budgets, counting whitespace-separated words:

  | Field | Limit |
  |---|---|
  | Card problem | 20 |
  | Card role | 25 |
  | Card result | 25 |
  | Each Case Study section | 60 |
  | Excerpt explanation | 80 |
  | Each limitation | 20 |
  | Other work line | 35 |

The tests add a few rules of their own: the banned Claims and banned words (`tests/content.test.mjs`), "Camden" only inside the full name, no `<video>` before a click and never `autoplay`.

Writing rules that no code checks:

- Every Claim traces to a repository, the resume or my direct answer.
- Copy is first person and specific.
- Code excerpts are pasted verbatim from the pinned commit. In a template literal, escape any backtick, backslash or `${`.

## Pending facts and `STRICT_CONTENT`

A fact that isn't confirmed yet is written as `needs("what is missing", "optional draft")`. The page shows it as a highlighted "[Needs: …]" label, followed by the draft if there is one, so nothing invented ships silently.

By default, pending facts are allowed, so previews still build. With `STRICT_CONTENT` set to any non-empty value, every pending fact is a rule violation:

```bash
STRICT_CONTENT=1 npm run build   # fails, naming each pending fact
STRICT_CONTENT=1 npm test        # also checks that no page contains "[Needs:"
```

To gate deploys, set `STRICT_CONTENT=1` for production builds only. On Vercel, that's Project Settings → Environment Variables, scoped to Production. A production deploy then fails until every placeholder is filled in, while preview deploys keep building.

## Layout code

- `src/app/page.tsx`: the home page.
- `src/app/work/[slug]/page.tsx`: the Case Study pages. They are statically generated for Flagship Projects only.
- `src/app/layout.tsx`: metadata, the skip link, the header and footer, and the pre-paint theme script.
- `src/app/globals.css`: the theme. Colors are custom properties with a dark override, plus the focus ring and the reduced-motion rules.
- `src/components/`: there are only two client components, `theme-toggle.tsx` (which persists the choice to `localStorage`) and `click-to-play-video.tsx` (which mounts `<video>` only after a click).

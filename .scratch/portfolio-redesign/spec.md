# Spec: Portfolio redesign — evidence-first, code-centered

Status: ready-for-agent

Vocabulary follows `GLOSSARY.md` (Selected Work, Flagship Project, Case Study, View Source, Evidence, Claim).

## Problem Statement

Camden is applying for SWE and backend internships for Summer 2027. A hiring manager gives the current portfolio 15–30 seconds, and in that window it shows decoration (grain overlay, drifting orbs, outlined name, scroll fade-ups) and a generic self-description rather than evidence. A technical interviewer who digs deeper hits dead ends:

- View Source links that go to `#`, `null`, or private repositories.
- A skills grid with no context.
- Claims the repositories don't support ("consistent high scores", unqualified usage claims).
- No way to see what Camden personally built on team projects.

Camden's strongest backend work, Factory Edge Gateway, isn't on the site at all.

The site also has engineering problems:

- About 39 MB of video loads eagerly on the home page, and the images aren't optimized.
- The theme doesn't follow the system setting or persist between visits.
- Hover styling is driven by JavaScript, so it ignores keyboard focus.
- Motion ignores `prefers-reduced-motion`.
- The whole site is one 868-line client component.

## Solution

A calm, minimal, server-rendered site built for two depths of review:

1. **The 15–30 second scan.** A landing section shows Camden's name and approved factual positioning, with immediate links to Resume, GitHub, LinkedIn and Email. Directly below it, Selected Work shows 3–5 projects. Each card states the problem, Camden's role, the tech in context, an honest result or lesson, and a prominent View Source link.
2. **The several-minute review.** Each Flagship Project gets a short Case Study page. It answers what the project does, why it matters, what Camden personally built and how to inspect it quickly. It includes one real code excerpt with a plain-language explanation and a list of Evidence (README, tests, ADRs, CI, deployment).

Everything else (Distributed Kafka Taskflow, Security Vulnerability Analyzer, NEAT Dino, the Online Ordering Platform, the Algebra Learning Platform) goes in a one-line-each Other work list, followed by a concise Contact section.

Visual direction:

- The existing warm neutrals plus a single deep-blue accent, used only for focus rings and one primary action per area (Resume, each card's View Source, the Case Study's View Source, the Contact email). Other links are neutral. See `docs/ui-rules.md` and `.scratch/ui-rules/spec.md`.
- Clean type and generous spacing.
- Motion only on hover and focus, disabled under reduced motion.

## User Stories

1. As a hiring manager, I want to see Camden's name, school and graduation date, and the roles they're seeking within the first screen, so that I can decide in seconds whether they fit my opening.
2. As a hiring manager, I want Resume, GitHub, LinkedIn and Email links visible without scrolling, so that I can act on my decision immediately.
3. As a hiring manager, I want to open the resume as a PDF at a clean URL, so that I can forward it to my team.
4. As a hiring manager, I want the email shown as visible text and a `mailto:` link, so that I can copy it or click it.
5. As a hiring manager, I want to see the strongest 3–5 projects immediately below the landing section, so that I don't scroll past filler.
6. As a hiring manager, I want each project card to state the real problem in one sentence, so that I understand why it exists.
7. As a hiring manager, I want each card to state Camden's specific role and contribution, so that I can tell solo work from team work.
8. As a hiring manager, I want the technologies shown in the context of each project, so that I can map them to my stack without reading a skill list.
9. As a hiring manager, I want each card to state an honest result, tradeoff or lesson, so that I can judge Camden's self-awareness and impact.
10. As a hiring manager, I want any usage metric to say what it counts and where the number comes from, so that I can trust it.
11. As a technical interviewer, I want a prominent View Source link on every project that goes to the most relevant repository, branch or directory, so that I can inspect the code in one click.
12. As a technical interviewer, I want View Source never to point at Camden's GitHub profile or a private repository, so that I don't hit a dead end.
13. As a technical interviewer, I want a live demo link where one exists, so that I can try the product.
14. As a technical interviewer, I want a Case Study for each Flagship Project, so that I can understand the design in a few minutes.
15. As a technical interviewer, I want each Case Study to answer "what does this do, why does it matter, what did Camden build, how do I inspect it", so that I can prepare interview questions.
16. As a technical interviewer, I want a short, real code excerpt on each Case Study with a plain-language explanation of the decision it shows, so that I can assess engineering judgment quickly.
17. As a technical interviewer, I want every excerpt to link to its exact file and line range in the repository, so that I can verify it's real and see its context.
18. As a technical interviewer, I want an Evidence list on each Case Study (README, tests, ADRs, CI, deployment config, commit history), so that I know where to look.
19. As a technical interviewer, I want honest limitations stated (for example, the schedule generator ranks only the first 100 schedules it finds), so that the Claims hold up under questioning.
20. As a technical interviewer reviewing a team project, I want the Case Study to separate what Camden built from what teammates built, and to name the co-developers, so that credit is clear.
21. As a technical interviewer reviewing Constryke, I want View Source to point to Camden's branch, because their work isn't attributed on `main`, so that I see their actual commits.
22. As a technical interviewer for a backend role, I want Factory Edge Gateway shown first, so that I see backend depth first.
23. As a visitor, I want Other work listed as one line per entry, so that I see Camden's breadth without clutter.
24. As a visitor, I want demo videos to load only when I choose to play them, so that the page loads quickly on mobile data.
25. As a visitor, I want demo videos to have a poster image and visible controls and never autoplay, so that I stay in control.
26. As a visitor, I want images served at an appropriate size and format, so that the page is fast.
27. As a visitor, I want the site to follow my system light/dark setting by default, so that it's comfortable to read.
28. As a visitor, I want a theme toggle that remembers my choice without a flash of the wrong theme, so that the site respects my preference.
29. As a visitor who prefers reduced motion, I want all non-essential motion turned off, so that the site is comfortable to use.
30. As a keyboard user, I want every link and control reachable with Tab and given a visible focus ring, so that I can navigate without a mouse.
31. As a keyboard user, I want a skip-to-content link, so that I can bypass the navigation.
32. As a screen reader user, I want semantic landmarks, a logical heading order and accessible names on icon-only links, so that the structure makes sense.
33. As a screen reader user, I want external links and links that open a PDF to say so, so that I'm not surprised.
34. As a low-vision visitor, I want text and accent colors to meet WCAG AA contrast or better in both themes, so that I can read everything.
35. As a mobile visitor, I want the layout to work from 320px wide up with no horizontal scrolling, so that I can review on my phone.
36. As someone sharing the link, I want a descriptive page title, a meta description and an Open Graph preview, so that the link looks credible in Slack or LinkedIn.
37. As a visitor following a Case Study link, I want a clear way back to Selected Work, so that I can keep browsing.
38. As Camden, I want all project content kept in one typed data module, so that I can update Claims, links and excerpts without touching layout code.
39. As Camden, I want missing facts to render as clearly labeled placeholders, so that nothing invented ever ships silently.
40. As Camden, I want the build to fail if a project has no View Source, links to my GitHub profile, or a Flagship Project lacks Case Study content, so that the site's rules are enforced.

## Implementation Decisions

**Stack**
- Keep Next.js (App Router), React, Tailwind v4 and Geist.
- Remove `framer-motion` and `react-icons`. Keep `lucide-react` for the few icons still needed. GitHub and LinkedIn marks come from the existing `social-icons` component or inline SVG.
- The site is static and server-rendered. The only client components are the theme toggle and the click-to-play video, which must mount `<video>` only after a click.

**Content model**
- One typed content module owns the profile, Selected Work, the Case Studies and Other work. Components never hard-code Claims.
- A project has:
  - slug, title, problem, role, tech
  - result (a result, tradeoff or lesson)
  - optional live URL and View Source URL
  - optional "My commits" URL
  - optional co-developers
  - optional media (poster image plus an optional video)
  - an optional Case Study
- An Other work entry has a title, one line, an optional View Source URL (public repositories only) and optional media.
- A Case Study has:
  - what-it-does, why-it-matters and what-Camden-built sections
  - one excerpt: the code, language, source URL with line anchors and an explanation
  - a list of Evidence links
  - a list of known limitations
- A placeholder value type renders as a visibly labeled "[Needs: …]" element. It's used wherever a fact is still pending.
- Content invariants are checked at build time:
  - 3–5 Selected Work entries
  - every View Source is a repository, branch or file URL, never the bare profile
  - every Flagship Project has a complete Case Study

**Routes**
- `/`: landing, then Selected Work, Other work and Contact.
- `/work/[slug]`: statically generated for Flagship Projects only.

**Landing copy** (approved)
- Name.
- "Computer Science, Cal Poly San Luis Obispo · Graduating June 2027".
- "Seeking SWE and backend internships for Summer 2027".
- No bio paragraph.

**Selected Work** (approved order, revised 2026-12-10): exactly the three Flagship Projects. Every Claim below is from the verified list in Further Notes; keep the wording close to it.
1. **Factory Edge Gateway**: Flagship. Solo. Go, Apache Kafka, SQLite, Docker.
   - Streams live MTConnect data from the MTConnect Institute's public Okuma lathe and Mazak mill demo feed through Kafka to a status board (each machine's state, part count, alarms). Always say it's the public demo feed, not machines Camden operates.
   - No data loss on outages: the edge saves its read position only after Kafka confirms each write (`cmd/edge/main.go`, `ProduceSync` then `saveCursor`); the consumer stores each record once with `INSERT OR IGNORE` on a primary key of `(instance_id, epoch, sequence)` (`store.go`) and commits Kafka offsets only after the database write (`consume.go`).
   - Detects when the agent's buffer moved past unread data, reports a Gap and resumes from a snapshot; recovers its position from Kafka if the cursor file is lost (`cmd/edge/recover.go`).
   - Cycle-time monitoring: the baseline is the median of a program's first 10 uninterrupted cycles; programs running long are flagged "drifting" (`cmd/consumer/cycles.go`).
   - 2,852 lines of Go tests across 13 files, run in GitHub Actions via `scripts/check.sh`. Six ADRs in `docs/adr`.
   - Runs on a Raspberry Pi 4 over Tailscale (README roadmap, checked in `dab396f`). All links pin `628192d`.
   - Excerpt: `cmd/edge/main.go` L97–L114 at `628192d` (`ProduceSync` → `saveCursor`, including the topic-recreated reconnect). The explanation says why the cursor is saved only after Kafka acknowledges the write.
   - No mention of AI-assisted commits (Q27).
2. **CalPolyScheduler**: Flagship. Solo. Node.js/Express, PostgreSQL, Python/Scrapy, React. Live site and repo.
   - (Resolved 2026-12-11) "I built it after overhearing students complain about Cal Poly's official schedule builder while planning registration." The complaints were overheard, not surveyed, so no specific complaint is named.
   - Metric: "2,500+ users and 15,000+ visits in its first month (source: Cloudflare Analytics)". It replaces the old "15,000+ users with saved schedules" everywhere.
   - Excerpt (revised 2026-12-11): the branch-and-bound top-15 search in `backend/lib/search.js` L92–L127 at `0e279e6`: one group per lecture or lab, scored by average professor rating, a branch dropped once it can't beat the 15th schedule, so the rating and fewest-days sorts return the true top 15.
   - Limitations (revised 2026-12-11): the compact-day sort can't be bounded and stops at a 200 ms budget with its best so far; lectures and labs aren't linked yet; CI doesn't run the 40 backend tests.
   - Scrapy spiders collect every section across all 6 colleges; ratings come from the PolyRatings API and are upserted into PostgreSQL; class offerings are replaced per term in one transaction.
3. **Constryke**: Flagship. IrvineHacks 2026, team of 3 with Sawyer Valin and Seth. Python, Gemini, Next.js.
   - Camden built the fraud-detection and scoring engine: `risk_scoring.py` (including the ABA checksum helper), `wire_pdf_parser.py`, `domain_verification.py` and `extraction/`.
   - Gemini pulls bank details, senders and domains from messy text into a set JSON format. Limitation: the format is enforced by the prompt only, not a response schema.
   - A weighted score combines routing-number, domain-age and look-alike-domain checks; the weights were set by hand from FBI IC3 business email compromise reports.
   - 39 tests, including synthetic documents ranging from clean to fraudulent.
   - Credit: Seth wrote the FastAPI server; Sawyer Valin and Seth built most of the frontend and the Chrome extension.
   - View Source points to Camden's `pdf-text-parsing` branch (main doesn't credit Camden), plus a My commits link. "AI-driven" approved.
   - Excerpt: the ABA checksum and look-alike-domain checks (`risk_scoring.py` L76–L93 at `2dca4f0`).

**Other work** (revised 2026-12-10)
- In this order, one line each, first person:
  1. Distributed Kafka Taskflow: team of 2 with Roan Morgan. View Source: the repository.
  2. Security Vulnerability Analyzer: team of 2 with Curren Sebastian. Camden built the evaluation harness (`eval/matcher.py` and its tests), which matches the AI's findings to known planted bugs; not the scanner skills. View Source: `github.com/camdnn/security-skills/tree/<sha>/eval`.
  3. NEAT Dino: a fork of Roan Morgan's dinogameevo; Camden wrote the NEAT loop, game and sprites. Private repo, no link.
  4. Online Ordering Platform, with the Pretzl demo video. [Needs: is this DART Ordering? number of restaurants.]
  5. Algebra Learning Platform (The Codebase; led 5 developers), with the MuchoMath demo video.
- Only public repositories Camden co-authored get a View Source link. Wording comes from the resume or Camden's answers.
- Not listed: LLEAP, freelance work, the MapReduce assignment and the crawler (coursework; the crawler repository is private). If they're ever listed, they're labeled as coursework and never as a "distributed search engine".

**Removed**
- The skills grid and the Skills nav item.
- The grain overlay, orbs, outlined name and scroll animations.
- The "Private Repository" popup.
- The phone number is never shown.

**Theme**
- Colors are CSS custom properties on `:root`, with a dark-mode override.
- The system preference is the default. A pre-paint inline script applies the stored choice, so there's no flash. The toggle persists to `localStorage`, wrapped in try/catch.
- Accent: `#1E3A8A` light / `#93A8F4` dark, declared in OKLCH (`oklch(37.9% 0.1378 265.5)` / `oklch(74.5% 0.1126 271.6)`).

**Motion**
- CSS transitions on hover and focus only.
- Everything is disabled under `prefers-reduced-motion: reduce`.
- No smooth scroll under reduced motion.

**Media**
- Videos are re-encoded with ffmpeg (H.264, about 720p, target under 4 MB each).
- Each video is rendered as a poster image plus a play button. Clicking mounts a `<video controls>` element. There's no autoplay, and `preload` is set to none.
- Images go through `next/image` with explicit dimensions.
- Oversized PNGs are re-exported.

**Resume**
- Served at `/resume.pdf` from `public/resume.pdf`, a copy of Camden's FDE resume (`Resume - Camden Mann FDE.pdf`). Every resume link points there.
- `/camden-mann-resume.pdf` and `/images/Resume - Camden Mann.pdf` redirect to `/resume.pdf`. The stray copies in `public/` and `public/videos/` are deleted.
- The PDF shows Camden's phone number; that is Camden's choice. The site's pages still never show it.

**Metadata**
- Title, description, Open Graph and Twitter card, canonical URL [Needs: production domain], and a favicon.

**README**
- The portfolio README is replaced with run instructions and a pointer to the content module.

## Testing Decisions

- **One seam: the production build output.**
  - `next build` prerenders every route to static HTML.
  - A test suite using Node's built-in test runner (no new dependency) reads the prerendered HTML for `/` and each `/work/[slug]`, and asserts on external behavior only.
- **Assertions:**
  - The landing section has links to the Resume PDF, GitHub, LinkedIn and `mailto:`.
  - Every Selected Work entry has exactly one View Source link, and none points at the bare profile URL. Entries marked private have no link.
  - There are 3–5 Selected Work entries, and each Flagship Project has a Case Study page.
  - Each Case Study page has its required sections, one excerpt linking to a line-anchored source URL, and an Evidence list.
  - No `<video autoplay>` exists, and no video element is present before user interaction.
  - Every page has exactly one `<h1>`, `<main>` and `<nav>` landmarks, a skip link, and an accessible name on every icon-only link.
  - No placeholder ("[Needs:") ships when the `STRICT_CONTENT` environment variable is set. This lets Camden gate the final deploy.
- A good test checks what a reviewer or assistive technology would observe in the HTML, not component internals.
- **Gates:**
  - `npm run lint` and `npm run build` must pass.
  - Manual checks: keyboard pass, reduced-motion pass, a 320px viewport check, and Lighthouse (aim for 95+ Accessibility and Performance on mobile).
- **Prior art:** none in this repo; it has no tests. Factory Edge Gateway's replay test is the model for testing one property end to end.

## Out of Scope

- Changes to other repositories. These are tracked as tickets in `.scratch/external-repo-fixes/`: CalPolySchedule README, scrape cron, Constryke attribution, and tickets 05 (Taskflow cleanup) and 06 (Factory Edge polish). The resume domain fix (04) and graduation date (07) are resolved by the FDE resume.
- Editing the resume PDF.
- A blog, CMS, analytics, contact form, testimonials or an about page.
- Case Studies for anything in Other work.
- Any new headline, slogan, bio or metric not approved by Camden.

## Further Notes

**Resolved decisions (Camden accepted all recommendations, 2026-11-01).**
- Q17: (superseded 2026-12-10) Graduating June 2028; summer 2028.
- Q18: (superseded 2026-12-10) "15,000+ users with saved schedules"; named "CalPoly Scheduler".
- Q19: Accent `#1E3A8A` light / `#93A8F4` dark.
- Q20: Constryke View Source points to Camden's branch, plus a My commits link.
- Q21: The NEAT Dino result is a lesson-based draft. Camden must approve it before strict mode passes.
- Q22: Other work list as specified.
- Q23: Selected Work order as specified (superseded 2026-12-10).
- Q24: NEAT Dino shows "Private repo" with no link until the repository is public.
- Q25 and Q26: tickets 05 and 06 filed. (Pi wording superseded 2026-12-10: it runs on a Pi 4.)
- Q27: AI-assisted commits are not mentioned on the site.

**Revision (Camden, 2026-12-10).**
- Flagship Projects, in order: Factory Edge Gateway, CalPolyScheduler, Constryke. Selected Work holds only these three.
- Distributed Kafka Taskflow moves to Other work because it overlaps with the Gateway (both use Kafka). Its test-file bug was fixed in `33bf2e1`; don't mention it.
- Graduating June 2027; seeking SWE and backend internships for Summer 2027.
- CalPolyScheduler (one word) is the display name; the slug stays `calpoly-scheduler`. No project dates are shown.
- The Pi now runs the stack (README, `dab396f`), so the "hardware deployment in progress" wording and limitation are removed.
- (2026-12-11) CalPolySchedule's PRs #8 and #9 replaced the "first 100" generator with a branch-and-bound top-15 search and fixed professor matching. Camden chose to re-pin the excerpt and replace the old limitations (ticket 05).
- The ABA checksum helper is Camden's (`git blame`: camdnn, `35b3b8e`); main's copy under Seth's name is the copy-not-merge problem already stated.

**Banned Claims** (unsupported; the build's content test rejects them): "sub-millisecond", "78 sections per group", "consistent high scores", "MIT 6.824", "distributed search engine", "containerized worker cluster", "replicates output files", "6 seed URLs", and for the Gateway "hardware abstraction layer", "goroutine per machine" and "race detector".

**Open facts** (rendered as "[Needs: …]"; `STRICT_CONTENT` blocks deploy until filled):
- ~~The specific complaint students had about Cal Poly's official schedule builder.~~ Resolved 2026-12-11: Camden overheard the complaints while students planned registration, and chose wording that names no specific complaint.
- Online Ordering Platform: is this DART Ordering, and for how many restaurants?

**Content rules.** All Claims must trace to a repository, Camden's resume or Camden's direct answer. These words are banned unless Camden approves them: passionate, innovative, cutting-edge, world-class, "crafting digital experiences", and generic "I build…" statements.

**Rollback.** The redesign ships as one branch. The current site stays on `main` until the new one is approved.

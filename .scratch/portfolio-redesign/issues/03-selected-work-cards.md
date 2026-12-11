# 03: Selected Work cards with content rules

**What to build:** Below the landing section, Selected Work shows exactly five projects in this order: Factory Edge Gateway, CalPoly Scheduler, Distributed Kafka Taskflow, Constryke, NEAT Dino. Each card states the real problem, Camden's specific role (naming co-developers on team projects), the tech in context, and an honest result, tradeoff or lesson. Each card has a prominent View Source link to the most relevant repository, branch or directory, plus Live demo and My commits links where they exist. NEAT Dino shows "Private repo" with no link, and its lesson renders as a visible "[Needs: …]" placeholder until Camden approves it. The build enforces the content rules.

**Blocked by:** 02

**Status:** ready-for-agent

- [x] The content file owns all Selected Work Claims, with wording and facts as in the spec's Implementation Decisions. Exact View Source targets and commit SHAs are in the session handoff, or can be re-verified from the repos.
- [x] CalPoly Scheduler shows "15,000+ users with saved schedules (production database)". Constryke may say "AI-driven". Unsupported claims ("consistent high scores", "actively used by students") are gone.
- [x] The build fails if Selected Work has fewer than 3 or more than 5 entries, if a View Source is not a GitHub URL, or if it equals the GitHub profile.
- [x] With `STRICT_CONTENT` set, the build fails while any pending fact remains.
- [x] The old single client page is replaced by server-rendered components, and `framer-motion` and `react-icons` are uninstalled.
- [x] Tests assert one View Source per entry (none for a private repo), none pointing at the bare profile, and 3–5 entries.
- [x] Lint, build and tests pass.

## Comments

**2026-11-01 (from ticket 01):** `framer-motion` is already uninstalled (it had no remaining imports). Only `react-icons` is left to remove.

**2026-11-01 (implemented on branch `portfolio-redesign`, commit `ec02332`):** `src/content/projects.ts` owns the five Selected Work entries (problem, role, tech, result, View Source, optional live demo and My commits). Facts were re-verified against the repos: Taskflow commit authorship (Roan Morgan: ADS-B producer and dashboard), in-memory duplicate detection (`worker.go` `sync.Map`), the 100-result generator cap (`schedule.js`), and the Constryke branch, contributors and commits. `src/content/content-rules.ts` holds the `Pending`/`needs()` placeholder type and `checkSelectedWork`, which runs when `projects.ts` loads, so a broken rule fails `next build`; `STRICT_CONTENT=1 npm run build` fails today on the NEAT Dino lesson (checked). Cards are server components (`project-card.tsx`, `content-text.tsx`); `react-icons` is uninstalled. The section id is now `#work` and the nav label "Work". Cards are text-only for now: the old images and eager videos are gone, and the screenshot and click-to-play video come back in tickets 05–07. Online Ordering, Algebra Tutor and LLEAP are off the page until ticket 07. New tests: `selected-work` (build output) and `content-rules` (loads the rules module directly via Node's type stripping, to prove the failure cases); `content` gains the strict-mode placeholder check.

**2026-11-01 (review follow-ups):** `npm test` now builds first (`pretest`), so it can't pass on a stale `.next`. The View Source rule parses the URL and rejects any `github.com/<owner>` page, including ones with a query or fragment (e.g. `?tab=repositories`); it no longer takes the profile URL as an argument.

**2026-12-10 (reopened: verified-facts revision, see the spec's "Revision" in Further Notes):**
- [x] Selected Work is exactly Factory Edge Gateway, CalPolyScheduler, Constryke, all `flagship: true`. Distributed Kafka Taskflow and NEAT Dino leave `SELECTED_WORK` (they move to Other work in ticket 07).
- [x] The display name is "CalPolyScheduler"; the slug stays `calpoly-scheduler`.
- [x] Card Claims match the spec's revised Selected Work, within ticket 09's word budgets. The CalPolyScheduler metric is "2,500+ users and 15,000+ visits in its first month (source: my site analytics)"; the old "15,000+ users with saved schedules" is gone everywhere, tests included.
- [x] The Factory Edge card says the data is the MTConnect Institute's public Okuma and Mazak demo feed, and drops the old Pi "in progress" sentence.
- [x] Constryke's card role keeps crediting Sawyer Valin and Seth.
- [x] Tests expect three entries in the new order. Lint, build and tests pass.

**2026-12-10 (revision implemented, branch `portfolio-redesign`, uncommitted pending review):** `SELECTED_WORK` is now Factory Edge Gateway, CalPolyScheduler, Constryke, all flagships. Distributed Kafka Taskflow and NEAT Dino are removed, so they're off the page until ticket 07 adds Other work. Card Claims were rewritten from the spec's verified list, within budget: the Gateway role names the MTConnect Institute's public Okuma and Mazak demo feed (and drops the CNC simulator and "real machines"); its result is the no-data-loss claim. The CalPolyScheduler result carries the new analytics metric and the first-100 tradeoff. Constryke's role credits Seth (FastAPI server) and Sawyer Valin and Seth (frontend and extension); its result is the hand-set IC3 weights and the 39 tests. The Case Study's "Why it matters" also swaps in the new metric, so the old one is gone everywhere; the rest of that page (the complaint placeholder, alt text, metadata) is ticket 05. Tests: `selected-work` expects three entries in order, each linking to a Case Study, the new metric, the demo-feed wording, and no "users with saved schedules"; `case-study` asserts the new metric. `STRICT_CONTENT=1 npm run build` now passes, because the NEAT Dino lesson was the only pending fact; ticket 05's complaint placeholder will make it fail again.

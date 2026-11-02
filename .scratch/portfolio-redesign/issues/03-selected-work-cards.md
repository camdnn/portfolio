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

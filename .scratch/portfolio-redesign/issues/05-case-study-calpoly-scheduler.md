# 05: Case Study — CalPoly Scheduler

**What to build:** CalPoly Scheduler gets a Case Study. It covers the scrape → PostgreSQL → Express → React flow and the live site link, and shows the backtracking excerpt (`sectionsConflict` and `buildSchedules`). The explanation covers grouping by course component, seeding locked sections, early pruning, the 100-result cap, and ranking by average professor rating with the top 15 returned. It states the tradeoff that the cap can miss the best schedule. Evidence covers the live site, the CI workflow, the database schema, the scrapers and the commit history. Limitations: no automated tests, last-name professor matching, and the daily scrape not currently scheduled. An optimized screenshot is included.

**Blocked by:** 04

**Status:** ready-for-agent

- [x] The excerpt is verbatim from the pinned commit, with a line-anchored link.
- [x] The metric reads exactly "15,000+ users with saved schedules" with its source.
- [x] The screenshot is served through `next/image` with explicit dimensions and alt text.
- [x] The card links to the Case Study, and the existing Case Study tests cover it.
- [x] Lint, build and tests pass.

## Comments

**2026-11-01 (from ticket 04):** A Flagship Project is currently any project with a `caseStudy`, so "every Flagship Project has a complete Case Study" can never fail. When this ticket adds its Case Study, also add an explicit flagship marker (e.g. `flagship: true`) to the Flagship Projects, and make the content rules fail when a marked project has no `caseStudy`. Also update the `CASE_STUDY_ROUTES` assertion in `tests/case-study.test.mjs`.

**2026-11-01 (implemented on branch `portfolio-redesign`):** Projects now carry `flagship: true`, and `checkSelectedWork` fails when a Flagship Project has no Case Study, or when a Case Study sits on a project that isn't marked. Factory Edge Gateway and CalPoly Scheduler are marked; Constryke isn't yet, since its Case Study is ticket 06. The excerpt is `CalPolySchedule/EasyApps/backend/routes/schedule.js` L131–154 at `6f319e92d02c7740d411dc71b9392c5771384224`, and the prerendered code matched a clone of that commit byte-for-byte (the backtick in its comment is escaped in the source string). The metric is in "Why it matters" as "15,000+ users with saved schedules (source: production database)". A new optional `media` on a project (the spec's "poster image plus an optional video", poster only for now) renders its poster on the Case Study page through `next/image`, with explicit width, height and alt text. `public/images/calpolyscheduler.png` was re-exported from 3010×1866 (595 KB) to 1440×920 (271 KB), cropped slightly to remove a browser-extension overlay at the right edge. The capture is branded "Mustang Scheduler", and the alt text says so. The Case Study header also links to the live site. Tests: the card-to-Case Study link check now runs for every Case Study route, `CASE_STUDY_ROUTES` lists both pages, and there are CalPoly cases for the excerpt and its explanation, the metric, the live link, Evidence, limitations and the screenshot.

**2026-12-10 (reopened: verified-facts revision, see the spec's "Revision" in Further Notes):**
- [x] Display name "CalPolyScheduler" on the card, Case Study, alt text and metadata title.
- [x] Why it matters: built in response to student complaints about Cal Poly's official schedule builder, with a "[Needs: the specific complaint]" placeholder; the metric "2,500+ users and 15,000+ visits in its first month (source: my site analytics)".
- [x] The excerpt is re-verified against the latest `main` of CalPolySchedule and re-pinned if it changed. The explanation covers one section per lecture or lab, pruning on the first overlap, the first 100 valid schedules, the top 15 by average professor rating, and the limitation that the first 100 aren't necessarily the best 100.
- [x] What I built mentions the Scrapy spiders covering every section across all 6 colleges, PolyRatings API ratings, and upserts into PostgreSQL (each checked in the repo).
- [x] Lint, build and tests pass.

**2026-12-11 (implemented):** CalPolySchedule's `main` changed on 2026-12-10 (PRs #8 and #9), so the approved "first 100, top 15" wording no longer held. I asked Camden, and they chose to re-pin and replace the old limitations.
- The excerpt is now `backend/lib/search.js` L92–L127 at `0e279e6` (`bestRest`, the top-k list and `promising()`), checked byte for byte against a clone. The explanation covers one group per lecture or lab, scoring by average professor rating, the bound that prunes a branch once it can't beat the 15th schedule, the true top 15 for the rating and fewest-days sorts, and the tradeoff: gaps can't be bounded, so the compact-day sort stops at 200 ms with its best so far.
- The card role says "branch-and-bound schedule search". The card tradeoff is "the compact-day sort is best-effort, capped at 200 ms". The UI's sort labels are Best rating, Compact day and Fewest days (`GeneratedSchedulesPanel.tsx`).
- Why it matters is a pending value: "[Needs: the specific complaint…]" with the draft "I built it in response to student complaints about Cal Poly's official schedule builder…" plus the analytics metric. `STRICT_CONTENT=1 next build` fails on it, as intended. (Superseded below.)
- What I built: the spiders crawl every section across all 6 college subject pages (plus the catch-all page) and read the PolyRatings API (`api-prod.polyratings.org/professors.all`). Professor ratings are upserted by `professor_key`. Class offerings are not upserted: they're deleted and reinserted per term in one transaction (`pipelines.py`), and the copy says so.
- The old limitations were stale on `main`, so they're replaced. Full-name professor matching (`lib/professorMatch.js`), 40 backend tests (all pass locally) plus frontend tests, and a daily scrape cron at the repo root. New limitations, each checked in the repo: the compact-day sort is best-effort under the 200 ms budget; lectures and labs aren't linked (PR 3 in `docs/schedule-generator-and-professor-fixes.md`, no `link_group` column yet); CI runs the frontend tests but not the 40 backend tests.
- Evidence is re-pinned to `0e279e6` and adds `lib/search.test.js` (including the randomized check against brute force and the "after the 100th valid one" regression).

**2026-12-11 (placeholder resolved):** Camden said the complaints were ones they overheard while students were registering or planning to register. They chose not to name a specific complaint. Why it matters is now plain copy: "I built it after overhearing students complain about Cal Poly's official schedule builder while planning registration. It puts sections, conflicts and professor ratings in one place. It had 2,500+ users and 15,000+ visits in its first month (source: my site analytics)." No "[Needs:" remains on the site, and `STRICT_CONTENT=1 npm test` passes (131 tests, none skipped).

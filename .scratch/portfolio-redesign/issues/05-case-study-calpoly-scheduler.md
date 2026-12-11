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
- [ ] Display name "CalPolyScheduler" on the card, Case Study, alt text and metadata title.
- [ ] Why it matters: built in response to student complaints about Cal Poly's official schedule builder, with a "[Needs: the specific complaint]" placeholder; the metric "2,500+ users and 15,000+ visits in its first month (source: my site analytics)".
- [ ] The excerpt is re-verified against the latest `main` of CalPolySchedule and re-pinned if it changed. The explanation covers one section per lecture or lab, pruning on the first overlap, the first 100 valid schedules, the top 15 by average professor rating, and the limitation that the first 100 aren't necessarily the best 100.
- [ ] What I built mentions the Scrapy spiders covering every section across all 6 colleges, PolyRatings API ratings, and upserts into PostgreSQL (each checked in the repo).
- [ ] Lint, build and tests pass.

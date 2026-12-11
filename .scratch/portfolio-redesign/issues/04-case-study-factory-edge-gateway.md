# 04: Case Study page — Factory Edge Gateway

**What to build:** A technical interviewer clicks Factory Edge Gateway and lands on a short Case Study page at `/work/<slug>`. The page answers what it does, why it matters, what Camden built, and how to inspect it. It shows one real code excerpt (the consumer committing Kafka offsets only after the SQLite write, which makes replays harmless) with a plain-language explanation. The excerpt links to its exact lines at a pinned commit. An Evidence list covers the README, ADR 0001, the replay test, the client edge-case test, the Pi deployment config and the commit history. Known limitations are stated plainly: not yet on real Pi hardware, no CI, a single broker, no Kafka integration test. A clear link returns to Selected Work.

**Blocked by:** 03

**Status:** ready-for-agent

- [x] Case Study pages are statically generated, for Flagship Projects only. Other slugs return 404.
- [x] The build fails if a Flagship Project lacks any required Case Study section.
- [x] The excerpt is verbatim from the pinned commit, and its link opens the exact line range.
- [x] Pi wording is "designed and containerized for a Raspberry Pi 4; hardware deployment in progress". AI-assisted commits are not mentioned.
- [x] The Factory Edge Gateway card links to its Case Study.
- [x] Tests assert that each Case Study page has the required sections, a line-anchored excerpt link and an Evidence list.
- [x] Lint, build and tests pass.

## Comments

**2026-11-01 (implemented on branch `portfolio-redesign`):** A project is a Flagship Project when it has a `caseStudy` in `src/content/projects.ts`; the `CaseStudy` type makes every section required, and `checkSelectedWork` re-checks at build time that none is empty, that the excerpt URL is a GitHub blob at a full 40-character SHA anchored `#L<start>-L<end>`, and that the excerpt's line count matches that range. `src/app/work/[slug]/page.tsx` prerenders one page per Flagship Project with `dynamicParams = false`, so other slugs 404 (checked with `next start`: `/work/neat-dino` and `/work/nope` both return 404). The excerpt is `cmd/consumer/main.go` L151–164 at `5799909aa78c28cbb9379dc49b9e0f166611d1d0`, and the prerendered code matched those lines exactly when checked against a clone. Evidence links are pinned to the same commit, except commit history, which goes to `main`. Cards with a Case Study get a "Case study" link. Tests: `case-study` (build output), plus new Case Study cases in `content-rules`. `ROUTES` now includes every prerendered `/work/*` page, so the landmark, link, metadata and content tests cover it. To check for ticket 05 (CalPoly Scheduler): `CASE_STUDY_ROUTES` is asserted to equal only Factory Edge Gateway, so that list needs updating.

**2026-12-10 (reopened: verified-facts revision, see the spec's "Revision" in Further Notes):**
- [x] All links pin `628192d` (commit history still goes to `main`).
- [x] The excerpt is `cmd/edge/main.go` L97–L114 (`ProduceSync` → `saveCursor`), verbatim. The explanation says the cursor is saved only after Kafka acknowledges the write, so an outage retries from the same position and nothing is skipped; one clause covers the topic-recreated reconnect.
- [x] What it does / why it matters / what I built use the spec's verified Claims: public demo feed, `INSERT OR IGNORE` on `(instance_id, epoch, sequence)` with offsets committed after the database write, Gap detection and snapshot resume, cursor recovery from Kafka, cycle-time baseline (median of the first 10 uninterrupted cycles) and "drifting".
- [x] Evidence: README, the six ADRs (`docs/adr`), `cmd/edge/recover.go`, `cmd/consumer/cycles.go`, the CI workflow running `scripts/check.sh`, the Pi deployment config, commit history. Mention 2,852 lines of Go tests across 13 files.
- [x] Limitations re-checked at `628192d`: "not on real hardware" and "No CI" are removed (both now false). Any other limitation is kept only if still true there.
- [x] No "hardware abstraction layer", "goroutine per machine" or "race detector".
- [x] Lint, build and tests pass.

**2026-12-10 (revision implemented, uncommitted):** Every link pins `628192d87634e05e086885f635da6fff21951cbc`; commit history still goes to `main`. The excerpt is `cmd/edge/main.go` L97–L114, byte-identical to that commit. The prose now carries the verified Claims, each checked against the source there: the store's `PRIMARY KEY (instance_id, epoch, sequence)`, `consume.go` committing only after `Insert`, `recoverCursor`, `cyclesToLearn = 10` with the median, and the board's Drifting pill. The Evidence list holds the README, `docs/adr` (six ADRs), `recover.go`, `cycles.go`, the CI workflow (its label carries "2,852 lines of Go tests across 13 files", counted at that commit) and the Pi deployment config. The "not on real hardware" and "No CI" limitations are removed. A single broker (single-node KRaft, replication factor 1) and no Kafka integration test (no test creates a Kafka client) are still true at `628192d`, so they stay. Tests: the Gateway cases in `case-study.test.mjs` are rewritten to cover the new excerpt, Evidence, prose Claims and limitations. The Banned Claims test from ticket 03's revision covers the Gateway's three banned phrases.

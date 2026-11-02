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

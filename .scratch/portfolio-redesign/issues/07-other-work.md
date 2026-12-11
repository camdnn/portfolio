# 07: Other work list

**What to build (revised 2026-12-10):** After Selected Work, an "Other work" section lists one first-person line each, in this order: Distributed Kafka Taskflow (team of 2 with Roan Morgan), Security Vulnerability Analyzer (team of 2 with Curren Sebastian; I built the evaluation harness, `eval/matcher.py` and its tests, which matches the AI's findings to known planted bugs, not the scanner skills), NEAT Dino (a fork of Roan Morgan's dinogameevo; private repo), Online Ordering Platform (with its Pretzl demo video and a "[Needs: is this DART Ordering? number of restaurants]" placeholder), and Algebra Learning Platform (The Codebase; led 5 developers; with its MuchoMath demo video). Taskflow and Security Vulnerability Analyzer get a View Source link (repository root; `eval/` at a pinned commit); the others get none. LLEAP, freelance work, MapReduce and the crawler are not listed.

**Blocked by:** 03, 06

**Status:** ready-for-agent

- [x] Entries come from the content file. No Claim goes beyond the resume, the verified list in the spec or Camden's answers.
- [x] View Source links only on public repositories; the content rules reject a bare profile URL here too.
- [x] The two demos use the click-to-play component, and their videos are re-encoded to under 4 MB each.
- [x] A nav link reaches the section.
- [x] Lint, build and tests pass.

## Comments

**2026-11-01 (from ticket 06):** Reuse `ClickToPlayVideo` for the Online Ordering Platform and Algebra Learning Platform demos: pass `poster`, `video: { src, durationSeconds }`, `title` and `sizes`. `tests/media.test.mjs` already asserts no `<video>` and no `autoplay` on every prerendered route; extend its size/faststart check to the re-encoded videos.

**2026-11-01 (from ticket 09):** Write the Other work lines in the first person and keep each one short. Ticket 09 adds word budgets to the content rules for Selected Work and Case Studies.

**2026-12-11:** Camden asked to drop the "[Needs: is this DART Ordering? number of restaurants]" placeholder. The Online Ordering Platform line is now the plain draft, "An online ordering platform for restaurants, shown in the Pretzl demo." The site ships no placeholders.

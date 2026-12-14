# 01: UI rules enforcement test

**What to build:** `tests/ui-rules.test.mjs` reads the prerendered HTML for every route (including the 404) and fails on: hex colors in classes or inline styles, spacing utilities off the 4–64px scale, radius utilities off 4/8/12/16/full, text sizes outside sm/base/xl/5xl(+4xl mobile step), arbitrary `text-[..]`, `vh` units and `min-h-screen`. It also checks the compiled CSS tokens are OKLCH.

**Status:** ready-for-agent

- [x] Test written first and failing against the current site.
- [x] Passes once issues 02–06 land.
- [x] `docs/ui-rules.md` exists and `CLAUDE.md` points to it.

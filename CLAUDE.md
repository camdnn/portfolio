## Agent skills

### Issue tracker

Issues live as local markdown files under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Uses the five default triage labels (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`), recorded as a `Status:` line in each issue file. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Visual design

Follow `docs/ui-rules.md` for every UI change. `tests/ui-rules.test.mjs` enforces the checkable parts (OKLCH tokens, spacing/radius/type scales, one accent per area, `dvh`).

## Behavior (UX)

Follow `docs/ux-rules.md` for every UI change. `tests/ux-rules.test.mjs` enforces the checkable parts (44px touch targets, the Case Study ending).

## Animation

Follow `docs/animation-rules.md` for every transition and interaction. Motion uses the `motion` package (`m.*` inside `LazyMotion`, via `MotionProvider`), with curves and durations from `src/components/motion.ts`, mirrored in `globals.css`. `tests/animation-rules.test.mjs` enforces the checkable parts (tokens in step, ≤300ms, no linear/ease-in, no scale(0), no layout transitions, hover only on fine pointers, reduced motion, consistent colour fades).

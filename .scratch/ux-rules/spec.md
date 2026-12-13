# Spec: Apply the UX rules (behavior)

Bring the redesigned site in line with `docs/ux-rules.md` (copied from `~/ui:ux/ux-rules.md`). This follows the UI rules pass (`.scratch/ui-rules/`); the animation rules are a later pass.

The site is a static portfolio: no forms, no input, no multi-step flows. Most rules are about flows it doesn't have, so the audit lists each rule and whether it applies.

## Audit (before)

| Rule | Finding | Where |
|---|---|---|
| Touch targets ≥ 44×44px | Every text link is 20–28px tall: nav, logo, profile links, card and Case Study link rows, footer, Contact email, Evidence, the excerpt source link, the video error link, the 404 link | `site-header.tsx`, `link-styles.ts`, `site-footer.tsx`, case study |
| Touch targets ≥ 44×44px | Theme toggle is 32×32px | `theme-toggle.tsx` |
| Touch targets ≥ 44×44px | Skip link is 36px tall when focused | `layout.tsx` |
| Touch targets (spacing) | Wrapped link rows sit 8–12px apart, so enlarged hit areas would overlap | profile links, card links, Case Study header links, footer |
| Peak-end rule | A Case Study ends on "Known limitations" with nowhere to go next | `work/[slug]/page.tsx` |
| Fitts's law | Primary actions are text links (by the UI rules); the hit-area fix is what makes them easy to hit | — |
| Doherty threshold | OK: the theme toggle is instant; the video shows the browser's own buffering state after the click | — |
| Jakob's law | OK: nav top right, logo links home, sun/moon toggle, external links open in a new tab and tell screen reader users so | — |
| Serial position | OK: Resume first and Email last in the profile links; Contact is the last section | — |
| Progressive disclosure | OK: cards summarize, Case Studies hold the detail; video loads on click | — |
| Default effect | OK: the theme follows the system setting until the visitor picks one | — |
| Miller's law | CalPolyScheduler lists 8 tech chips. Left as is: chips are scanned, not remembered (recognition, not recall) | `projects.ts` |
| Hick's law, cognitive load | OK: at most four links per card | — |
| Postel, Tesler, Zeigarnik, goal-gradient, Parkinson, recognition over recall | N/A: no input, forms or multi-step flows | — |

## Decisions

- **Hit areas.** Every link and button reaches 44px tall through a `::before` with a negative inset (`hitArea` in `link-styles.ts`), never by enlarging the visual. Text links extend 12px each way (20px line → 44px). Header nav links extend 8px sideways so neighbours 16px apart don't overlap. The theme toggle keeps its 32px look and extends 8px (48px). The skip link gets 12px vertical padding (44px) when shown. The poster play button is already full width.
- **Links that can wrap** (Evidence, excerpt source, video error, Contact email) are `inline-block` so the pseudo-element covers the whole link even when it wraps.
- **No overlaps.** Rows of links that wrap use `linkRow`, with a 24px row gap (two 12px extensions meet without overlapping). The Evidence list spaces its items 24px apart for the same reason.
- **Case Study finish.** Each Case Study ends with a neutral nav: "Next case study: <title>" (the next Flagship, wrapping to the first) and "Back to Selected Work". The header keeps the only accent.
- **Not changed, for the owner to decide.** Resume isn't in the header nav. Pareto would put the most-used action on every page, but the header is full on a 375px phone and the footer already links the Resume everywhere.
- **Enforcement.** `tests/ux-rules.test.mjs` estimates every link and button's hit height from its classes (line height + padding + `before:` inset) in the shipped HTML and fails below 44px. It also checks the Case Study ending. Not tested: width (every label is wider than 20px, so the 12px sideways extension reaches 44px) and row gaps (a class string can't show which links share a wrapped row); `linkRow` in `link-styles.ts` keeps the 24px gap in one place.

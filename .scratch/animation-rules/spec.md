# Spec: Apply the animation rules (motion)

Bring the redesigned site in line with `docs/animation-rules.md` (copied from `~/ui:ux/animation-rules.md`). This follows the UI rules pass (`.scratch/ui-rules/`) and the UX rules pass (`.scratch/ux-rules/`).

The site is a static portfolio people read, not a tool they use all day. Most rules cover components it doesn't have (tooltips, popovers, drag, counters), so the audit lists each rule and whether it applies.

## Audit (before)

| Rule | Finding | Where |
|---|---|---|
| Custom curves as variables | Transitions use Tailwind's default curve; no `--ease-out` / `--ease-in-out` of our own | `globals.css` |
| Consistency (overall appeal) | Nav, footer, theme toggle and the poster scrim fade colour over 200ms; inline links' underline colour snaps. Primary and row links only show an underline on hover (no colour change, nothing to fade) | `site-header.tsx`, `site-footer.tsx`, `link-styles.ts` |
| Hover on fine pointers only | Tailwind v4's `hover:` checks `(hover: hover)` but not `(pointer: fine)` | `globals.css` |
| Crossfades / icon swaps | The theme toggle's sun and moon swap instantly | `theme-toggle.tsx` |
| Press feedback | Neither button responds to a press | `theme-toggle.tsx`, `click-to-play-video.tsx` |
| Reduced motion | OK for CSS: a global switch removes animations and transitions. Motion's JS animations would ignore it | `globals.css` |
| Timing ≤ 300ms | OK: every transition is 200ms. Exception: smooth scroll for in-page jumps can't be capped, but shows where you went and is off for reduced motion | `globals.css` |
| Easing: no linear / ease-in | OK: none used | — |
| Animate transform and opacity | OK apart from colour fades, which no transform or opacity can replace | — |
| Swapping elements | N/A: poster → player and the error state change instantly; the video starting is the change | `click-to-play-video.tsx` |
| Entrances, stagger, follow through, anticipation | N/A: no load-in or scroll-reveal motion (declined, see Decisions) | — |
| Popover origin, tooltips, arcs, odometer numbers, keyboard-moved elements | N/A: none on the site | — |
| Staging, purpose | OK: at most one thing moves at a time, and only in response to the visitor | — |

## Decisions

- **Restrained.** Fix what exists, and add motion only where it explains a change. No page-entrance stagger, no scroll-reveal.
- **Motion library.** `motion` (imported from `motion/react`), using `m.*` inside `LazyMotion strict`, with `domAnimation` loaded asynchronously from `motion-features.ts` to keep the first load small (measured: First Load JS 125 → 147 kB; loading the features synchronously cost 168 kB). One client `MotionProvider` in `layout.tsx` also sets `MotionConfig reducedMotion="user"`, so reduced-motion visitors get no transforms (opacity still fades). The CSS kill switch stays for CSS transitions.
- **Tokens.** `src/components/motion.ts` is the source: `ease.out = [0.23, 1, 0.32, 1]`, `ease.inOut = [0.645, 0.045, 0.355, 1]`, `duration.fast = 0.15`, `duration.base = 0.2`, plus ready-made transitions. `globals.css` mirrors them as `--ease-out`, `--ease-in-out`, `--default-transition-duration` (150ms) and `--default-transition-timing-function` (`--ease-out`). The test keeps the two in step.
- **Hover.** The `hover` variant is redefined to `@media (hover: hover) and (pointer: fine)`, so every `hover:` class follows the rule.
- **Colour fades.** Every link and button that changes colour on hover or focus carries `fade` (`transition-colors`) from `link-styles.ts`.
- **Theme toggle.** Until the theme is known on the client, CSS picks the icon (no motion on first paint). After that one icon, keyed by theme, swaps in `AnimatePresence mode="popLayout" initial={false}`: the outgoing icon fades out with a 4px blur; the incoming one enters from `scale(0.95)`, `opacity: 0`, 150ms `ease.out`. The button scales to 0.97 while pressed.
- **Play button.** The "Play demo" pill (a child) scales to 0.97 while pressed, not the full-width poster.
- **Links** get no press feedback: links and buttons shouldn't behave alike.
- **Considered and declined:** card hover lift, arrow nudge on "Next case study" and external-link icons. Decorative, and they would run on every hover.
- **Smooth scroll** stays (see the audit).
- **Enforcement.** `tests/animation-rules.test.mjs` checks: tokens in step between TS and CSS; no duration over 300ms (Tailwind `duration-*` or Motion `duration:`); no `linear` or `ease-in`, and no raw `cubic-bezier` outside the two token files; no `scale: 0` / `scale(0)`; no `transition-all` or layout-property transitions; the `hover` variant requires `pointer: fine`; the CSS kill switch, `MotionProvider` in the layout with `reducedMotion="user"` and lazily loaded `domAnimation`; only `m.*`, never `motion.*`; every link or button in the shipped HTML that changes colour on hover or focus has `transition-colors`. Not tested: purpose and staging, which a class string can't show.

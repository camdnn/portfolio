# Spec: Apply the UI rules (visual design)

Bring the redesigned site in line with `docs/ui-rules.md` (copied from `~/ui:ux/ui-rules.md`) before the redesign is approved. Scope is the UI rules only; the UX and animation rules are later passes.

## Audit (before)

| Rule | Violation | Where |
|---|---|---|
| OKLCH palette | Every token is hex | `globals.css` (favicon exempt: SVG can't read CSS vars) |
| No hard-coded colors | `bg-black`, `bg-black/10`, `bg-black/25` | `click-to-play-video.tsx` |
| One accent | Accent on every link | profile links, cards, contact, footer hover, case study |
| Alpha borders | `--line` is solid hex | `globals.css` |
| Radius scale 4/8/12/16 | `rounded-md` (6px) chips | `project-card.tsx`, case study |
| Dark depth via surfaces | Play pill `shadow-lg` | `click-to-play-video.tsx` |
| Spacing scale | 2, 6, 10, 20, 80, 96px values | most components |
| Measure 65–75ch | Case study ~90ch; Other work line wider | case study, `other-work-item.tsx` |
| `100dvh` | `min-h-screen` on `<body>` | `layout.tsx` |
| 3–4 type sizes | 12 sizes in use | everywhere |
| Icon stroke matches text | Default 2px stroke beside medium text; 14px and 16px icons mixed | link icons |
| One primary action | None distinguished | landing, cards, case study |
| Empty/loading/error states | No 404 page, no video error, no poster placeholder | `app/`, `click-to-play-video.tsx` |
| Product shots, carousels | N/A: none on the site | — |

## Decisions

- **Tokens.** OKLCH at the same perceived colors (accent unchanged visually). `--line` is a black alpha (light) / white alpha (dark), tuned to today's subtlety. A `--media` token replaces `bg-black`.
- **Accent** is only for focus rings and one primary action per area: Resume on the landing, View Source on each Selected Work card, View Source in the Case Study header, the email in Contact. Primary actions are accent + semibold, never button-shaped (links stay links). Other work View Source is neutral (`ViewSource` `primary` prop).
- **Neutral links.** Inline links in running text: body color, always underlined with a faint alpha decoration that goes solid on hover/focus. Icon-led link rows: neutral or muted, no underline at rest, underline on hover/focus. Footer no longer turns accent.
- **Type.** Four sizes: display 48px (36px on mobile), title 20px, body 16px, small 14px. Card labels become 14px semibold muted; code goes 13→14px.
- **Spacing.** Only 4/8/12/16/24/32/48/64px. Snaps preserve proximity; section padding 64px.
- **Shape.** Radii 4/8/12/16 only; the Play button is 12px. Chips 8px.
- **Measure.** Text blocks capped at `65ch`. Full-height uses `dvh`.
- **Icons.** 16px; stroke 1.75 beside medium text, 2 beside semibold.
- **Dark mode.** Play pill loses its shadow in dark.
- **States.** Custom 404 page; video load error message with a direct link to the file; chip-colored placeholder behind posters.
- **Enforcement.** `tests/ui-rules.test.mjs` checks shipped HTML and source classes for hex/palette colors, off-scale spacing/size/radius, sizes outside the four, arbitrary `text-[..]` and `vh`; plus OKLCH tokens, pure black/white alpha borders, at most two fonts, 16px icons with weight-matched strokes, and one accent (in any utility) per area.

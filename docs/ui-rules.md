# UI Rules (Visual Design)

Follow these rules in every interface you build or modify. When working on an existing codebase, first audit it against these rules and list violations by file, then fix them one component at a time.

## Color

- Define palettes in **OKLCH**, not HSL or hex. Equal `L` values look equally bright in OKLCH; in HSL they don't.
- Store colors as CSS custom properties (design tokens), e.g. `--color-surface`, `--color-text-muted`. Never hard-code colors inside components.
- Interpolate gradients in OKLCH so they don't turn muddy grey in the middle:
  `linear-gradient(90deg in oklch, var(--a), var(--b))`.
- Use **one accent color**, reserved for primary actions and key states. Keep everything else neutral.
- Text must meet WCAG AA contrast (4.5:1 body, 3:1 large text). Secondary text is muted, not low-contrast.

## Borders & Surfaces

- Use **alpha borders** instead of solid hex so they blend into any background: `rgb(0 0 0 / 0.12)` on light, `rgb(255 255 255 / 0.12)` on dark.
- **Nested radii:** inner radius = outer radius − padding. Never give a nested element the same radius as its container.
- Use a small, consistent radius scale (e.g. 4 / 8 / 12 / 16px).

## Dark Mode

- Show depth with **lighter surfaces** for raised elements (cards, popovers, modals), not shadows. Shadows barely read on dark backgrounds.
- Don't just invert colors: re-tune the palette for dark backgrounds.

## Spacing & Layout

- Use a fixed spacing scale (4 / 8 / 12 / 16 / 24 / 32 / 48 / 64px). No arbitrary values.
- **Proximity:** related items sit closer together than unrelated ones. Spacing communicates grouping.
- **Common region:** use a shared background or card to group related content.
- **Uniform connectedness:** lines, frames or dividers make things read as connected. Use them deliberately.
- Cap text measure at roughly 65–75 characters per line.
- Full-height sections use `100dvh`, not `100vh` (which breaks with mobile Safari's address bar).

## Typography

- One font family (two at most). Three or four sizes. Build hierarchy with weight and color, not just size.
- Match **icon stroke width** to the weight of adjacent text.

## Visual Hierarchy

- **Von Restorff:** the thing that should be noticed must look different from its neighbors. Only one element per area gets that treatment.
- **Similarity:** elements that look alike must behave alike. Don't style a link like a button or vice versa.
- **Prägnanz:** prefer simple, clear shapes and layouts. Complex visuals get read as their simplest form anyway.
- One clear **primary action** per screen; everything else is secondary or ghost style.

## Images & Media

- Product shots on white backgrounds: `mix-blend-mode: multiply` so the white disappears into the surface.
- Horizontal carousels fade their edges to hint at overflow:
  `mask: linear-gradient(90deg, transparent, black 15% 85%, transparent)`.

## Polish

- **Aesthetic-usability effect:** visual polish makes the product feel easier to use and earns forgiveness for small flaws. Treat polish as a feature, not decoration.
- Design empty, loading and error states for every view; they are not afterthoughts.

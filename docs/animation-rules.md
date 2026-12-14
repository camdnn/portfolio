# Animation Rules (Motion & Micro-interactions)

Apply these rules to every transition and interaction. When working on existing code, audit all animations and transitions against these rules, list violations by file, then fix them one component at a time.

## Core Principles
- **Respect `prefers-reduced-motion`.** Wrap non-essential motion so it is reduced or removed for users who request it.
- **Frequency of use:** the more often something is used, the less it should animate.
  - No animation on anything moved by arrow keys or keyboard shortcuts.
  - Skip hover animations on elements people use all day.
- **Staging:** animate one focal element at a time; don't let several things compete.
- **Purpose:** every animation should explain a change (where something came from, where it went, what happened). Remove decorative motion that doesn't.

## Timing
- Keep UI animations **under 300ms**. A 180ms select feels faster than a 400ms one.
- Large or distant movements may take slightly longer than small ones, but stay snappy.

## Easing
- Never use `linear` for UI movement.
- **Entering or leaving:** `ease-out` (fast start, gentle stop). Never `ease-in` for these.
- **Moving across the screen:** `ease-in-out`.
- Prefer **custom curves** over CSS's built-in keywords, e.g. `cubic-bezier(0.645, 0.045, 0.355, 1)`. Define them once as CSS variables (`--ease-out`, `--ease-in-out`) and reuse them.

## Buttons & Press Feedback
- Buttons scale to `0.97` on `:active` (squash & stretch: makes them feel physical).
- **Exaggerated feedback:** make success and error moments slightly larger than realistic (a pop, a shake) so they register.

## Entrances & Exits
- Entrances start at `scale(0.95)` with `opacity: 0` — **never from `scale(0)`**, which looks unnatural.
- Popovers and dropdowns set `transform-origin` to the trigger that opens them (Radix and Base UI expose a CSS variable for this).
- **Tooltips:** once one is open, show the next instantly with no delay and no animation.
- **Swapping one element for another:** use Framer Motion's `AnimatePresence mode="popLayout"` so the new element takes its place immediately.
- **Crossfades that feel off:** add `filter: blur(2px)` during the transition. For icon swaps, blur the outgoing icon (~4px) as it fades.

## Groups & Sequencing
- **Stagger** groups of items (e.g. Motion's `stagger(0.07)`) instead of animating them as one block.
- **Follow through:** child elements can settle slightly after their parent stops (small delay or light overshoot).
- **Anticipation:** large moves can start with a tiny pull-back so users see them coming.
- **Secondary action:** small supporting flourishes (an icon nudging as a panel opens) reinforce the main action.
- **Pose to pose:** define clear start and end states; let CSS transitions or keyframes fill the in-between frames.

## Movement & Depth
- Things that travel a distance move along an **arc**, not a straight line.
- At the arc's peak, scale up (up to ~1.3) and grow the shadow to suggest lift.
- Give flat elements depth with layering, shadows or subtle 3D transforms where it helps.
- **Numbers:** roll digits like an odometer instead of swapping them instantly.

## Hover & Touch
- Put hover effects inside `@media (hover: hover) and (pointer: fine)` so they don't stick on touch screens.
- **Hover flicker:** animate a child of the hovered element, not the hovered element itself (moving the element can push it out from under the cursor).

## Performance
- Animate only `transform` and `opacity` where possible (GPU-friendly). Avoid animating `width`, `height`, `top` or `left`.
- Shaky or janky animations: add `will-change: transform` so the element stays on the GPU. Use it sparingly — it costs memory.

## Overall Appeal
- Motion is the sum of many small details. Keep durations, curves and distances consistent across the whole app.

// Motion tokens (docs/animation-rules.md): the only curves and durations in the site.
// globals.css mirrors them for CSS transitions; tests/animation-rules.test.mjs keeps the two in step.
import type { Transition } from "motion/react";

/** Cubic-bezier curves. `out` for anything entering, leaving or responding; `inOut` for moves across the screen. */
export const ease = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.645, 0.045, 0.355, 1],
} as const;

/** Seconds. `fast` for small changes (fades, icon swaps, presses); `base` for anything larger. Never over 0.3. */
export const duration = {
  fast: 0.15,
  base: 0.2,
} as const;

/** Small things appearing, leaving or responding to a press: fast start, gentle stop (never ease-in). */
export const quick: Transition = { duration: duration.fast, ease: ease.out };

/** Press feedback: buttons scale to this while held. */
export const pressScale = 0.97;

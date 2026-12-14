// Link treatments (docs/ui-rules.md). The accent is kept for one primary action
// per area; every other link is neutral. None is shaped like a button.

/**
 * Extends the hit area to at least 44px tall (docs/ux-rules.md) with an invisible
 * pseudo-element, leaving the visual alone: 12px each way turns a 20px line into 44px.
 */
export const hitArea = "relative before:absolute before:-inset-3";

/**
 * Fades a hover or focus color change (docs/animation-rules.md). Every link and button
 * that changes color uses it, so they all respond alike; the curve and duration come
 * from the motion tokens in globals.css.
 */
export const fade = "transition-colors";

/** A wrapping row of hit-area links: the 24px row gap fits two 12px extensions without overlap. */
export const linkRow = "flex flex-wrap items-center gap-x-6 gap-y-6";

/** Underline that appears on hover or focus, for links whose layout already marks them. */
export const hoverUnderline = "underline-offset-4 hover:underline focus-visible:underline";

/** The one primary action in an area: accent and semibold, with its icon. */
export const primaryLink = `${hitArea} inline-flex items-center gap-2 text-sm font-semibold text-accent ${hoverUnderline}`;

/** An icon-led secondary link: the icon and layout mark it, so it underlines only on hover or focus. */
export const rowLink = `${hitArea} inline-flex items-center gap-2 text-sm font-medium text-fg ${hoverUnderline}`;

/**
 * A text link: always underlined, faintly until hover or focus. `inline-block` so its
 * hit area covers the whole link when it wraps.
 */
export const inlineLink = `${hitArea} ${fade} inline-block underline decoration-fg/30 underline-offset-4 hover:decoration-current focus-visible:decoration-current`;

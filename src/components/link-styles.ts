// Link treatments (docs/ui-rules.md). The accent is kept for one primary action
// per area; every other link is neutral. None is shaped like a button.

/** Underline that appears on hover or focus, for links whose layout already marks them. */
export const hoverUnderline = "underline-offset-4 hover:underline focus-visible:underline";

/** The one primary action in an area: accent and semibold, with its icon. */
export const primaryLink = `inline-flex items-center gap-2 text-sm font-semibold text-accent ${hoverUnderline}`;

/** An icon-led secondary link: the icon and layout mark it, so it underlines only on hover or focus. */
export const rowLink = `inline-flex items-center gap-2 text-sm font-medium text-fg ${hoverUnderline}`;

/** A link inside running text: always underlined, faintly until hover or focus. */
export const inlineLink =
  "underline decoration-fg/30 underline-offset-4 hover:decoration-current focus-visible:decoration-current";

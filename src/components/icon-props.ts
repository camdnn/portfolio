// Icon sizing (docs/ui-rules.md): every icon is 16px, and a stroked icon's stroke
// matches the weight of the text beside it. Filled brand marks ignore the stroke.

const STROKE = { medium: 1.75, semibold: 2 } as const;

/** Props for a decorative icon beside text of `weight`; `className` adds to the 16px size. */
export function iconProps(weight: keyof typeof STROKE, className = "") {
  return { className: `size-4 ${className}`.trim(), strokeWidth: STROKE[weight], "aria-hidden": true } as const;
}

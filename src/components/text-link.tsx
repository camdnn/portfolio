import type { ReactNode } from "react";

/**
 * An `<a>` that opens off-site URLs in a new tab and tells screen reader
 * users so. Same-site and `mailto:` links behave normally.
 */
export function TextLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  const external = /^https?:\/\//.test(href);
  return (
    <a
      href={href}
      className={className}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
    >
      {children}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}

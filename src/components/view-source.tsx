import { Lock } from "lucide-react";
import { GithubMark } from "./brand-icons";
import { iconProps } from "./icon-props";
import { primaryLink, rowLink } from "./link-styles";
import { TextLink } from "./text-link";

/**
 * A project's View Source link, or a "Private repo" label with no link.
 * `primary` gives it the accent, for the one primary action in its area.
 */
export function ViewSource({ href, title, primary = false }: { href: string; title: string; primary?: boolean }) {
  if (href === "private") {
    return (
      <span className="inline-flex items-center gap-2 text-sm font-medium text-muted">
        <Lock {...iconProps("medium")} />
        Private repo
      </span>
    );
  }
  return (
    <TextLink href={href} className={primary ? primaryLink : rowLink}>
      <GithubMark {...iconProps(primary ? "semibold" : "medium")} />
      {/* Names the project for screen reader users, who hear several "View Source" links. */}
      View Source<span className="sr-only"> for {title}</span>
    </TextLink>
  );
}

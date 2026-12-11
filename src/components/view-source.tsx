import { Lock } from "lucide-react";
import { GithubMark } from "./brand-icons";
import { TextLink } from "./text-link";

/** A project's View Source link, or a "Private repo" label with no link. */
export function ViewSource({ href, title }: { href: string; title: string }) {
  if (href === "private") {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-muted">
        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
        Private repo
      </span>
    );
  }
  return (
    <TextLink
      href={href}
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline focus-visible:underline underline-offset-4"
    >
      <GithubMark className="h-4 w-4" aria-hidden="true" />
      {/* Names the project for screen reader users, who hear several "View Source" links. */}
      View Source<span className="sr-only"> for {title}</span>
    </TextLink>
  );
}

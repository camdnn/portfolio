import Link from "next/link";
import { ArrowRight, ExternalLink, GitCommitHorizontal } from "lucide-react";
import type { Project } from "@/content/projects";
import { iconProps } from "./icon-props";
import { rowLink } from "./link-styles";
import { TextLink } from "./text-link";
import { ViewSource } from "./view-source";

const icon = iconProps("medium");

/**
 * A project's links: View Source as the area's primary action, then Live site and My commits.
 * On a card they also link the Case Study and name the project for screen reader users,
 * who hear the same link text on every card.
 */
export function ProjectLinks({ project, where }: { project: Project; where: "card" | "case-study" }) {
  const { slug, title, viewSource, liveUrl, commitsUrl, caseStudy } = project;
  const onCard = where === "card";
  const forTitle = onCard && <span className="sr-only"> for {title}</span>;

  return (
    <>
      <ViewSource href={viewSource} title={title} primary />
      {onCard && caseStudy && (
        <Link href={`/work/${slug}`} className={rowLink}>
          <ArrowRight {...icon} />
          Case study{forTitle}
        </Link>
      )}
      {liveUrl && (
        <TextLink href={liveUrl} className={rowLink}>
          <ExternalLink {...icon} />
          Live site{forTitle}
        </TextLink>
      )}
      {commitsUrl && (
        <TextLink href={commitsUrl} className={rowLink}>
          <GitCommitHorizontal {...icon} />
          My commits{forTitle}
        </TextLink>
      )}
    </>
  );
}

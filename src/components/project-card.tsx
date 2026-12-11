import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, GitCommitHorizontal } from "lucide-react";
import type { Project } from "@/content/projects";
import { ContentText } from "./content-text";
import { TextLink } from "./text-link";
import { ViewSource } from "./view-source";

const link =
  "inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline focus-visible:underline underline-offset-4";

/** One Selected Work entry: problem, role and result, then its tech and links. */
export function ProjectCard({ project }: { project: Project }) {
  const { slug, title, problem, role, tech, result, viewSource, liveUrl, commitsUrl, caseStudy } = project;
  // Names the project for screen reader users, who hear the same link text on every card.
  const forTitle = <span className="sr-only"> for {title}</span>;

  return (
    <article className="flex flex-col gap-4 rounded-2xl p-6 bg-surface border border-line">
      <h3 className="text-lg font-semibold">{title}</h3>

      <dl className="space-y-3 text-sm leading-relaxed">
        <Fact term="Problem">
          <ContentText value={problem} />
        </Fact>
        <Fact term="Role">
          <ContentText value={role} />
        </Fact>
        <Fact term="Result">
          <ContentText value={result} />
        </Fact>
      </dl>

      <ul aria-label={`Tech used in ${title}`} className="flex flex-wrap gap-1.5">
        {tech.map((t) => (
          <li key={t} className="text-xs px-2.5 py-1 rounded-md font-medium bg-chip text-muted">
            {t}
          </li>
        ))}
      </ul>

      <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-4 border-t border-line">
        <ViewSource href={viewSource} title={title} />
        {caseStudy && (
          <Link href={`/work/${slug}`} className={link}>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            Case study{forTitle}
          </Link>
        )}
        {liveUrl && (
          <TextLink href={liveUrl} className={link}>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Live site{forTitle}
          </TextLink>
        )}
        {commitsUrl && (
          <TextLink href={commitsUrl} className={link}>
            <GitCommitHorizontal className="h-4 w-4" aria-hidden="true" />
            My commits{forTitle}
          </TextLink>
        )}
      </div>
    </article>
  );
}

function Fact({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-[11px] tracking-[0.18em] uppercase font-semibold text-muted">{term}</dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  );
}

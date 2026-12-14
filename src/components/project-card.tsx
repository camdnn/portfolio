import type { ReactNode } from "react";
import type { Project } from "@/content/projects";
import { ContentText } from "./content-text";
import { linkRow } from "./link-styles";
import { ProjectLinks } from "./project-links";
import { TechChips } from "./tech-chips";

/** One Selected Work entry: problem, role and result, then its tech and links. View Source is its primary action. */
export function ProjectCard({ project }: { project: Project }) {
  const { title, problem, role, tech, result } = project;

  return (
    <article className="flex flex-col gap-4 rounded-2xl p-6 bg-surface border border-line">
      <h3 className="text-xl font-semibold">{title}</h3>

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

      <TechChips tech={tech} title={title} />

      <div className={`${linkRow} mt-auto pt-4 border-t border-line`}>
        <ProjectLinks project={project} where="card" />
      </div>
    </article>
  );
}

function Fact({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-semibold text-muted">{term}</dt>
      <dd className="mt-1">{children}</dd>
    </div>
  );
}

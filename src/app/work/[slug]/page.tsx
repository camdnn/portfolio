import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { isPending } from "@/content/content-rules";
import { SELECTED_WORK, type CaseStudy, type Project } from "@/content/projects";
import { ClickToPlayVideo } from "@/components/click-to-play-video";
import { ContentText } from "@/components/content-text";
import { iconProps } from "@/components/icon-props";
import { inlineLink, linkRow, rowLink } from "@/components/link-styles";
import { ProjectLinks } from "@/components/project-links";
import { TechChips } from "@/components/tech-chips";
import { TextLink } from "@/components/text-link";

type Flagship = Project & { caseStudy: CaseStudy };

const FLAGSHIPS = SELECTED_WORK.filter((p): p is Flagship => p.caseStudy !== undefined);

// Only Flagship Projects get a page; any other slug is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return FLAGSHIPS.map(({ slug }) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

async function flagshipFor({ params }: Props): Promise<Flagship> {
  const { slug } = await params;
  const project = FLAGSHIPS.find((p) => p.slug === slug);
  if (!project) notFound();
  return project;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { title, problem } = await flagshipFor(props);
  const pageTitle = `${title} case study`;
  const description = isPending(problem) ? undefined : problem;
  return {
    title: pageTitle,
    description,
    openGraph: { title: pageTitle, description, type: "article" },
    twitter: { card: "summary", title: pageTitle, description },
  };
}

const MEDIA_SIZES = "(min-width: 768px) 720px, calc(100vw - 48px)";

export default async function CaseStudyPage(props: Props) {
  const project = await flagshipFor(props);
  const { title, tech, media, caseStudy } = project;
  const { whatItDoes, whyItMatters, whatIBuilt, excerpt, evidence, limitations } = caseStudy;
  const next = FLAGSHIPS[(FLAGSHIPS.indexOf(project) + 1) % FLAGSHIPS.length];
  // The content rules guarantee this shape: .../blob/<sha>/<file>#L<start>-L<end>.
  const [, file, start, end] = excerpt.sourceUrl.match(/\/blob\/[0-9a-f]{40}\/([^#]+)#L(\d+)-L(\d+)$/)!;

  return (
    <article className="max-w-3xl mx-auto px-6 pt-12 pb-16 space-y-12">
      <header className="space-y-4">
        <Link href="/#work" className={rowLink}>
          <ArrowLeft {...iconProps("medium")} />
          Back to Selected Work
        </Link>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight wrap-break-word">{title}</h1>
        <TechChips tech={tech} title={title} />
        <div className={linkRow}>
          <ProjectLinks project={project} where="case-study" />
        </div>
      </header>

      {media?.video ? (
        <ClickToPlayVideo
          poster={media.poster}
          video={media.video}
          title={title}
          sizes={MEDIA_SIZES}
          priority
          className="rounded-xl border border-line"
        />
      ) : (
        media && (
          <Image
            src={media.poster.src}
            width={media.poster.width}
            height={media.poster.height}
            alt={media.poster.alt}
            sizes={MEDIA_SIZES}
            priority
            className="w-full h-auto rounded-xl border border-line bg-chip"
          />
        )
      )}

      <Section id="what" heading="What it does">
        <p className="max-w-prose">
          <ContentText value={whatItDoes} />
        </p>
      </Section>
      <Section id="why" heading="Why it matters">
        <p className="max-w-prose">
          <ContentText value={whyItMatters} />
        </p>
      </Section>
      <Section id="built" heading="What I built">
        <p className="max-w-prose">
          <ContentText value={whatIBuilt} />
        </p>
      </Section>

      <Section id="excerpt" heading="Code excerpt">
        <figure className="space-y-3">
          <pre
            tabIndex={0}
            aria-label={`${file}, lines ${start} to ${end}`}
            className="overflow-x-auto rounded-xl p-4 bg-surface border border-line font-mono text-sm leading-relaxed [tab-size:4]"
          >
            <code className={`language-${excerpt.language}`}>{excerpt.code}</code>
          </pre>
          <figcaption className="text-sm wrap-anywhere">
            <TextLink href={excerpt.sourceUrl} className={inlineLink}>
              {file}, lines {start}–{end}, on GitHub
            </TextLink>
          </figcaption>
        </figure>
        <p className="max-w-prose">
          <ContentText value={excerpt.explanation} />
        </p>
      </Section>

      <Section id="evidence" heading="Evidence">
        <ul className="max-w-prose list-disc pl-6 space-y-6">
          {evidence.map(({ label, href }) => (
            <li key={href}>
              <TextLink href={href} className={inlineLink}>
                {label}
              </TextLink>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="limitations" heading="Known limitations">
        <ul className="max-w-prose list-disc pl-6 space-y-2">
          {limitations.map((limitation, i) => (
            <li key={i}>
              <ContentText value={limitation} />
            </li>
          ))}
        </ul>
      </Section>

      {/* A finish with somewhere to go (docs/ux-rules.md, peak-end rule). Neutral: the header holds the accent. */}
      <nav aria-label="More case studies" className={`${linkRow} pt-8 border-t border-line`}>
        <Link href={`/work/${next.slug}`} className={rowLink}>
          <ArrowRight {...iconProps("medium")} />
          Next case study: {next.title}
        </Link>
        <Link href="/#work" className={rowLink}>
          <ArrowLeft {...iconProps("medium")} />
          Back to Selected Work
        </Link>
      </nav>
    </article>
  );
}

function Section({ id, heading, children }: { id: string; heading: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-heading`} className="space-y-3 leading-relaxed">
      <h2 id={`${id}-heading`} className="text-xl font-bold tracking-tight">
        {heading}
      </h2>
      {children}
    </section>
  );
}

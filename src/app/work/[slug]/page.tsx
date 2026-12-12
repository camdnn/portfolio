import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, GitCommitHorizontal } from "lucide-react";
import { isPending } from "@/content/content-rules";
import { SELECTED_WORK, type CaseStudy, type Project } from "@/content/projects";
import { GithubMark } from "@/components/brand-icons";
import { ClickToPlayVideo } from "@/components/click-to-play-video";
import { ContentText } from "@/components/content-text";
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

const link = "text-accent hover:underline focus-visible:underline underline-offset-4";

export default async function CaseStudyPage(props: Props) {
  const { title, tech, viewSource, liveUrl, commitsUrl, media, caseStudy } = await flagshipFor(props);
  const { whatItDoes, whyItMatters, whatIBuilt, excerpt, evidence, limitations } = caseStudy;
  // The content rules guarantee this shape: .../blob/<sha>/<file>#L<start>-L<end>.
  const [, file, start, end] = excerpt.sourceUrl.match(/\/blob\/[0-9a-f]{40}\/([^#]+)#L(\d+)-L(\d+)$/)!;

  return (
    <article className="max-w-3xl mx-auto px-6 pt-12 pb-20 space-y-12">
      <header className="space-y-5">
        <Link href="/#work" className={`inline-flex items-center gap-1.5 text-sm font-medium ${link}`}>
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Selected Work
        </Link>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight wrap-break-word">{title}</h1>
        <ul aria-label={`Tech used in ${title}`} className="flex flex-wrap gap-1.5">
          {tech.map((t) => (
            <li key={t} className="text-xs px-2.5 py-1 rounded-md font-medium bg-chip text-muted">
              {t}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {viewSource !== "private" && (
            <TextLink href={viewSource} className={`inline-flex items-center gap-1.5 text-sm font-semibold ${link}`}>
              <GithubMark className="h-4 w-4" aria-hidden="true" />
              View Source
            </TextLink>
          )}
          {liveUrl && (
            <TextLink href={liveUrl} className={`inline-flex items-center gap-1.5 text-sm font-medium ${link}`}>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              Live site
            </TextLink>
          )}
          {commitsUrl && (
            <TextLink href={commitsUrl} className={`inline-flex items-center gap-1.5 text-sm font-medium ${link}`}>
              <GitCommitHorizontal className="h-4 w-4" aria-hidden="true" />
              My commits
            </TextLink>
          )}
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
            className="w-full h-auto rounded-xl border border-line"
          />
        )
      )}

      <Section id="what" heading="What it does">
        <p>
          <ContentText value={whatItDoes} />
        </p>
      </Section>
      <Section id="why" heading="Why it matters">
        <p>
          <ContentText value={whyItMatters} />
        </p>
      </Section>
      <Section id="built" heading="What I built">
        <p>
          <ContentText value={whatIBuilt} />
        </p>
      </Section>

      <Section id="excerpt" heading="Code excerpt">
        <figure className="space-y-3">
          <pre
            tabIndex={0}
            aria-label={`${file}, lines ${start} to ${end}`}
            className="overflow-x-auto rounded-xl p-4 bg-surface border border-line font-mono text-[13px] leading-relaxed [tab-size:4]"
          >
            <code className={`language-${excerpt.language}`}>{excerpt.code}</code>
          </pre>
          <figcaption className="text-sm wrap-anywhere">
            <TextLink href={excerpt.sourceUrl} className={link}>
              {file}, lines {start}–{end}, on GitHub
            </TextLink>
          </figcaption>
        </figure>
        <p>
          <ContentText value={excerpt.explanation} />
        </p>
      </Section>

      <Section id="evidence" heading="Evidence">
        <ul className="list-disc pl-5 space-y-1.5">
          {evidence.map(({ label, href }) => (
            <li key={href}>
              <TextLink href={href} className={link}>
                {label}
              </TextLink>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="limitations" heading="Known limitations">
        <ul className="list-disc pl-5 space-y-1.5">
          {limitations.map((limitation, i) => (
            <li key={i}>
              <ContentText value={limitation} />
            </li>
          ))}
        </ul>
      </Section>
    </article>
  );
}

function Section({ id, heading, children }: { id: string; heading: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-heading`} className="space-y-3 leading-relaxed">
      <h2 id={`${id}-heading`} className="text-2xl font-bold tracking-tight">
        {heading}
      </h2>
      {children}
    </section>
  );
}

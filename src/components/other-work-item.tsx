import type { OtherWork } from "@/content/projects";
import { ClickToPlayVideo } from "./click-to-play-video";
import { ContentText } from "./content-text";
import { ViewSource } from "./view-source";

/** A 360px column beside the text from `md` up, else full width. */
const MEDIA_SIZES = "(min-width: 768px) 360px, 100vw";

/** One Other work entry: title, one line, and a View Source link or demo where it has one. */
export function OtherWorkItem({ entry }: { entry: OtherWork }) {
  const { title, line, viewSource, media } = entry;

  return (
    <li className="py-6 grid gap-4 md:grid-cols-[1fr_360px] md:gap-8 md:items-start">
      <div className="space-y-2">
        <h3 className="text-xl font-semibold">{title}</h3>
        <p className="max-w-prose text-sm leading-relaxed">
          <ContentText value={line} />
        </p>
        {viewSource && <ViewSource href={viewSource} title={title} />}
      </div>
      {media && (
        <ClickToPlayVideo
          poster={media.poster}
          video={media.video}
          title={title}
          sizes={MEDIA_SIZES}
          className="rounded-xl border border-line"
        />
      )}
    </li>
  );
}

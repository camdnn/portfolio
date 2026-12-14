"use client";

import { useEffect, useRef, useState } from "react";
import Image, { getImageProps } from "next/image";
import { Play } from "lucide-react";
import { m } from "motion/react";
import type { Media } from "@/content/projects";
import { iconProps } from "./icon-props";
import { fade, inlineLink } from "./link-styles";
import { pressScale, quick } from "./motion";
import { TextLink } from "./text-link";

type Props = Required<Media> & {
  /** The project the demo shows, for the play button's accessible name. */
  title: string;
  sizes: string;
  /** Preload the poster, for one shown above the fold. */
  priority?: boolean;
  className?: string;
};

/** "1:31" for 91 seconds. */
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** "1 minute 31 seconds" for 91 seconds, so screen readers don't read "1:31" as a time of day. */
function spoken(s: number) {
  const unit = (n: number, word: string) => (n === 0 ? [] : [`${n} ${word}${n === 1 ? "" : "s"}`]);
  return [...unit(Math.floor(s / 60), "minute"), ...unit(s % 60, "second")].join(" ");
}

/**
 * A poster image with a play button. The <video> element is mounted only after
 * the visitor clicks, so the page loads no video data until they ask for it.
 * The click then starts playback; the video never has the autoplay attribute.
 * If the file fails to load, a message with a direct link to it replaces the player.
 */
export function ClickToPlayVideo({ poster, video, title, sizes, priority, className = "" }: Props) {
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!playing || !el) return;
    // The play button is gone, so keep keyboard focus on the player.
    el.focus();
    // A browser may still refuse to play; the visible controls let the visitor start it.
    el.play().catch(() => {});
  }, [playing]);

  if (failed) {
    return (
      <div role="status" className={`flex flex-col items-start gap-2 p-6 bg-chip text-sm ${className}`}>
        <p className="font-semibold">The demo video of {title} couldn&apos;t load.</p>
        <TextLink href={video.src} className={inlineLink}>
          Open the video file
        </TextLink>
      </div>
    );
  }

  if (playing) {
    const { props: posterImage } = getImageProps({ ...poster, sizes });
    return (
      <video
        ref={ref}
        src={video.src}
        poster={posterImage.src}
        width={poster.width}
        height={poster.height}
        controls
        playsInline
        preload="none"
        onError={() => setFailed(true)}
        aria-label={`Demo video of ${title}`}
        className={`w-full h-auto bg-media ${className}`}
      />
    );
  }

  return (
    // The press shrinks the pill, not the full-width poster: a 3% jump of a large image reads as a lurch.
    <m.button
      type="button"
      onClick={() => setPlaying(true)}
      initial={false}
      animate="rest"
      whileTap="pressed"
      aria-label={`Play demo video of ${title}, ${spoken(video.durationSeconds)}`}
      className={`group relative block w-full overflow-hidden bg-chip ${className}`}
    >
      <Image src={poster.src} width={poster.width} height={poster.height} alt="" sizes={sizes} priority={priority} className="w-full h-auto" />
      <span
        aria-hidden="true"
        className={`absolute inset-0 flex items-center justify-center bg-media/10 ${fade} group-hover:bg-media/25 group-focus-visible:bg-media/25`}
      >
        <m.span
          variants={{ rest: { scale: 1 }, pressed: { scale: pressScale } }}
          transition={quick}
          className="inline-flex items-center gap-2 rounded-xl px-6 py-3 bg-surface text-fg text-sm font-semibold shadow-lg dark:shadow-none ring-1 ring-line"
        >
          <Play {...iconProps("semibold", "fill-current")} />
          Play demo · {clock(video.durationSeconds)}
        </m.span>
      </span>
    </m.button>
  );
}

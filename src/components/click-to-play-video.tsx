"use client";

import { useEffect, useRef, useState } from "react";
import Image, { getImageProps } from "next/image";
import { Play } from "lucide-react";
import type { Media } from "@/content/projects";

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
 */
export function ClickToPlayVideo({ poster, video, title, sizes, priority, className = "" }: Props) {
  const [playing, setPlaying] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!playing || !el) return;
    // The play button is gone, so keep keyboard focus on the player.
    el.focus();
    // A browser may still refuse to play; the visible controls let the visitor start it.
    el.play().catch(() => {});
  }, [playing]);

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
        aria-label={`Demo video of ${title}`}
        className={`w-full h-auto bg-black ${className}`}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      aria-label={`Play demo video of ${title}, ${spoken(video.durationSeconds)}`}
      className={`group relative block w-full overflow-hidden ${className}`}
    >
      <Image src={poster.src} width={poster.width} height={poster.height} alt="" sizes={sizes} priority={priority} className="w-full h-auto" />
      <span
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center bg-black/10 transition-colors duration-200 group-hover:bg-black/25 group-focus-visible:bg-black/25"
      >
        <span className="inline-flex items-center gap-2 rounded-full px-5 py-3 bg-surface text-fg text-sm font-semibold shadow-lg ring-1 ring-line">
          <Play className="h-4 w-4 fill-current" />
          Play demo · {clock(video.durationSeconds)}
        </span>
      </span>
    </button>
  );
}

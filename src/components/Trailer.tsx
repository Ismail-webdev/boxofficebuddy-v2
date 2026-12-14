"use client";

import { useEffect, useRef, useState } from "react";
import type { Video } from "@/lib/types";
import { PlaceholderArt } from "./PosterArt";
import { CloseIcon, PlayIcon } from "./icons";

function embedUrl(key: string) {
  // youtube-nocookie avoids tracking cookies until the user presses play.
  return `https://www.youtube-nocookie.com/embed/${key}?autoplay=1&rel=0`;
}

function SampleNotice() {
  return (
    <div className="absolute inset-0 grid place-items-center bg-black/70 p-6 text-center text-sm text-white/80">
      Sample data has no real trailers. Add a TMDB key to play them.
    </div>
  );
}

/** Inline 16:9 player on the detail page: a thumbnail until it's clicked. */
export function TrailerPlayer({ video, seed }: { video: Video; seed: number }) {
  const [playing, setPlaying] = useState(false);
  const hasVideo = video.key !== "";

  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl bg-surface-2 ring-1 ring-line">
      {playing && hasVideo ? (
        <iframe
          src={embedUrl(video.key)}
          title={video.name}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0" aria-label={`Play ${video.name}`}>
          {hasVideo ? (
            // eslint-disable-next-line @next/next/no-img-element -- YouTube thumbnail, not worth optimising
            <img src={`https://i.ytimg.com/vi/${video.key}/hqdefault.jpg`} alt="" className="absolute inset-0 size-full object-cover" />
          ) : (
            <PlaceholderArt seed={seed + 2} />
          )}
          <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <span className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-accent text-accent-fg shadow-xl transition group-hover:scale-110">
            <PlayIcon size={22} />
          </span>
          <span className="absolute bottom-4 left-5 text-sm font-semibold text-white">{video.name}</span>
          {playing && !hasVideo && <SampleNotice />}
        </button>
      )}
    </div>
  );
}

/** "Watch trailer" button that opens the trailer in a modal dialog. */
export function TrailerButton({ video, title, variant = "primary" }: { video: Video; title: string; variant?: "primary" | "ghost" }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const styles =
    variant === "primary"
      ? "bg-accent text-accent-fg hover:brightness-105"
      : "border border-line bg-surface/70 text-fg backdrop-blur hover:border-muted";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition ${styles}`}
      >
        <PlayIcon size={12} /> Watch trailer
      </button>
      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === dialog.current && setOpen(false)}
        className="m-auto w-[min(960px,92vw)] overflow-visible bg-transparent p-0 backdrop:bg-black/80 backdrop:backdrop-blur-sm"
        aria-label={`${title} trailer`}
      >
        {open && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute -top-11 right-0 grid size-9 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
              aria-label="Close trailer"
            >
              <CloseIcon />
            </button>
            <div className="relative aspect-video overflow-hidden rounded-2xl bg-black">
              {video.key ? (
                <iframe
                  src={embedUrl(video.key)}
                  title={video.name}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  className="absolute inset-0 size-full"
                />
              ) : (
                <SampleNotice />
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

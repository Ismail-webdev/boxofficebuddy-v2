"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { mediaHref } from "@/lib/format";
import type { Video } from "@/lib/types";
import { PosterArt } from "./PosterArt";
import { RatingBadge } from "./RatingBadge";
import { TrailerButton } from "./Trailer";

export interface HeroSlide {
  id: number;
  type: "movie" | "tv";
  title: string;
  overview: string;
  backdropPath: string | null;
  rating: number;
  voteCount: number;
  meta: string[];
  trailer: Video | null;
}

const ROTATE_MS = 8000;

/** Home-page banner that rotates through today's top 5 trending titles. */
export function Hero({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % slides.length), ROTATE_MS);
    return () => clearTimeout(t);
  }, [index, paused, slides.length]);

  if (slides.length === 0) return null;
  const slide = slides[index];

  return (
    <section
      className="relative -mt-16 overflow-hidden"
      aria-roledescription="carousel"
      aria-label="Trending today"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* Backdrops are stacked and cross-faded. */}
      <div className="absolute inset-0">
        {slides.map((s, i) => (
          <div key={s.id} className={`absolute inset-0 transition-opacity duration-700 ${i === index ? "opacity-100" : "opacity-0"}`}>
            <PosterArt path={s.backdropPath} size="original" alt="" seed={s.id + 3} sizes="100vw" priority={i === 0} />
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/80 to-bg/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-transparent to-bg/40" />
      </div>

      <div className="relative mx-auto flex min-h-[560px] max-w-7xl flex-col justify-end px-4 pb-10 pt-32 sm:px-6 lg:min-h-[640px] lg:px-10">
        <div key={slide.id} className="max-w-xl animate-[fadeUp_.6s_ease-out]" aria-live="polite">
          <span className="inline-block rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold text-accent">
            #{index + 1} Trending today
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-fg sm:text-5xl lg:text-6xl">{slide.title}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
            <RatingBadge rating={slide.rating} voteCount={slide.voteCount} size="lg" />
            {slide.meta.map((m, i) => (
              <span key={m} className="flex items-center gap-3">
                {i > 0 && <span aria-hidden="true">·</span>}
                {m}
              </span>
            ))}
          </div>
          <p className="mt-4 line-clamp-3 text-base leading-relaxed text-fg/85">{slide.overview}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={mediaHref(slide)}
              className="inline-flex h-11 items-center rounded-full bg-accent px-5 text-sm font-semibold text-accent-fg transition hover:brightness-105"
            >
              View details
            </Link>
            {slide.trailer && <TrailerButton video={slide.trailer} title={slide.title} variant="ghost" />}
          </div>
        </div>

        <div className="mt-10 flex items-center gap-2" role="tablist" aria-label="Choose slide">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Show ${s.title}`}
              onClick={() => setIndex(i)}
              className={`h-1.5 rounded-full transition-all ${i === index ? "w-8 bg-accent" : "w-1.5 bg-muted/60 hover:bg-muted"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

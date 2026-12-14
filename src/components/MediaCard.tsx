import Link from "next/link";
import { primaryGenre } from "@/lib/genres";
import { mediaHref, year } from "@/lib/format";
import type { MediaItem } from "@/lib/types";
import { PosterArt } from "./PosterArt";
import { RatingBadge } from "./RatingBadge";

interface Props {
  item: MediaItem;
  /** Hide the "2026 · Drama" line (used in "More like this"). */
  compact?: boolean;
  priority?: boolean;
}

export function MediaCard({ item, compact, priority }: Props) {
  const caption = [year(item.releaseDate), primaryGenre(item.genreIds), item.type === "tv" ? "TV" : null]
    .filter(Boolean)
    .join(" · ");

  return (
    <Link href={mediaHref(item)} className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-surface-2 shadow-lg shadow-black/20 ring-1 ring-line/50">
        <PosterArt
          path={item.posterPath}
          size="w342"
          alt={item.title}
          seed={item.id}
          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 180px"
          priority={priority}
          className="object-cover transition duration-300 group-hover:scale-105"
        />
        <RatingBadge rating={item.rating} voteCount={item.voteCount} className="absolute left-2 top-2" />
      </div>
      <h3 className="mt-2.5 line-clamp-2 text-sm font-semibold leading-snug group-hover:text-accent">{item.title}</h3>
      {!compact && caption && <p className="mt-0.5 text-xs text-muted">{caption}</p>}
    </Link>
  );
}

export function MediaCardSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="skeleton aspect-[2/3] rounded-xl" />
      <div className="skeleton mt-3 h-3 w-4/5 rounded" />
      <div className="skeleton mt-2 h-2.5 w-1/2 rounded" />
    </div>
  );
}

export function GridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <li key={i}>
          <MediaCardSkeleton />
        </li>
      ))}
    </ul>
  );
}

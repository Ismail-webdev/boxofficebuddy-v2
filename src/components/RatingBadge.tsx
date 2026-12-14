import { ratingLabel, ratingTone, type RatingTone } from "@/lib/format";

const RING: Record<RatingTone, string> = {
  high: "border-good",
  mid: "border-warn",
  low: "border-bad",
  none: "border-muted",
};

interface Props {
  rating: number;
  voteCount: number;
  size?: "sm" | "lg";
  className?: string;
}

/** The circular score badge: green ≥ 7, amber ≥ 5, red below, "NR" when unrated. */
export function RatingBadge({ rating, voteCount, size = "sm", className = "" }: Props) {
  const label = ratingLabel(rating, voteCount);
  const dims = size === "lg" ? "size-12 border-[3px] text-base" : "size-8 border-2 text-[11px]";
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full bg-black/85 font-bold text-white ${dims} ${RING[ratingTone(rating, voteCount)]} ${className}`}
      aria-label={label === "NR" ? "Not rated yet" : `Rated ${label} out of 10`}
    >
      {label}
    </span>
  );
}

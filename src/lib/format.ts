// Small display helpers. Kept free of React so they are easy to unit test.

export function year(date: string | null): string | null {
  if (!date) return null;
  const y = date.slice(0, 4);
  return /^\d{4}$/.test(y) ? y : null;
}

/** 138 → "2h 18m", 45 → "45m". */
export function runtime(minutes: number | null): string | null {
  if (!minutes || minutes <= 0) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

/** 38000000 → "$38,000,000". Uses plain numbers, so box-office totals over $2.1B are fine. */
export function money(amount: number | null): string | null {
  if (!amount || amount <= 0) return null;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

/** "2026-03-14" → "14 Mar 2026". Formatted in UTC so server and browser agree. */
export function longDate(date: string | null): string | null {
  if (!date) return null;
  const d = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
}

export function compactNumber(n: number): string {
  return new Intl.NumberFormat("en-US").format(n);
}

export function languageName(code: string | null): string | null {
  if (!code) return null;
  try {
    return new Intl.DisplayNames(["en"], { type: "language" }).of(code) ?? code;
  } catch {
    return code;
  }
}

export type RatingTone = "high" | "mid" | "low" | "none";

/** Colour band for the rating ring: green ≥ 7, amber ≥ 5, red below, grey when unrated. */
export function ratingTone(rating: number, voteCount: number): RatingTone {
  if (voteCount === 0 || rating <= 0) return "none";
  if (rating >= 7) return "high";
  if (rating >= 5) return "mid";
  return "low";
}

export function ratingLabel(rating: number, voteCount: number): string {
  return ratingTone(rating, voteCount) === "none" ? "NR" : rating.toFixed(1);
}

/** TMDB image URL. `size` is one of TMDB's fixed widths, e.g. w342, w780, original. */
export function tmdbImage(path: string | null, size: string): string | null {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : null;
}

export function mediaHref(item: { type: "movie" | "tv"; id: number }): string {
  return `/${item.type}/${item.id}`;
}

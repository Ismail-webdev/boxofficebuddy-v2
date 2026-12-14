"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { compactNumber } from "@/lib/format";
import { GENRE_CHIPS, matchesGenres } from "@/lib/genres";
import type { ListQuery, MediaItem, Page } from "@/lib/types";
import { MediaCard, MediaCardSkeleton } from "./MediaCard";
import { TicketIcon } from "./icons";

export type SortKey = "popularity" | "rating" | "newest" | "title";

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "popularity", label: "Popularity" },
  { value: "rating", label: "Rating" },
  { value: "newest", label: "Newest" },
  { value: "title", label: "Title A–Z" },
];

function toParams(query: ListQuery, page: number): string {
  const p = new URLSearchParams({ kind: query.kind, page: String(page) });
  if (query.kind === "trending") p.set("window", query.window);
  if (query.kind === "category") p.set("category", query.category);
  if (query.kind === "search") p.set("q", query.query);
  return p.toString();
}

function sortItems(items: MediaItem[], sort: SortKey): MediaItem[] {
  if (sort === "popularity") return items; // TMDB already returns them in this order
  const copy = [...items];
  if (sort === "rating") copy.sort((a, b) => b.rating - a.rating);
  if (sort === "newest") copy.sort((a, b) => (b.releaseDate ?? "").localeCompare(a.releaseDate ?? ""));
  if (sort === "title") copy.sort((a, b) => a.title.localeCompare(b.title));
  return copy;
}

interface Props {
  query: ListQuery;
  /** Page 1, rendered on the server so the grid shows instantly. */
  initial: Page<MediaItem>;
  genres?: string[];
  sort?: SortKey;
  endMessage: string;
  emptyMessage?: string;
}

/**
 * A poster grid that loads more pages from /api/list.
 * The first "Load more" click switches on infinite scroll for the rest of the list.
 * Genre filter and sort are applied to everything loaded so far.
 */
export function InfiniteGrid({ query, initial, genres = [], sort = "popularity", endMessage, emptyMessage }: Props) {
  const [items, setItems] = useState(initial.results);
  const [page, setPage] = useState(initial.page);
  const [totalPages, setTotalPages] = useState(initial.totalPages);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [autoLoad, setAutoLoad] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);

  const hasMore = page < totalPages;

  const loadMore = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/list?${toParams(query, page + 1)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      const next = data as Page<MediaItem>;
      setItems((prev) => {
        // Lists can shift between requests, so drop titles we already show.
        const seen = new Set(prev.map((i) => `${i.type}-${i.id}`));
        return [...prev, ...next.results.filter((i) => !seen.has(`${i.type}-${i.id}`))];
      });
      setPage(next.page);
      setTotalPages(next.totalPages);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [query, page]);

  const filtered = useMemo(() => sortItems(items.filter((i) => matchesGenres(i.genreIds, genres)), sort), [items, genres, sort]);
  // When a genre filter hides most results, keep fetching until the page has a decent amount.
  const needsFill = genres.length > 0 && filtered.length < 12;
  const shouldAutoLoad = (autoLoad || needsFill) && hasMore && !loading && !error;

  // Load the next page when the sentinel under the grid comes near the viewport.
  // The observer is recreated after every load, and a new observer reports straight away,
  // so loading continues for as long as the sentinel stays visible.
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !shouldAutoLoad) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) loadMore();
      },
      { rootMargin: "600px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [shouldAutoLoad, loadMore]);

  const genreNames = GENRE_CHIPS.filter((g) => genres.includes(g.slug)).map((g) => g.name);
  const summary =
    genres.length > 0
      ? `Showing ${filtered.length} ${filtered.length === 1 ? "match" : "matches"} · ${genreNames.join(", ")}`
      : `Showing ${filtered.length} of ${compactNumber(initial.totalResults)}`;

  return (
    <div>
      {items.length > 0 && <p className="text-xs text-muted" aria-live="polite">{summary}</p>}

      {filtered.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {filtered.map((item, i) => (
            <li key={`${item.type}-${item.id}`}>
              <MediaCard item={item} priority={i < 6} />
            </li>
          ))}
        </ul>
      )}

      {!loading && filtered.length === 0 && (!hasMore || error) && (
        <EmptyState title={emptyMessage ?? "Nothing matches these filters"} />
      )}

      {loading && (
        <div className="mt-8">
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6" aria-hidden="true">
            {Array.from({ length: 6 }, (_, i) => (
              <li key={i}>
                <MediaCardSkeleton />
              </li>
            ))}
          </ul>
          <p className="mt-6 flex items-center justify-center gap-2 text-sm text-muted" role="status">
            <span className="size-4 animate-spin rounded-full border-2 border-muted border-t-accent" />
            Loading more…
          </p>
        </div>
      )}

      {error && (
        <div className="mt-10 text-center" role="alert">
          <p className="text-sm text-bad">{error}</p>
          <button type="button" onClick={loadMore} className="mt-3 rounded-full border border-line bg-surface px-5 py-2 text-sm font-semibold hover:border-muted">
            Try again
          </button>
        </div>
      )}

      {!loading && !error && hasMore && !autoLoad && !needsFill && (
        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() => {
              setAutoLoad(true);
              loadMore();
            }}
            className="rounded-full border border-line bg-surface px-6 py-2.5 text-sm font-semibold transition hover:border-muted"
          >
            Load more
          </button>
        </div>
      )}

      {!hasMore && filtered.length > 0 && (
        <div className="mt-14 flex flex-col items-center gap-2 border-t border-line pt-10 text-center">
          <TicketIcon size={28} className="text-muted" />
          <p className="font-semibold">{endMessage}</p>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="text-sm font-semibold text-accent underline-offset-4 hover:underline">
            Back to top
          </button>
        </div>
      )}

      <div ref={sentinel} aria-hidden="true" />
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mt-16 flex flex-col items-center gap-2 text-center">
      <TicketIcon size={32} className="text-muted" />
      <p className="font-semibold">{title}</p>
      {children && <div className="text-sm text-muted">{children}</div>}
    </div>
  );
}

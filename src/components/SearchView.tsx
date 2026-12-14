"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { MediaItem, Page } from "@/lib/types";
import { EmptyState, InfiniteGrid } from "./InfiniteGrid";
import { GridSkeleton } from "./MediaCard";
import { SearchIcon, TrendingIcon } from "./icons";

type Result = { query: string; page: Page<MediaItem> } | { query: string; error: string };

/** Live search: results update as you type, and the query is kept in ?q= for sharing. */
export function SearchView({ popular }: { popular: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const urlQuery = params.get("q") ?? "";

  const [text, setText] = useState(urlQuery);
  const [result, setResult] = useState<Result | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep the box in sync when the URL changes from outside (header search, back button).
  const [lastUrlQuery, setLastUrlQuery] = useState(urlQuery);
  if (urlQuery !== lastUrlQuery) {
    setLastUrlQuery(urlQuery);
    setText(urlQuery);
  }

  // Debounce typing into the URL.
  useEffect(() => {
    const q = text.trim();
    if (q === urlQuery.trim()) return;
    const t = setTimeout(() => {
      router.replace(q ? `${pathname}?q=${encodeURIComponent(q)}` : pathname, { scroll: false });
    }, 300);
    return () => clearTimeout(t);
  }, [text, urlQuery, pathname, router]);

  // Fetch page 1 whenever the URL query changes; later pages are loaded by InfiniteGrid.
  const query = urlQuery.trim();
  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    fetch(`/api/list?kind=search&q=${encodeURIComponent(query)}`, { signal: controller.signal })
      .then(async (res) => {
        const data = await res.json();
        setResult(res.ok ? { query, page: data } : { query, error: data.error ?? "Search failed." });
      })
      .catch((e) => {
        if (e.name !== "AbortError") setResult({ query, error: "Search failed. Check your connection." });
      });
    return () => controller.abort();
  }, [query]);

  const current = query && result?.query === query ? result : null;

  return (
    <>
      <div className={`mx-auto max-w-2xl text-center transition-all ${query ? "pt-4" : "pt-20"}`}>
        {!query && <h1 className="mb-8 text-4xl font-extrabold tracking-tight sm:text-5xl">Find any movie or show</h1>}
        <form role="search" onSubmit={(e) => e.preventDefault()} className="relative">
          <SearchIcon size={18} className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            ref={inputRef}
            autoFocus
            type="search"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search for a movie or TV show, e.g. Dune"
            aria-label="Search movies and TV shows"
            className="h-14 w-full rounded-xl border border-line bg-surface pl-13 pr-5 text-base text-fg placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </form>
        {!query && popular.length > 0 && (
          <div className="mt-8">
            <p className="text-sm text-muted">Popular searches</p>
            <ul className="mt-3 flex flex-wrap justify-center gap-2">
              {popular.map((title) => (
                <li key={title}>
                  <Link
                    href={`/search?q=${encodeURIComponent(title)}`}
                    className="flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium transition hover:border-accent hover:text-accent"
                  >
                    <TrendingIcon size={14} className="text-muted" />
                    {title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {query && (
        <section className="mt-10" aria-label="Search results">
          {!current && <GridSkeleton />}
          {current && "error" in current && <EmptyState title={current.error} />}
          {current && "page" in current && current.page.results.length === 0 && (
            <EmptyState title={`No results for “${query}”`}>Check the spelling or try a different title.</EmptyState>
          )}
          {current && "page" in current && current.page.results.length > 0 && (
            <InfiniteGrid
              key={query}
              query={{ kind: "search", query }}
              initial={current.page}
              endMessage="That's every match"
            />
          )}
        </section>
      )}
    </>
  );
}

"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { GENRE_CHIPS } from "@/lib/genres";
import type { MediaItem, Page, TimeWindow } from "@/lib/types";
import { CheckIcon, ChevronDown } from "./icons";
import { InfiniteGrid, SORT_OPTIONS, type SortKey } from "./InfiniteGrid";
import { Segmented } from "./Segmented";

/**
 * Trending page controls. All state lives in the URL
 * (?window=week&genres=drama,thriller&sort=rating), so filtered views can be shared and bookmarked.
 */
export function TrendingExplorer({ day, week }: { day: Page<MediaItem>; week: Page<MediaItem> }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const period: TimeWindow = params.get("window") === "week" ? "week" : "day";
  const genres = (params.get("genres") ?? "").split(",").filter((g) => GENRE_CHIPS.some((c) => c.slug === g));
  const sortParam = params.get("sort") as SortKey | null;
  const sort: SortKey = SORT_OPTIONS.some((o) => o.value === sortParam) ? sortParam! : "popularity";

  function update(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function toggleGenre(slug: string) {
    const set = genres.includes(slug) ? genres.filter((g) => g !== slug) : [...genres, slug];
    update({ genres: set.join(",") || null });
  }

  return (
    <>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Trending</h1>
          <p className="mt-1 text-sm text-muted">What everyone is watching right now</p>
        </div>
        <Segmented
          label="Trending period"
          value={period}
          onChange={(v) => update({ window: v === "day" ? null : v })}
          options={[
            { value: "day", label: "Today" },
            { value: "week", label: "This week" },
          ]}
        />
        <label className="ml-auto flex items-center gap-3 text-sm text-muted">
          Sort by
          <span className="relative">
            <select
              value={sort}
              onChange={(e) => update({ sort: e.target.value === "popularity" ? null : e.target.value })}
              className="h-10 appearance-none rounded-lg border border-line bg-surface py-0 pl-3 pr-9 font-medium text-fg focus:border-muted focus:outline-none"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
          </span>
        </label>
      </div>

      <ul className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1" aria-label="Filter by genre">
        <li className="shrink-0">
          <Chip active={genres.length === 0} onClick={() => update({ genres: null })}>
            All
          </Chip>
        </li>
        {GENRE_CHIPS.map((g) => (
          <li key={g.slug} className="shrink-0">
            <Chip active={genres.includes(g.slug)} onClick={() => toggleGenre(g.slug)} check>
              {g.name}
            </Chip>
          </li>
        ))}
      </ul>

      <div className="mt-6">
        <InfiniteGrid
          // A new key resets loaded pages when the period changes.
          key={period}
          query={{ kind: "trending", window: period }}
          initial={period === "day" ? day : week}
          genres={genres}
          sort={sort}
          endMessage={`That's everything trending ${period === "day" ? "today" : "this week"}`}
        />
      </div>
    </>
  );
}

function Chip({ active, onClick, check, children }: { active: boolean; onClick: () => void; check?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-medium transition ${
        active ? "border-accent bg-accent/10 text-accent" : "border-line bg-surface hover:border-muted"
      }`}
    >
      {active && check && <CheckIcon size={14} />}
      {children}
    </button>
  );
}

import { GenreChips } from "@/components/GenreChips";
import { Hero, type HeroSlide } from "@/components/Hero";
import { MediaCard } from "@/components/MediaCard";
import { ScrollRow } from "@/components/ScrollRow";
import { TrendingRow } from "@/components/TrendingRow";
import { runtime, year } from "@/lib/format";
import { getCategory, getHeroItems, getTrending } from "@/lib/tmdb";
import type { Category, MediaItem } from "@/lib/types";

const ROWS: { title: string; category: Category; href: string }[] = [
  { title: "Popular now", category: "popular", href: "/browse/popular" },
  { title: "Top rated", category: "top_rated", href: "/browse/top-rated" },
  { title: "Upcoming", category: "upcoming", href: "/browse/upcoming" },
];

export default async function HomePage() {
  // All of these are cached server functions and run in parallel.
  const [hero, day, week, ...rows] = await Promise.all([
    getHeroItems(),
    getTrending("day"),
    getTrending("week"),
    ...ROWS.map((r) => getCategory(r.category)),
  ]);

  // Only send the hero the fields it needs (not full cast lists etc.).
  const slides: HeroSlide[] = hero.map((d) => ({
    id: d.id,
    type: d.type,
    title: d.title,
    overview: d.overview,
    backdropPath: d.backdropPath,
    rating: d.rating,
    voteCount: d.voteCount,
    meta: [year(d.releaseDate), runtime(d.runtime), d.genres.slice(0, 2).map((g) => g.name).join(", ")].filter(
      (m): m is string => !!m,
    ),
    trailer: d.trailer,
  }));

  return (
    <>
      <Hero slides={slides} />
      <GenreChips />
      <TrendingRow day={day.results} week={week.results} />
      {ROWS.map((row, i) => (
        <ScrollRow key={row.category} title={row.title} seeAllHref={row.href}>
          {rows[i].results.map((item: MediaItem) => (
            <MediaCard key={`${item.type}-${item.id}`} item={item} />
          ))}
        </ScrollRow>
      ))}
    </>
  );
}

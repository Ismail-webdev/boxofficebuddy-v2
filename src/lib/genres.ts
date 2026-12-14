// TMDB genre ids. Movie and TV use mostly the same ids; a few TV-only
// genres (e.g. "Action & Adventure") are mapped onto the movie chips so
// one filter works for both.

export interface GenreChip {
  slug: string;
  name: string;
  /** Every TMDB genre id that should match this chip. */
  ids: number[];
}

export const GENRE_CHIPS: GenreChip[] = [
  { slug: "action", name: "Action", ids: [28, 10759] },
  { slug: "adventure", name: "Adventure", ids: [12, 10759] },
  { slug: "animation", name: "Animation", ids: [16] },
  { slug: "comedy", name: "Comedy", ids: [35] },
  { slug: "drama", name: "Drama", ids: [18] },
  { slug: "horror", name: "Horror", ids: [27] },
  { slug: "romance", name: "Romance", ids: [10749] },
  { slug: "sci-fi", name: "Sci-Fi", ids: [878, 10765] },
  { slug: "thriller", name: "Thriller", ids: [53] },
];

const GENRE_NAMES: Record<number, string> = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  14: "Fantasy",
  36: "History",
  27: "Horror",
  10402: "Music",
  9648: "Mystery",
  10749: "Romance",
  878: "Sci-Fi",
  10770: "TV Movie",
  53: "Thriller",
  10752: "War",
  37: "Western",
  10759: "Action & Adventure",
  10762: "Kids",
  10763: "News",
  10764: "Reality",
  10765: "Sci-Fi & Fantasy",
  10766: "Soap",
  10767: "Talk",
  10768: "War & Politics",
};

export function genreName(id: number): string | undefined {
  return GENRE_NAMES[id];
}

/** The first known genre name, used in "2026 · Drama" card captions. */
export function primaryGenre(ids: number[]): string | undefined {
  for (const id of ids) {
    const name = GENRE_NAMES[id];
    if (name) return name;
  }
  return undefined;
}

/** True when the item matches ANY of the selected chips (empty selection matches all). */
export function matchesGenres(itemGenreIds: number[], selectedSlugs: string[]): boolean {
  if (selectedSlugs.length === 0) return true;
  return GENRE_CHIPS.some(
    (chip) => selectedSlugs.includes(chip.slug) && chip.ids.some((id) => itemGenreIds.includes(id)),
  );
}

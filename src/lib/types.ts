// Shared shapes used by both the server (data layer) and the UI.
// Every TMDB response is normalised into these types in `lib/tmdb.ts`,
// so components never deal with raw TMDB field names.

export type MediaType = "movie" | "tv";

/** A title as it appears on a card or in a list. */
export interface MediaItem {
  id: number;
  type: MediaType;
  title: string;
  overview: string;
  /** ISO date (yyyy-mm-dd) or null when unknown. */
  releaseDate: string | null;
  posterPath: string | null;
  backdropPath: string | null;
  /** 0–10. */
  rating: number;
  voteCount: number;
  popularity: number;
  genreIds: number[];
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profilePath: string | null;
}

export interface Video {
  key: string;
  name: string;
  type: string;
  official: boolean;
}

/** Everything shown on the detail page. */
export interface MediaDetails extends MediaItem {
  tagline: string | null;
  /** Minutes. Movies use runtime, TV shows use the typical episode length. */
  runtime: number | null;
  certification: string | null;
  genres: { id: number; name: string }[];
  /** Director for movies, creators for TV. */
  directors: string[];
  originalLanguage: string | null;
  budget: number | null;
  revenue: number | null;
  seasons: number | null;
  episodes: number | null;
  status: string | null;
  cast: CastMember[];
  trailer: Video | null;
  similar: MediaItem[];
}

/** One page of a paginated list. */
export interface Page<T> {
  page: number;
  totalPages: number;
  totalResults: number;
  results: T[];
}

export type TimeWindow = "day" | "week";

/** The "See all" lists on the home page. */
export type Category = "popular" | "top_rated" | "upcoming" | "now_playing";

/** What the client-side infinite list asks the /api/list endpoint for. */
export type ListQuery =
  | { kind: "trending"; window: TimeWindow }
  | { kind: "category"; category: Category }
  | { kind: "search"; query: string };

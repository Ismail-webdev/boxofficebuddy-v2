import "server-only";
import { cacheLife } from "next/cache";
import * as mock from "./mock";
import type {
  CastMember,
  Category,
  MediaDetails,
  MediaItem,
  MediaType,
  Page,
  TimeWindow,
  Video,
} from "./types";

// ---------------------------------------------------------------------------
// TMDB data layer.
//
// - Runs only on the server, so the API key never reaches the browser.
// - Every function is cached with `"use cache"`; TMDB data changes slowly,
//   so most lists are reused for an hour instead of being fetched per visit.
// - Without TMDB_API_KEY the app serves sample data from `lib/mock.ts`,
//   so it can be developed and demoed without a key.
// ---------------------------------------------------------------------------

const API = "https://api.themoviedb.org/3";
/** TMDB refuses pages past 500. */
const MAX_PAGES = 500;

export function usingSampleData(): boolean {
  return !process.env.TMDB_API_KEY;
}

async function tmdb<T>(path: string, params: Record<string, string | number> = {}): Promise<T> {
  const key = process.env.TMDB_API_KEY!;
  const url = new URL(API + path);
  url.searchParams.set("language", "en-US");
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));

  // TMDB issues two kinds of credential: a v4 "read access token" (a JWT,
  // sent as a Bearer header) and a v3 "API key" (sent as a query param).
  const headers: HeadersInit = { accept: "application/json" };
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;
  else url.searchParams.set("api_key", key);

  const res = await fetch(url, { headers });
  if (res.status === 404) throw new NotFoundError(path);
  if (!res.ok) throw new Error(`TMDB ${res.status} for ${path}`);
  return res.json() as Promise<T>;
}

class NotFoundError extends Error {}

// ----- Raw TMDB shapes (only the fields we use) ----------------------------

interface RawItem {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  overview?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  vote_average?: number;
  vote_count?: number;
  popularity?: number;
  genre_ids?: number[];
  genres?: { id: number; name: string }[];
}

interface RawPage {
  page: number;
  total_pages: number;
  total_results: number;
  results: RawItem[];
}

interface RawVideo {
  key: string;
  name: string;
  site: string;
  type: string;
  official?: boolean;
}

interface RawCredits {
  cast: { id: number; name: string; character?: string; profile_path: string | null }[];
  crew: { name: string; job: string }[];
}

interface RawDetails extends RawItem {
  tagline?: string;
  runtime?: number | null;
  episode_run_time?: number[];
  last_episode_to_air?: { runtime?: number | null } | null;
  original_language?: string;
  budget?: number;
  revenue?: number;
  status?: string;
  number_of_seasons?: number;
  number_of_episodes?: number;
  created_by?: { name: string }[];
  credits?: RawCredits;
  videos?: { results: RawVideo[] };
  release_dates?: { results: { iso_3166_1: string; release_dates: { certification: string }[] }[] };
  content_ratings?: { results: { iso_3166_1: string; rating: string }[] };
  recommendations?: RawPage;
  similar?: RawPage;
}

// ----- Normalisation --------------------------------------------------------

function toItem(raw: RawItem, fallbackType: MediaType): MediaItem {
  const type: MediaType = raw.media_type === "tv" || raw.media_type === "movie" ? raw.media_type : fallbackType;
  return {
    id: raw.id,
    type,
    title: (type === "movie" ? raw.title : raw.name) ?? raw.title ?? raw.name ?? "Untitled",
    overview: raw.overview ?? "",
    releaseDate: (type === "movie" ? raw.release_date : raw.first_air_date) || null,
    posterPath: raw.poster_path ?? null,
    backdropPath: raw.backdrop_path ?? null,
    rating: raw.vote_average ?? 0,
    voteCount: raw.vote_count ?? 0,
    popularity: raw.popularity ?? 0,
    genreIds: raw.genre_ids ?? raw.genres?.map((g) => g.id) ?? [],
  };
}

function toPage(raw: RawPage, fallbackType: MediaType): Page<MediaItem> {
  return {
    page: raw.page,
    totalPages: Math.min(raw.total_pages, MAX_PAGES),
    totalResults: raw.total_results,
    results: raw.results
      // "trending/all" and "search/multi" also return people; we only list titles.
      .filter((r) => !r.media_type || r.media_type === "movie" || r.media_type === "tv")
      .map((r) => toItem(r, fallbackType)),
  };
}

/** Prefer an official YouTube trailer, then any trailer, then a teaser. */
export function pickTrailer(videos: RawVideo[]): Video | null {
  const yt = videos.filter((v) => v.site === "YouTube");
  const rank = (v: RawVideo) => (v.type === "Trailer" ? 0 : v.type === "Teaser" ? 2 : 4) + (v.official ? 0 : 1);
  const best = [...yt].sort((a, b) => rank(a) - rank(b))[0];
  return best ? { key: best.key, name: best.name, type: best.type, official: !!best.official } : null;
}

function certification(raw: RawDetails, type: MediaType): string | null {
  if (type === "movie") {
    const us = raw.release_dates?.results.find((r) => r.iso_3166_1 === "US");
    return us?.release_dates.map((d) => d.certification).find(Boolean) || null;
  }
  return raw.content_ratings?.results.find((r) => r.iso_3166_1 === "US")?.rating || null;
}

function toDetails(raw: RawDetails, type: MediaType): MediaDetails {
  const base = toItem({ ...raw, media_type: type }, type);
  const cast: CastMember[] = (raw.credits?.cast ?? []).slice(0, 20).map((c) => ({
    id: c.id,
    name: c.name,
    character: c.character ?? "",
    profilePath: c.profile_path,
  }));
  const directors =
    type === "movie"
      ? (raw.credits?.crew ?? []).filter((c) => c.job === "Director").map((c) => c.name)
      : (raw.created_by ?? []).map((c) => c.name);
  const similarRaw = raw.recommendations?.results.length ? raw.recommendations : raw.similar;

  return {
    ...base,
    tagline: raw.tagline || null,
    runtime: raw.runtime || raw.episode_run_time?.[0] || raw.last_episode_to_air?.runtime || null,
    certification: certification(raw, type),
    genres: raw.genres ?? [],
    directors: [...new Set(directors)],
    originalLanguage: raw.original_language ?? null,
    budget: raw.budget || null,
    revenue: raw.revenue || null,
    seasons: raw.number_of_seasons ?? null,
    episodes: raw.number_of_episodes ?? null,
    status: raw.status ?? null,
    cast,
    trailer: pickTrailer(raw.videos?.results ?? []),
    similar: similarRaw ? toPage(similarRaw, type).results.slice(0, 18) : [],
  };
}

// ----- Public API -----------------------------------------------------------

export async function getTrending(window: TimeWindow, page = 1): Promise<Page<MediaItem>> {
  "use cache";
  cacheLife("hours");
  if (usingSampleData()) return mock.trending(window, page);
  return toPage(await tmdb<RawPage>(`/trending/all/${window}`, { page }), "movie");
}

export async function getCategory(category: Category, page = 1): Promise<Page<MediaItem>> {
  "use cache";
  cacheLife("hours");
  if (usingSampleData()) return mock.category(category, page);
  return toPage(await tmdb<RawPage>(`/movie/${category}`, { page }), "movie");
}

export async function searchTitles(query: string, page = 1): Promise<Page<MediaItem>> {
  "use cache";
  cacheLife("minutes");
  const q = query.trim();
  if (!q) return { page: 1, totalPages: 0, totalResults: 0, results: [] };
  if (usingSampleData()) return mock.search(q, page);
  return toPage(await tmdb<RawPage>("/search/multi", { query: q, page, include_adult: "false" }), "movie");
}

export async function getDetails(type: MediaType, id: number): Promise<MediaDetails | null> {
  "use cache";
  cacheLife("hours");
  if (usingSampleData()) return mock.details(type, id);
  const extras =
    type === "movie"
      ? "credits,videos,release_dates,recommendations,similar"
      : "credits,videos,content_ratings,recommendations,similar";
  try {
    return toDetails(await tmdb<RawDetails>(`/${type}/${id}`, { append_to_response: extras }), type);
  } catch (e) {
    if (e instanceof NotFoundError) return null;
    throw e;
  }
}

/** The five titles in the home-page hero, with runtime, genres and trailer filled in. */
export async function getHeroItems(): Promise<MediaDetails[]> {
  "use cache";
  cacheLife("hours");
  const { results } = await getTrending("day");
  const picks = results.filter((r) => r.backdropPath || usingSampleData()).slice(0, 5);
  const details = await Promise.all(picks.map((p) => getDetails(p.type, p.id)));
  return details.filter((d): d is MediaDetails => d !== null);
}

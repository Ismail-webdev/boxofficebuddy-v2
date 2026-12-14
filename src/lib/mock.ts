// Sample data used when no TMDB_API_KEY is set. Titles are made up (taken
// from the design mock-ups) and posters are left empty, so the UI shows its
// generated placeholder art instead of real images.

import { genreName } from "./genres";
import type { Category, MediaDetails, MediaItem, MediaType, Page, TimeWindow } from "./types";

const PAGE_SIZE = 20;

type Seed = [id: number, type: MediaType, title: string, date: string, rating: number, genres: number[], overview: string];

const SEEDS: Seed[] = [
  [101, "movie", "Saltwater Kings", "2026-03-14", 8.4, [18, 12], "Three estranged brothers inherit a failing fishing boat and one last season to save it, racing a storm, a rival crew and their own stubborn pride along a cold northern coast."],
  [102, "movie", "Neon Harbor", "2026-01-22", 7.9, [53, 80], "A night-shift dock inspector finds a container that isn't on any manifest — and a city that would rather she never opened it."],
  [103, "movie", "The Quiet Orbit", "2025-10-03", 7.2, [878, 18], "Alone on a research station after contact with Earth goes silent, an engineer starts hearing a voice on the old radio band."],
  [104, "movie", "Paper Lanterns", "2026-04-18", 8.1, [16, 10751], "A shy lantern-maker's apprentice follows a runaway paper fox through a festival night where every wish takes flight."],
  [105, "movie", "Glass Mountain", "2026-02-27", 6.4, [28, 12], "A retired climber is pulled into one last rescue on a peak made treacherous by a record heatwave."],
  [106, "movie", "Midnight Ferry", "2025-11-07", 4.6, [27], "The last crossing of the night never reaches the other shore, and the passengers slowly realise they've made this trip before."],
  [107, "movie", "Second Summer", "2026-06-12", 7.6, [10749, 35], "Two former best friends spend one more summer running their late grandmother's seaside café."],
  [108, "movie", "Ironwood: The Long Ride North to Calder Pass", "2024-09-20", 6.9, [37, 12], "A cattle drive becomes a race against winter when the only pass north is about to close."],
  [109, "movie", "Low Tide", "2026-05-01", 7.1, [18], "When the bay recedes further than anyone remembers, a fishing village uncovers what it buried decades ago."],
  [110, "tv", "Static Bloom", "2025-08-14", 5.8, [10765, 53], "In a town where every radio picks up the same strange broadcast, a teenage hacker tries to trace the signal."],
  [111, "movie", "The Cartographer", "2026-07-30", 0, [18], "A mapmaker charting a disputed border discovers her maps are being used to move it."],
  [112, "tv", "Copper Sky", "2026-03-02", 7.4, [53, 18], "A mining town's new sheriff learns the company owns the land, the water and most of the people."],
  [113, "movie", "Harbor Lights", "2025-12-19", 6.8, [35, 10749], "A lighthouse keeper's hotel gets one booking every winter — this year, it's the woman he never got over."],
  [114, "tv", "The Night Desk", "2026-01-05", 8.0, [18, 80], "Inside the overnight newsroom of a failing city paper, one story could save it or bury everyone."],
  [115, "movie", "Orchard Road", "2025-09-12", 7.3, [18, 10751], "Three generations of a family argue over whether to sell the apple orchard that raised them."],
  [116, "movie", "Afterglow Protocol", "2026-08-21", 6.1, [878, 28], "An AI built to evacuate cities decides one of them isn't worth saving."],
  [117, "tv", "Small Hours", "2025-07-01", 7.7, [35], "A sitcom about the staff of a 24-hour laundromat and the regulars who never seem to leave."],
  [118, "movie", "The Long Exhale", "2026-02-06", 5.2, [27, 53], "A free diver surfaces from a record attempt to find the beach deserted."],
  [119, "movie", "Kite Season", "2026-09-04", 0, [16, 12], "A girl and her grandfather build a kite big enough to reach the island her family left behind."],
  [120, "tv", "Borderline", "2024-11-15", 6.6, [80, 18], "Two detectives from rival countries share one case and one very small office."],
];

function hydrate([id, type, title, date, rating, genreIds, overview]: Seed, index: number): MediaItem {
  return {
    id,
    type,
    title,
    overview,
    releaseDate: date,
    posterPath: null,
    backdropPath: null,
    rating,
    voteCount: rating ? 1200 + ((id * 937) % 14000) : 0,
    popularity: 1000 - index * 17,
    genreIds,
  };
}

const ITEMS = SEEDS.map(hydrate);

function paginate(items: MediaItem[], page: number, pages = 1): Page<MediaItem> {
  // Repeat the list a few times (with shifted order and unique ids) so infinite scroll has something to load.
  const all: MediaItem[] = [];
  for (let p = 0; p < pages; p++) {
    const rotated = items.slice(p * 3).concat(items.slice(0, p * 3));
    all.push(...rotated.map((it) => (p === 0 ? it : { ...it, id: it.id + p * 1000 })));
  }
  const start = (page - 1) * PAGE_SIZE;
  return {
    page,
    totalPages: Math.ceil(all.length / PAGE_SIZE),
    totalResults: all.length,
    results: all.slice(start, start + PAGE_SIZE),
  };
}

export function trending(window: TimeWindow, page: number): Page<MediaItem> {
  const list = window === "day" ? ITEMS : [...ITEMS].reverse();
  return paginate(list, page, 3);
}

export function category(cat: Category, page: number): Page<MediaItem> {
  const movies = ITEMS.filter((i) => i.type === "movie");
  const sorted =
    cat === "top_rated"
      ? [...movies].sort((a, b) => b.rating - a.rating)
      : cat === "upcoming"
        ? [...movies].sort((a, b) => (b.releaseDate ?? "").localeCompare(a.releaseDate ?? ""))
        : cat === "now_playing"
          ? movies.slice(4).concat(movies.slice(0, 4))
          : movies.slice(3).concat(movies.slice(0, 3));
  return paginate(sorted, page, 2);
}

export function search(query: string, page: number): Page<MediaItem> {
  const q = query.toLowerCase();
  return paginate(ITEMS.filter((i) => i.title.toLowerCase().includes(q) || i.overview.toLowerCase().includes(q)), page);
}

const CAST = [
  ["Mara Okafor", "Jo Reyes"],
  ["Tomas Lindqvist", "Erik Reyes"],
  ["Dev Anand Rao", "Sam Reyes"],
  ["Ines Duarte", "Captain Vela"],
  ["Kenji Moriyama", "Harbor master"],
  ["Lucía Ferrer", "Ana"],
  ["Noah Brandt", "Pieter"],
  ["Aisha Kamara", "Dr. Lund"],
];

export function details(type: MediaType, id: number): MediaDetails | null {
  // Ids above 1000 are the repeated copies made by paginate(); map them back to the seed.
  const item = ITEMS.find((i) => i.id === id % 1000);
  if (!item || item.type !== type) return null;
  const isFirst = item.id === 101;
  // One title (The Cartographer) deliberately has no facts, to show the empty state.
  const bare = item.id === 111;
  return {
    ...item,
    id,
    tagline: isFirst ? "One boat. One season. No way back." : null,
    runtime: bare ? null : type === "tv" ? 48 : 95 + (item.id % 50),
    certification: bare ? null : type === "tv" ? "TV-14" : "PG-13",
    genres: item.genreIds.map((g) => ({ id: g, name: genreName(g) ?? "Other" })),
    directors: bare ? [] : [type === "tv" ? "Rafael Ortega" : "Hanne Solberg"],
    originalLanguage: bare ? null : "en",
    budget: bare || type === "tv" ? null : isFirst ? 38_000_000 : 20_000_000 + (item.id % 7) * 9_000_000,
    revenue: bare || type === "tv" ? null : isFirst ? 162_400_000 : 2_400_000_000 + item.id,
    seasons: type === "tv" ? 2 : null,
    episodes: type === "tv" ? 16 : null,
    status: type === "tv" ? "Returning Series" : "Released",
    cast: bare ? [] : CAST.map(([name, character], i) => ({ id: i + 1, name, character, profilePath: null })),
    trailer: bare ? null : { key: "", name: "Official trailer", type: "Trailer", official: true },
    similar: ITEMS.filter((i) => i.id !== item.id).slice(0, 12),
  };
}

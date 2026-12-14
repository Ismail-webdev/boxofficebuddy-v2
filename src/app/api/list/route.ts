import { getCategory, getTrending, searchTitles } from "@/lib/tmdb";
import type { Category } from "@/lib/types";

// GET /api/list?kind=trending&window=day&page=2
// GET /api/list?kind=category&category=popular&page=2
// GET /api/list?kind=search&q=harbor&page=1
//
// Used by the browser for "Load more", infinite scroll and live search.
// It calls the same cached server functions as the pages, so the TMDB key
// stays on the server.

const CATEGORIES: Category[] = ["popular", "top_rated", "upcoming", "now_playing"];

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const page = Math.min(Math.max(Number(params.get("page")) || 1, 1), 500);

  try {
    switch (params.get("kind")) {
      case "trending": {
        const window = params.get("window") === "week" ? "week" : "day";
        return Response.json(await getTrending(window, page));
      }
      case "category": {
        const category = params.get("category") as Category;
        if (!CATEGORIES.includes(category)) return bad("Unknown category");
        return Response.json(await getCategory(category, page));
      }
      case "search": {
        const q = (params.get("q") ?? "").slice(0, 100);
        return Response.json(await searchTitles(q, page));
      }
      default:
        return bad("Unknown list kind");
    }
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Could not reach TMDB. Try again in a moment." }, { status: 502 });
  }
}

function bad(message: string) {
  return Response.json({ error: message }, { status: 400 });
}

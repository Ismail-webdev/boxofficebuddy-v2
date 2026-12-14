# BoxOfficeBuddy

Find what to watch, fast. Browse trending movies and TV shows, filter by genre, watch trailers, and see cast, ratings and box-office numbers.

Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript** and **Tailwind CSS 4**, using data from [TMDB](https://www.themoviedb.org/).

> This is a rewrite of the original ASP.NET MVC 5 version, which is still on the `main` branch.

## Features

- **Home**: a rotating hero for today's top 5 trending titles (with trailer), genre shortcuts, and scrollable rows for Trending (today / this week), Popular, Top rated and Upcoming
- **Trending**: today / this week toggle, multi-select genre filter, sorting, "Load more" then infinite scroll, and loading and end-of-list states. Filters are kept in the URL, so they can be shared.
- **Search**: live results as you type, for movies and TV, with popular-search suggestions and a "/" shortcut from any page
- **Detail pages** (`/movie/:id`, `/tv/:id`): poster, tagline, certification, genres, user score, overview, top-billed cast, an inline trailer player, key facts (director, release date, language, budget, revenue; or seasons and episodes for TV) and "More like this". Empty fact rows are hidden.
- **See all** pages for each home row
- Light and dark theme with no flash on load, responsive down to phone width, keyboard and screen-reader friendly

## Getting started

```bash
npm install
cp .env.example .env.local   # then paste your TMDB key into it
npm run dev                  # http://localhost:3000
```

Get a free key at <https://www.themoviedb.org/settings/api>. Either the **API Key** (v3) or the **API Read Access Token** (v4) works.

**No key?** The app still runs with built-in sample data and placeholder art, which is handy for working on the UI.

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` / `npm start` | Production build / serve it |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm test` | Unit tests (Vitest) |

## Deploying

The easiest host is [Vercel](https://vercel.com/new): import the repo and add `TMDB_API_KEY` under *Environment Variables*. Any Node.js host works too (`npm run build && npm start`).

## How it's organised

```
src/
  app/                      Routes (each folder = a URL)
    page.tsx                Home
    trending/               Trending page
    search/                 Search page
    movie/[id], tv/[id]     Detail pages
    browse/[category]/      "See all" lists
    api/list/route.ts       JSON endpoint the browser calls for more pages
  components/               UI pieces (cards, rows, hero, trailer, grid…)
  lib/
    tmdb.ts                 All TMDB calls, server-only and cached
    mock.ts                 Sample data used when there's no API key
    types.ts                The app's own data shapes
    format.ts, genres.ts    Small helpers (with tests in __tests__/)
```

Some ideas worth knowing:

- **The API key never reaches the browser.** Only `lib/tmdb.ts` talks to TMDB, and it imports `server-only`. The browser calls this app's own `/api/list` endpoint instead.
- **Caching.** Data functions use the `"use cache"` directive with `cacheLife("hours")`, so a TMDB list is fetched about once an hour, not on every visit. (The old version made 100+ TMDB calls per page load.)
- **Server and client components.** Pages are server components that fetch data. Only interactive parts (hero carousel, toggles, infinite grid, search box) are client components (`"use client"`).
- **Theme colours** live as CSS variables in `app/globals.css`. Change them there to restyle the whole app.

## Ideas to build next

Good next steps for learning, roughly from easiest to hardest:

1. **Watchlist**: a bookmark button on cards, saved in `localStorage`, with a `/watchlist` page
2. **Person pages**: make cast members clickable (`/person/[id]`, using TMDB `person/{id}?append_to_response=combined_credits`)
3. **"Where to watch"**: streaming providers per country (TMDB `watch/providers`)
4. **TV seasons**: list seasons and episodes on TV detail pages
5. **Discover filters**: year range and minimum rating with TMDB's `discover/movie`
6. **Accounts**: sign-in (e.g. Auth.js) and a database to sync the watchlist across devices
7. **End-to-end tests** with Playwright

## Credits

This product uses the TMDB API but is not endorsed or certified by TMDB.

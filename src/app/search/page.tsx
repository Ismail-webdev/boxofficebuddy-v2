import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchView } from "@/components/SearchView";
import { getTrending } from "@/lib/tmdb";

export const metadata: Metadata = { title: "Search" };

export default async function SearchPage() {
  // "Popular searches" are simply today's top trending titles.
  const trending = await getTrending("day");
  const popular = [...new Set(trending.results.map((r) => r.title))].slice(0, 6);

  return (
    <div className="mx-auto min-h-[60vh] max-w-7xl px-4 pt-10 sm:px-6 lg:px-10">
      {/* SearchView reads ?q from the URL, so it renders inside Suspense. */}
      <Suspense>
        <SearchView popular={popular} />
      </Suspense>
    </div>
  );
}

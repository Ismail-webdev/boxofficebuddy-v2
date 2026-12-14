import type { Metadata } from "next";
import { Suspense } from "react";
import { GridSkeleton } from "@/components/MediaCard";
import { TrendingExplorer } from "@/components/TrendingExplorer";
import { getTrending } from "@/lib/tmdb";

export const metadata: Metadata = { title: "Trending" };

export default async function TrendingPage() {
  const [day, week] = await Promise.all([getTrending("day"), getTrending("week")]);
  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-10">
      {/* The explorer reads ?window, ?genres and ?sort from the URL, so it renders inside Suspense. */}
      <Suspense fallback={<GridSkeleton />}>
        <TrendingExplorer day={day} week={week} />
      </Suspense>
    </div>
  );
}

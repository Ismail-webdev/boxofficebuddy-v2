import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { InfiniteGrid } from "@/components/InfiniteGrid";
import { GridSkeleton } from "@/components/MediaCard";
import { getCategory } from "@/lib/tmdb";
import type { Category } from "@/lib/types";

// The "See all" pages for the home-page rows. URL slug → TMDB list.
const LISTS: Record<string, { category: Category; title: string; subtitle: string }> = {
  popular: { category: "popular", title: "Popular now", subtitle: "The movies people are watching most" },
  "top-rated": { category: "top_rated", title: "Top rated", subtitle: "The highest-rated movies of all time" },
  upcoming: { category: "upcoming", title: "Upcoming", subtitle: "Coming soon to cinemas" },
  "now-playing": { category: "now_playing", title: "Now playing", subtitle: "In cinemas right now" },
};

export function generateStaticParams() {
  return Object.keys(LISTS).map((category) => ({ category }));
}

export async function generateMetadata({ params }: PageProps<"/browse/[category]">): Promise<Metadata> {
  const { category } = await params;
  return { title: LISTS[category]?.title ?? "Browse" };
}

export default function BrowsePage({ params }: PageProps<"/browse/[category]">) {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-10">
      <Suspense fallback={<GridSkeleton />}>
        <BrowseList params={params} />
      </Suspense>
    </div>
  );
}

async function BrowseList({ params }: Pick<PageProps<"/browse/[category]">, "params">) {
  const { category } = await params;
  const list = LISTS[category];
  if (!list) notFound();
  const initial = await getCategory(list.category);

  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{list.title}</h1>
      <p className="mb-6 mt-1 text-sm text-muted">{list.subtitle}</p>
      <InfiniteGrid query={{ kind: "category", category: list.category }} initial={initial} endMessage="You've reached the end of the list" />
    </>
  );
}

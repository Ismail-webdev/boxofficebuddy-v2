import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { compactNumber, languageName, longDate, money, runtime, tmdbImage, year } from "@/lib/format";
import { getDetails } from "@/lib/tmdb";
import type { MediaDetails, MediaType } from "@/lib/types";
import { BackButton } from "./BackButton";
import { MediaCard } from "./MediaCard";
import { PosterArt } from "./PosterArt";
import { RatingBadge } from "./RatingBadge";
import { ScrollRow } from "./ScrollRow";
import { TrailerButton, TrailerPlayer } from "./Trailer";
import { UserIcon } from "./icons";

type Params = Promise<{ id: string }>;

function parseId(id: string): number | null {
  return /^\d{1,9}$/.test(id) ? Number(id) : null;
}

export async function detailMetadata(type: MediaType, params: Params): Promise<Metadata> {
  const id = parseId((await params).id);
  const details = id ? await getDetails(type, id) : null;
  if (!details) return { title: "Not found" };
  const image = tmdbImage(details.backdropPath, "w780");
  return {
    title: `${details.title}${year(details.releaseDate) ? ` (${year(details.releaseDate)})` : ""}`,
    description: details.overview.slice(0, 160),
    openGraph: image ? { images: [image] } : undefined,
  };
}

/** Shared page body for /movie/[id] and /tv/[id]. */
export function DetailPage({ type, params }: { type: MediaType; params: Params }) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <Detail type={type} params={params} />
    </Suspense>
  );
}

async function Detail({ type, params }: { type: MediaType; params: Params }) {
  const id = parseId((await params).id);
  const d = id ? await getDetails(type, id) : null;
  if (!d) notFound();

  const facts = keyFacts(d);
  const meta = [year(d.releaseDate), runtime(d.runtime), d.type === "tv" && d.seasons ? `${d.seasons} season${d.seasons > 1 ? "s" : ""}` : null].filter(Boolean);

  return (
    <article>
      {/* Header with faded backdrop */}
      <div className="relative -mt-16 overflow-hidden pt-16">
        <div className="absolute inset-y-0 right-0 w-full lg:w-3/4">
          <PosterArt path={d.backdropPath} size="w1280" alt="" seed={d.id + 3} sizes="75vw" priority />
          <div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/75 to-bg/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/10 to-bg/60" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-6 sm:px-6 lg:px-10">
          <BackButton />
          <div className="mt-6 flex flex-col gap-8 sm:flex-row sm:items-end">
            <div className="relative aspect-[2/3] w-44 shrink-0 overflow-hidden rounded-2xl shadow-2xl shadow-black/50 ring-1 ring-line sm:w-56">
              <PosterArt path={d.posterPath} size="w500" alt={`${d.title} poster`} seed={d.id} sizes="224px" priority />
            </div>
            <div className="max-w-2xl">
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{d.title}</h1>
              {d.tagline && <p className="mt-2 text-lg italic text-muted">{d.tagline}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">
                {meta.map((m, i) => (
                  <span key={m} className="flex items-center gap-2">
                    {i > 0 && <span aria-hidden="true">·</span>}
                    {m}
                  </span>
                ))}
                {d.certification && (
                  <span className="rounded border border-muted/60 px-1.5 text-xs font-semibold text-fg">{d.certification}</span>
                )}
                {d.type === "tv" && <span className="rounded bg-surface-2 px-1.5 text-xs font-semibold text-fg">TV series</span>}
              </div>
              {d.genres.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {d.genres.map((g) => (
                    <li key={g.id} className="rounded-md border border-line bg-surface/80 px-3 py-1 text-xs font-medium">
                      {g.name}
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-6 flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-3">
                  <RatingBadge rating={d.rating} voteCount={d.voteCount} size="lg" />
                  <div className="text-sm leading-tight">
                    <p className="font-semibold">User score</p>
                    <p className="text-xs text-muted">{d.voteCount ? `${compactNumber(d.voteCount)} votes` : "Not rated yet"}</p>
                  </div>
                </div>
                {d.trailer && <TrailerButton video={d.trailer} title={d.title} />}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-10">
        <div className={facts.length ? "min-w-0 lg:col-span-8" : "min-w-0 lg:col-span-12"}>
          <section>
            <h2 className="text-2xl font-bold tracking-tight">Overview</h2>
            <p className="mt-3 max-w-3xl leading-relaxed text-fg/85">{d.overview || "No overview available yet."}</p>
          </section>

          {d.cast.length > 0 && (
            <ScrollRow title="Top-billed cast" contained={false} itemClassName="w-28 sm:w-32">
              {d.cast.map((c) => (
                <div key={c.id} className="text-center">
                  <div className="relative mx-auto size-24 overflow-hidden rounded-full bg-surface-2 ring-1 ring-line sm:size-28">
                    {c.profilePath ? (
                      <PosterArt path={c.profilePath} size="w185" alt={c.name} seed={c.id} sizes="112px" />
                    ) : (
                      <UserIcon size={32} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-muted" />
                    )}
                  </div>
                  <p className="mt-2 text-sm font-semibold leading-tight">{c.name}</p>
                  {c.character && <p className="mt-0.5 text-xs text-muted">{c.character}</p>}
                </div>
              ))}
            </ScrollRow>
          )}

          {d.trailer && (
            <section className="mt-12">
              <h2 className="mb-4 text-2xl font-bold tracking-tight">Trailer</h2>
              <TrailerPlayer video={d.trailer} seed={d.id} />
            </section>
          )}
        </div>

        {facts.length > 0 && (
          <aside className="lg:col-span-4">
            <div className="rounded-2xl border border-line bg-surface p-5 lg:sticky lg:top-24">
              <h2 className="text-lg font-bold">Key facts</h2>
              <dl className="mt-3 divide-y divide-line text-sm">
                {facts.map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4 py-3">
                    <dt className="text-muted">{label}</dt>
                    <dd className="text-right font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        )}
      </div>

      {d.similar.length > 0 && (
        <ScrollRow title="More like this">
          {d.similar.map((item) => (
            <MediaCard key={`${item.type}-${item.id}`} item={item} compact />
          ))}
        </ScrollRow>
      )}
    </article>
  );
}

/** Rows with no data are dropped; an empty list hides the panel. */
function keyFacts(d: MediaDetails): [string, string][] {
  const rows: [string, string | null][] =
    d.type === "movie"
      ? [
          [d.directors.length > 1 ? "Directors" : "Director", d.directors.join(", ") || null],
          ["Release date", longDate(d.releaseDate)],
          ["Original language", languageName(d.originalLanguage)],
          ["Budget", money(d.budget)],
          ["Revenue", money(d.revenue)],
        ]
      : [
          ["Created by", d.directors.join(", ") || null],
          ["First aired", longDate(d.releaseDate)],
          ["Original language", languageName(d.originalLanguage)],
          ["Seasons", d.seasons ? String(d.seasons) : null],
          ["Episodes", d.episodes ? String(d.episodes) : null],
          ["Status", d.status],
        ];
  return rows.filter((r): r is [string, string] => !!r[1]);
}

function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-10" aria-busy="true" aria-label="Loading">
      <div className="flex flex-col gap-8 sm:flex-row sm:items-end">
        <div className="skeleton aspect-[2/3] w-44 rounded-2xl sm:w-56" />
        <div className="flex-1 space-y-4">
          <div className="skeleton h-10 w-2/3 rounded" />
          <div className="skeleton h-4 w-1/3 rounded" />
          <div className="skeleton h-12 w-48 rounded-full" />
        </div>
      </div>
      <div className="skeleton mt-14 h-4 w-full max-w-2xl rounded" />
      <div className="skeleton mt-3 h-4 w-5/6 max-w-2xl rounded" />
    </div>
  );
}

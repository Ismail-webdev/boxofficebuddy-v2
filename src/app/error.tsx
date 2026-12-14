"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-3 px-4 text-center">
      <h1 className="text-2xl font-extrabold">Something went wrong</h1>
      <p className="text-sm text-muted">We couldn&apos;t load movie data from TMDB. It&apos;s usually temporary.</p>
      <button type="button" onClick={reset} className="mt-3 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-fg">
        Try again
      </button>
    </div>
  );
}

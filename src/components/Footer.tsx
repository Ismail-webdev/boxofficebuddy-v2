import Link from "next/link";

export function Footer({ sampleData }: { sampleData: boolean }) {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 sm:flex-row">
          <div>
            <p className="font-extrabold">
              BoxOffice<span className="text-accent">Buddy</span>
            </p>
            <p className="mt-2 max-w-sm text-sm text-muted">
              Find what to watch, fast. A portfolio project built with Next.js and Tailwind CSS.
            </p>
          </div>
          <ul className="flex gap-6 text-sm text-muted">
            <li><Link className="hover:text-fg" href="/">Home</Link></li>
            <li><Link className="hover:text-fg" href="/trending">Trending</Link></li>
            <li><Link className="hover:text-fg" href="/search">Search</Link></li>
            <li>
              <a className="hover:text-fg" href="https://github.com/Ismail-webdev/BoxOfficeBuddy" target="_blank" rel="noreferrer">
                GitHub
              </a>
            </li>
          </ul>
        </div>
        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer" aria-label="The Movie Database">
              <span className="rounded border border-line px-2 py-1 font-bold tracking-wide text-fg">TMDB</span>
            </a>
            <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
          </div>
          {sampleData && <p>Showing sample data — add a TMDB key to load real titles.</p>}
        </div>
      </div>
    </footer>
  );
}

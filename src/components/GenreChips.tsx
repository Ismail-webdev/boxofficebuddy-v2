import Link from "next/link";
import { GENRE_CHIPS } from "@/lib/genres";

/** Genre shortcuts on the home page; each opens Trending filtered to that genre. */
export function GenreChips() {
  return (
    <nav aria-label="Browse by genre" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
      <ul className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {GENRE_CHIPS.map((g) => (
          <li key={g.slug} className="shrink-0">
            <Link
              href={`/trending?genres=${g.slug}`}
              className="block rounded-full border border-line bg-surface px-4 py-1.5 text-sm font-medium transition hover:border-accent hover:text-accent"
            >
              {g.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

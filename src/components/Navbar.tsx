"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { Logo } from "./Logo";
import { NavSearch } from "./NavSearch";
import { ThemeToggle } from "./ThemeToggle";
import { SearchIcon } from "./icons";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/trending", label: "Trending" },
  { href: "/search", label: "Search" },
];

/**
 * The header highlights the current page, which needs the URL. On dynamic routes the URL
 * isn't known while prerendering, so a neutral header is shown until it is.
 */
export function Navbar() {
  return (
    <Suspense fallback={<NavbarView pathname={null} />}>
      <NavbarWithPath />
    </Suspense>
  );
}

function NavbarWithPath() {
  return <NavbarView pathname={usePathname()} />;
}

function NavbarView({ pathname }: { pathname: string | null }) {
  const onSearchPage = pathname?.startsWith("/search") ?? false;

  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-bg/80 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:gap-4 sm:px-6 lg:px-10" aria-label="Main">
        <Logo />
        <ul className="ml-2 flex items-center gap-1 sm:ml-6 sm:gap-2">
          {LINKS.map((link) => {
            const active = link.href === "/" ? pathname === "/" : !!pathname?.startsWith(link.href);
            return (
              <li key={link.href} className={link.href === "/search" ? "hidden sm:block" : ""}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative block px-2 py-5 text-sm transition sm:px-3 ${
                    active ? "font-semibold text-fg" : "text-muted hover:text-fg"
                  }`}
                >
                  {link.label}
                  {active && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-accent sm:inset-x-3" />}
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          {!onSearchPage && (
            <>
              <div className="hidden md:block">
                <NavSearch />
              </div>
              <Link
                href="/search"
                className="grid size-9 place-items-center rounded-full border border-line bg-surface md:hidden"
                aria-label="Search"
              >
                <SearchIcon />
              </Link>
            </>
          )}
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}

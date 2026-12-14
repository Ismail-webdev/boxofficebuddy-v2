"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SearchIcon } from "./icons";

/** Compact search box in the header. Press "/" anywhere to focus it. */
export function NavSearch() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      const typing = target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
      if (e.key === "/" && !typing) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const q = value.trim();
        router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
        inputRef.current?.blur();
      }}
      className="flex h-9 w-56 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-sm text-muted focus-within:border-muted lg:w-64"
    >
      <SearchIcon size={14} />
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search movies & TV"
        aria-label="Search movies and TV shows"
        className="min-w-0 flex-1 bg-transparent text-fg placeholder:text-muted focus:outline-none"
      />
      <kbd className="rounded border border-line px-1.5 text-[11px] leading-4">/</kbd>
    </form>
  );
}

"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "./icons";

interface Props {
  title: string;
  /** Extra controls next to the title (e.g. the Today / This week toggle). */
  titleExtra?: React.ReactNode;
  seeAllHref?: string;
  /** Tailwind width classes for each item. */
  itemClassName?: string;
  children: React.ReactNode[];
  headingLevel?: "h2" | "h3";
  /** false = fill the parent instead of the page-width container (used inside the detail page grid). */
  contained?: boolean;
}

const CONTAINER = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-10";

/** A titled, horizontally scrolling row with arrow buttons (swipe works too). */
export function ScrollRow({
  title,
  titleExtra,
  seeAllHref,
  itemClassName = "w-36 sm:w-40 lg:w-[11.5rem]",
  children,
  headingLevel: Heading = "h2",
  contained = true,
}: Props) {
  const scroller = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    update();
    const el = scroller.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update, children]);

  const page = (dir: 1 | -1) => {
    const el = scroller.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  return (
    <section className="mt-12" aria-label={title}>
      <div className={`flex items-center gap-4 ${contained ? CONTAINER : ""}`}>
        <Heading className="text-xl font-bold tracking-tight sm:text-2xl">{title}</Heading>
        {titleExtra}
        <div className="ml-auto flex items-center gap-3">
          {seeAllHref && (
            <Link href={seeAllHref} className="text-sm font-semibold text-accent hover:underline">
              See all
            </Link>
          )}
          <div className="hidden gap-2 sm:flex">
            <ArrowButton onClick={() => page(-1)} disabled={!canPrev} label={`Scroll ${title} left`}>
              <ChevronLeft />
            </ArrowButton>
            <ArrowButton onClick={() => page(1)} disabled={!canNext} label={`Scroll ${title} right`}>
              <ChevronRight />
            </ArrowButton>
          </div>
        </div>
      </div>
      <ul
        ref={scroller}
        onScroll={update}
        className={`no-scrollbar mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 sm:gap-4 ${
          contained ? "row-bleed" : ""
        }`}
      >
        {children.map((child, i) => (
          <li key={i} className={`shrink-0 snap-start ${itemClassName}`}>
            {child}
          </li>
        ))}
      </ul>
    </section>
  );
}

function ArrowButton({ onClick, disabled, label, children }: { onClick: () => void; disabled: boolean; label: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="grid size-9 place-items-center rounded-full border border-line bg-surface transition hover:border-muted disabled:cursor-default disabled:opacity-40"
    >
      {children}
    </button>
  );
}

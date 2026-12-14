"use client";

import { useState } from "react";
import type { MediaItem, TimeWindow } from "@/lib/types";
import { MediaCard } from "./MediaCard";
import { ScrollRow } from "./ScrollRow";
import { Segmented } from "./Segmented";

/** Home-page Trending row. Both lists are loaded on the server, so switching is instant. */
export function TrendingRow({ day, week }: { day: MediaItem[]; week: MediaItem[] }) {
  const [period, setPeriod] = useState<TimeWindow>("day");
  const items = period === "day" ? day : week;

  return (
    <ScrollRow
      title="Trending"
      seeAllHref={`/trending?window=${period}`}
      titleExtra={
        <Segmented
          label="Trending period"
          value={period}
          onChange={setPeriod}
          options={[
            { value: "day", label: "Today" },
            { value: "week", label: "This week" },
          ]}
        />
      }
    >
      {items.map((item, i) => (
        <MediaCard key={`${item.type}-${item.id}`} item={item} priority={i < 4} />
      ))}
    </ScrollRow>
  );
}

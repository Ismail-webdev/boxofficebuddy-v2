import Image from "next/image";
import { tmdbImage } from "@/lib/format";

// Background + "sun" colour pairs from the design's placeholder art.
const PALETTES = [
  ["#1f3a5f", "#f4a06b"],
  ["#3b1f4a", "#ea6fa8"],
  ["#123d36", "#7fd8c3"],
  ["#4a2e17", "#f5b83d"],
  ["#2b2f45", "#9aa6ff"],
  ["#3d1717", "#f0695a"],
  ["#1f3a24", "#b7e38a"],
  ["#3a2c1a", "#e8c79a"],
];

/** Generated art for titles with no image (and for the sample data). */
export function PlaceholderArt({ seed, label }: { seed: number; label?: string }) {
  const [bg, sun] = PALETTES[seed % PALETTES.length];
  const x = 30 + ((seed * 37) % 45);
  const y = 28 + ((seed * 53) % 35);
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: bg }} role="img" aria-label={label ?? ""}>
      <div
        className="absolute aspect-square w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ left: `${x}%`, top: `${y}%`, background: sun }}
      />
      <div className="absolute inset-x-0 bottom-0 h-[38%]" style={{ background: `linear-gradient(transparent, ${bg}cc 30%, ${bg})` }} />
    </div>
  );
}

interface Props {
  path: string | null;
  /** TMDB image width, e.g. "w342". */
  size: string;
  alt: string;
  seed: number;
  sizes: string;
  priority?: boolean;
  className?: string;
}

/** A TMDB image that fills its (relative) parent, with generated art as the fallback. */
export function PosterArt({ path, size, alt, seed, sizes, priority, className = "object-cover" }: Props) {
  const src = tmdbImage(path, size);
  if (!src) return <PlaceholderArt seed={seed} label={alt} />;
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={className} />;
}

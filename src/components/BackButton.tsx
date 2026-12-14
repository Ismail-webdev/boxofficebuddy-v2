"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "./icons";

/** Goes back in history, or home when the page was opened directly. */
export function BackButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
      className="inline-flex items-center gap-1 text-sm text-muted transition hover:text-fg"
    >
      <ChevronLeft size={14} /> Back
    </button>
  );
}

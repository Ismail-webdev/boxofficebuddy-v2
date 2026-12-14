import Link from "next/link";

export function LogoMark({ className = "" }: { className?: string }) {
  // A ticket with a play triangle cut out of it.
  return (
    <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
      <path
        fill="var(--accent)"
        d="M3 1h22a2 2 0 0 1 2 2v4a3 3 0 0 0 0 6v4a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2v-4a3 3 0 0 0 0-6V3a2 2 0 0 1 2-2Z"
      />
      <path fill="var(--bg)" d="M11.5 6.2v7.6a.6.6 0 0 0 .9.5l6.2-3.8a.6.6 0 0 0 0-1L12.4 5.7a.6.6 0 0 0-.9.5Z" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight" aria-label="BoxOfficeBuddy home">
      <LogoMark className="h-5 w-7" />
      <span className="hidden min-[420px]:inline">
        BoxOffice<span className="text-accent">Buddy</span>
      </span>
    </Link>
  );
}

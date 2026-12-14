import Link from "next/link";
import { TicketIcon } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-3 px-4 text-center">
      <TicketIcon size={40} className="text-accent" />
      <h1 className="text-2xl font-extrabold">This page isn&apos;t showing</h1>
      <p className="text-sm text-muted">The title may have been removed, or the link is wrong.</p>
      <Link href="/" className="mt-3 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-fg">
        Back to home
      </Link>
    </div>
  );
}

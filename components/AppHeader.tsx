"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import SignOutButton from "@/components/SignOutButton";

export default function AppHeader() {
  const path = usePathname();
  const link = (href: string) =>
    `rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
      path.startsWith(href)
        ? "bg-ink text-white"
        : "text-ink-soft hover:bg-line/70 hover:text-ink"
    }`;

  return (
    <header className="sticky top-0 z-20 -mx-4 mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-paper/85 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
      <Link href="/studio" className="flex items-center gap-2.5">
        <span className="flex h-7 items-end gap-0.5" aria-hidden="true">
          <span className="h-3 w-1 rounded-full bg-accent" />
          <span className="h-7 w-1 rounded-full bg-pink" />
          <span className="h-4 w-1 rounded-full bg-accent" />
          <span className="h-6 w-1 rounded-full bg-amber" />
        </span>
        <span className="text-lg font-semibold tracking-tight">Songwriting Studio</span>
      </Link>
      <nav className="flex items-center gap-1">
        <Link href="/studio" className={link("/studio")}>Studio</Link>
        <Link href="/history" className={link("/history")}>History</Link>
        <SignOutButton />
      </nav>
    </header>
  );
}
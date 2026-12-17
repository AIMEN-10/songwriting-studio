"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import SignOutButton from "@/components/SignOutButton";

export default function AppHeader() {
  const path = usePathname();
  const link = (href: string) =>
    `rounded-md px-3 py-1.5 text-sm font-medium ${
      path.startsWith(href) ? "bg-ink text-white" : "text-ink-soft hover:bg-line/60 hover:text-ink"
    }`;

  return (
    <header className="mb-10 flex flex-wrap items-center justify-between gap-3 border-b border-line py-4">
      <Link href="/studio" className="font-display text-xl font-semibold tracking-tight">
        Songwriting Studio
      </Link>
      <nav className="flex items-center gap-1">
        <Link href="/studio" className={link("/studio")}>Studio</Link>
        <Link href="/history" className={link("/history")}>History</Link>
        <SignOutButton />
      </nav>
    </header>
  );
}
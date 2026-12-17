import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import AppHeader from "@/components/AppHeader";
import CopyButton from "@/components/CopyButton";

export default async function HistoryPage() {
  const supabase = await createClient();
  const { data: items, error } = await supabase
    .from("generations")
    .select("id, type, input, output, cost, created_at")
    .eq("status", "done")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) console.error("History query failed:", error.message, error.code);

  return (
    <main className="mx-auto max-w-3xl px-4 pb-16 sm:px-6">
      <AppHeader />
      <h1 className="mb-6 font-display text-3xl font-semibold tracking-tight">History</h1>

      {error && (
        <p role="alert" className="mb-4 rounded-lg border border-danger/30 bg-danger/5 p-3 text-sm text-danger">
          Could not load your history. Refresh the page to try again.
        </p>
      )}

      {!items?.length && !error && (
        <div className="rounded-2xl border border-dashed border-line px-6 py-10">
          <p className="font-display text-xl">Nothing here yet.</p>
          <p className="mt-2 text-sm text-ink-soft">
            Everything you generate is saved here.{" "}
            <Link href="/studio" className="font-medium text-accent-deep underline">
              Go to the studio
            </Link>
          </p>
        </div>
      )}

      <div className="space-y-3">
        {items?.map((g) => {
          const isLyrics = g.type === "lyrics";
          const title = isLyrics ? g.input?.topic : g.input?.idea;
          return (
            <details key={g.id} className="group rounded-xl border border-line bg-sheet">
              <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3.5">
                <span
                  className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold ${
                    isLyrics ? "bg-accent/10 text-accent-deep" : "bg-amber/25 text-ink"
                  }`}
                >
                  {isLyrics ? "Lyrics" : "Prompt"}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{title}</span>
                  <span className="block text-xs text-ink-soft">
                    {new Date(g.created_at).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                    , {g.cost} credits
                  </span>
                </span>
                <svg
                  className="h-4 w-4 shrink-0 text-ink-soft transition-transform group-open:rotate-180"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M5 8l5 5 5-5" />
                </svg>
              </summary>
              <div className="border-t border-line px-4 py-4">
                <div className="mb-3 flex justify-end">
                  <CopyButton text={g.output ?? ""} />
                </div>
                {isLyrics ? (
                  <pre className="ruled whitespace-pre-wrap font-display text-[17px]">{g.output}</pre>
                ) : (
                  <p className="text-[15px] leading-7">{g.output}</p>
                )}
              </div>
            </details>
          );
        })}
      </div>
    </main>
  );
}
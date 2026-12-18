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
    <main className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      <AppHeader />

      <section className="mb-8 rounded-3xl bg-ink px-6 py-8 text-white sm:px-10">
        <h1 className="text-4xl font-semibold tracking-tight">Your history</h1>
        <p className="mt-2 text-white/65">
          {items?.length
            ? `${items.length} saved ${items.length === 1 ? "generation" : "generations"}, newest first.`
            : "Everything you generate is saved here."}
        </p>
      </section>

      <div className="mx-auto max-w-3xl">
        {error && (
          <p role="alert" className="mb-4 rounded-lg border border-danger/30 bg-danger/5 p-3 text-sm text-danger">
            Could not load your history. Refresh the page to try again.
          </p>
        )}

        {!items?.length && !error && (
          <div className="rounded-2xl border border-dashed border-line bg-sheet px-6 py-12 text-center">
            <p className="text-xl font-semibold">Nothing here yet.</p>
            <p className="mt-2 text-sm text-ink-soft">
              Generate lyrics or a prompt and it will be saved automatically.
            </p>
            <Link
              href="/studio"
              className="mt-5 inline-block rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-deep"
            >
              Open the studio
            </Link>
          </div>
        )}

        <div className="space-y-3">
          {items?.map((g) => {
            const isLyrics = g.type === "lyrics";
            const title = isLyrics ? g.input?.topic : g.input?.idea;
            return (
              <details key={g.id} className="group rounded-2xl border border-line bg-sheet">
                <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-4">
                  <span
                    className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold ${
                      isLyrics ? "bg-accent text-white" : "bg-amber text-ink"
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
                    <pre className="ruled ml-2 whitespace-pre-wrap border-l-2 border-pink/40 pl-4 font-lyric text-[17px]">
                      {g.output}
                    </pre>
                  ) : (
                    <p className="text-[15px] leading-7">{g.output}</p>
                  )}
                </div>
              </details>
            );
          })}
        </div>
      </div>
    </main>
  );
}
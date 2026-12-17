"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";

const field =
  "w-full rounded-lg border border-line bg-sheet px-3.5 py-2.5 text-[15px] text-ink focus-visible:border-accent";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const supabase = createClient();

    const { error } =
      mode === "signup"
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });

    setLoading(false);
    if (error) return setError(error.message);

    router.push("/studio");
    router.refresh();
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="flex flex-col justify-between bg-ink p-8 text-white sm:p-12">
        <span className="font-display text-xl font-semibold">Songwriting Studio</span>
        <div className="my-12 max-w-md">
          <h1 className="font-display text-4xl font-semibold leading-tight sm:text-5xl">
            Start with an idea. Leave with a song.
          </h1>
          <p className="mt-5 text-base leading-7 text-white/70">
            Generate lyrics in any genre and mood, or build a detailed prompt for your favorite
            AI music generator. New accounts start with 10 credits.
          </p>
        </div>
        <div className="flex items-end gap-1" aria-hidden="true">
          {Array.from({ length: 10 }).map((_, i) => (
            <span
              key={i}
              className="w-1.5 rounded-full bg-amber"
              style={{ height: `${10 + i * 2}px` }}
            />
          ))}
        </div>
      </section>

      <section className="flex items-center justify-center p-6 sm:p-12">
        <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
          <h2 className="font-display text-3xl font-semibold">
            {mode === "login" ? "Log in" : "Create your account"}
          </h2>

          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium">Email</label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={field}
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium">Password</label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={field}
            />
            {mode === "signup" && (
              <p className="mt-1.5 text-xs text-ink-soft">Use at least 6 characters.</p>
            )}
          </div>

          {error && (
            <p role="alert" className="rounded-lg border border-danger/30 bg-danger/5 p-3 text-sm text-danger">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-accent px-5 py-3 font-semibold text-white hover:bg-accent-deep disabled:opacity-50"
          >
            {loading ? "Please wait..." : mode === "login" ? "Log in" : "Create account"}
          </button>

          <button
            type="button"
            onClick={() => setMode(mode === "login" ? "signup" : "login")}
            className="w-full text-sm text-ink-soft underline hover:text-ink"
          >
            {mode === "login" ? "New here? Create an account" : "Already registered? Log in"}
          </button>
        </form>
      </section>
    </main>
  ); 
}
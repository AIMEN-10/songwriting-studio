"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";
import Waveform from "@/components/Waveform";

const field =
  "w-full rounded-xl border border-line bg-sheet px-3.5 py-3 text-[15px] text-ink focus-visible:border-accent";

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
    <main className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <section className="relative flex flex-col justify-between overflow-hidden bg-ink p-8 text-white sm:p-12">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 items-end gap-0.5" aria-hidden="true">
            <span className="h-3 w-1 rounded-full bg-accent" />
            <span className="h-7 w-1 rounded-full bg-pink" />
            <span className="h-4 w-1 rounded-full bg-accent" />
            <span className="h-6 w-1 rounded-full bg-amber" />
          </span>
          <span className="text-lg font-semibold tracking-tight">Songwriting Studio</span>
        </div>

        <div className="my-12 max-w-lg">
          <h1 className="text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
            Start with an idea. Leave with a song.
          </h1>
          <p className="mt-6 max-w-md text-lg leading-8 text-white/65">
            Write lyrics in any genre, mood and language, or build a detailed prompt for your
            favorite AI music generator.
          </p>
          <p className="mt-6 inline-block rounded-full bg-amber px-4 py-1.5 text-sm font-bold text-ink">
            10 free credits when you sign up
          </p>
        </div>

        <div className="h-24">
          <Waveform active />
        </div>
      </section>

      <section className="flex items-center justify-center p-6 sm:p-12">
        <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-5">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h2>
            <p className="mt-1.5 text-sm text-ink-soft">
              {mode === "login"
                ? "Log in to keep writing."
                : "It takes a few seconds. No email confirmation needed."}
            </p>
          </div>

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
            className="w-full rounded-xl bg-accent px-5 py-3.5 font-semibold text-white shadow-[0_8px_20px_-8px_rgba(91,61,245,0.7)] hover:bg-accent-deep disabled:opacity-50"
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
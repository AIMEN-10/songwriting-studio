"use client";
import { useState } from "react";
import CopyButton from "@/components/CopyButton";
import CreditMeter from "@/components/CreditMeter";

const GENRES = ["Pop", "Rap", "Rock", "R&B", "Country", "Electronic", "Jazz", "Lo-fi"];
const MOODS = ["Happy", "Sad", "Romantic", "Energetic", "Calm", "Dark", "Nostalgic"];
const LANGUAGES = ["English", "Urdu", "Hindi", "Spanish", "French", "Arabic"];
const INSTRUMENTS = ["Piano", "Acoustic guitar", "Electric guitar", "Bass", "Drums", "Synth", "Strings", "Brass", "808s"];
const VOCALS = ["Male vocals", "Female vocals", "Duet", "Choir", "Rap flow", "Instrumental (no vocals)"];
const TEMPOS = ["Slow (60-80 BPM)", "Medium (90-110 BPM)", "Upbeat (120-140 BPM)", "High energy (150+ BPM)"];

const field =
  "w-full rounded-lg border border-line bg-sheet px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink-soft/60 focus-visible:border-accent";
const label = "mb-1.5 block text-sm font-medium text-ink";

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className={field}>
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );
}

type Kind = "lyrics" | "prompt";

export default function StudioClient({ initialCredits }: { initialCredits: number }) {
  const [credits, setCredits] = useState(initialCredits);
  const [tab, setTab] = useState<Kind>("lyrics");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [resultKind, setResultKind] = useState<Kind>("lyrics");

  // Lyrics form
  const [topic, setTopic] = useState("");
  const [genre, setGenre] = useState(GENRES[0]);
  const [mood, setMood] = useState(MOODS[0]);
  const [language, setLanguage] = useState(LANGUAGES[0]);

  // Music prompt form
  const [idea, setIdea] = useState("");
  const [pGenre, setPGenre] = useState(GENRES[0]);
  const [pMood, setPMood] = useState(MOODS[0]);
  const [instruments, setInstruments] = useState<string[]>([]);
  const [vocal, setVocal] = useState(VOCALS[0]);
  const [tempo, setTempo] = useState(TEMPOS[1]);

  const cost = tab === "lyrics" ? 5 : 2;
  const notEnough = credits < cost;

  async function submit(url: string, body: object, kind: Kind) {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setResult(data.text);
      setResultKind(kind);
      if (typeof data.credits === "number") setCredits(data.credits);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function toggleInstrument(i: string) {
    setInstruments((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));
  }

  function switchTab(t: Kind) {
    setTab(t);
    setResult(null);
    setError(null);
  }

  const tabClass = (active: boolean) =>
    `rounded-lg px-4 py-2.5 text-left transition-colors ${
      active ? "bg-sheet shadow-sm text-ink" : "text-ink-soft hover:text-ink"
    }`;

  const panelTitle = (resultKind === "lyrics" && result) || (!result && tab === "lyrics")
    ? "Lyric sheet"
    : "Music prompt";

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          What are we writing today?
        </h1>
        <CreditMeter credits={credits} />
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,430px)_minmax(0,1fr)]">
        {/* Left: controls */}
        <div>
          <div role="tablist" className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-line/60 p-1">
            <button
              role="tab"
              aria-selected={tab === "lyrics"}
              onClick={() => switchTab("lyrics")}
              className={tabClass(tab === "lyrics")}
            >
              <span className="block text-sm font-semibold">Lyrics</span>
              <span className="block text-xs text-ink-soft">5 credits</span>
            </button>
            <button
              role="tab"
              aria-selected={tab === "prompt"}
              onClick={() => switchTab("prompt")}
              className={tabClass(tab === "prompt")}
            >
              <span className="block text-sm font-semibold">Music prompt</span>
              <span className="block text-xs text-ink-soft">2 credits</span>
            </button>
          </div>

          {tab === "lyrics" ? (
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                submit("/api/lyrics", { topic, genre, mood, language }, "lyrics");
              }}
            >
              <div>
                <label className={label} htmlFor="topic">Song topic or idea</label>
                <textarea
                  id="topic"
                  required
                  rows={3}
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Missing home during a rainy night in a new city"
                  className={field}
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                <div><label className={label}>Genre</label><Select value={genre} onChange={setGenre} options={GENRES} /></div>
                <div><label className={label}>Mood</label><Select value={mood} onChange={setMood} options={MOODS} /></div>
                <div><label className={label}>Language</label><Select value={language} onChange={setLanguage} options={LANGUAGES} /></div>
              </div>
              <button
                type="submit"
                disabled={loading || notEnough}
                className="w-full rounded-lg bg-accent px-5 py-3 font-semibold text-white hover:bg-accent-deep disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Writing..." : "Generate lyrics"}
              </button>
            </form>
          ) : (
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (instruments.length === 0) return setError("Pick at least one instrument.");
                submit(
                  "/api/music-prompt",
                  { idea, genre: pGenre, mood: pMood, instruments, vocal, tempo },
                  "prompt"
                );
              }}
            >
              <div>
                <label className={label} htmlFor="idea">Music idea</label>
                <textarea
                  id="idea"
                  required
                  rows={3}
                  value={idea}
                  onChange={(e) => setIdea(e.target.value)}
                  placeholder="A dreamy late-night drive soundtrack"
                  className={field}
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div><label className={label}>Genre</label><Select value={pGenre} onChange={setPGenre} options={GENRES} /></div>
                <div><label className={label}>Mood</label><Select value={pMood} onChange={setPMood} options={MOODS} /></div>
                <div><label className={label}>Vocal style</label><Select value={vocal} onChange={setVocal} options={VOCALS} /></div>
                <div><label className={label}>Tempo and energy</label><Select value={tempo} onChange={setTempo} options={TEMPOS} /></div>
              </div>
              <div>
                <span className={label}>Instruments</span>
                <div className="flex flex-wrap gap-2">
                  {INSTRUMENTS.map((i) => {
                    const on = instruments.includes(i);
                    return (
                      <button
                        type="button"
                        key={i}
                        aria-pressed={on}
                        onClick={() => toggleInstrument(i)}
                        className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                          on
                            ? "border-accent bg-accent text-white"
                            : "border-line bg-sheet text-ink hover:border-accent"
                        }`}
                      >
                        {i}
                      </button>
                    );
                  })}
                </div>
              </div>
              <button
                type="submit"
                disabled={loading || notEnough}
                className="w-full rounded-lg bg-accent px-5 py-3 font-semibold text-white hover:bg-accent-deep disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Building prompt..." : "Generate prompt"}
              </button>
            </form>
          )}

          {notEnough && !loading && (
            <p className="mt-3 text-sm text-ink-soft">
              You have {credits} credits. {tab === "lyrics" ? "Lyrics need 5." : "Prompts need 2."}
            </p>
          )}
          {error && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-danger/30 bg-danger/5 p-3 text-sm text-danger"
            >
              {error}
            </div>
          )}
        </div>

        {/* Right: the sheet */}
        <section
          aria-live="polite"
          className="min-h-[360px] overflow-hidden rounded-2xl border border-line bg-sheet"
        >
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <h2 className="font-display text-lg font-semibold">{panelTitle}</h2>
            {result && !loading && <CopyButton text={result} />}
          </div>

          {loading ? (
            <div className="space-y-4 px-6 py-6" aria-label="Generating">
              {[90, 70, 82, 55, 78, 40, 85, 62].map((w, i) => (
                <div
                  key={i}
                  className="h-3 rounded-full bg-line motion-safe:animate-pulse"
                  style={{ width: `${w}%` }}
                />
              ))}
            </div>
          ) : result ? (
            resultKind === "lyrics" ? (
              <pre className="ruled whitespace-pre-wrap px-6 pb-6 pt-3 font-display text-[17px]">
                {result}
              </pre>
            ) : (
              <p className="px-6 py-5 text-[15px] leading-7">{result}</p>
            )
          ) : (
            <div className="px-6 py-10">
              <p className="font-display text-xl">
                {tab === "lyrics" ? "Your lyrics will appear here." : "Your prompt will appear here."}
              </p>
              <p className="mt-2 max-w-sm text-sm text-ink-soft">
                {tab === "lyrics"
                  ? "Describe your song, pick a genre, mood and language, then generate."
                  : "Describe the sound and choose at least one instrument, then generate."}
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
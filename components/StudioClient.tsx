"use client";
import { useState } from "react";
import CopyButton from "@/components/CopyButton";
import CreditMeter from "@/components/CreditMeter";
import Waveform from "@/components/Waveform";

const GENRES = ["Pop", "Rap", "Rock", "R&B", "Country", "Electronic", "Jazz", "Lo-fi"];
const MOODS = ["Happy", "Sad", "Romantic", "Energetic", "Calm", "Dark", "Nostalgic"];
const LANGUAGES = ["English", "Urdu", "Hindi", "Spanish", "French", "Arabic"];
const INSTRUMENTS = ["Piano", "Acoustic guitar", "Electric guitar", "Bass", "Drums", "Synth", "Strings", "Brass", "808s"];
const VOCALS = ["Male vocals", "Female vocals", "Duet", "Choir", "Rap flow", "Instrumental (no vocals)"];
const TEMPOS = ["Slow (60-80 BPM)", "Medium (90-110 BPM)", "Upbeat (120-140 BPM)", "High energy (150+ BPM)"];

const LYRIC_IDEAS = ["A road trip with old friends", "Moving to a new city alone", "A late-night love letter"];
const PROMPT_IDEAS = ["A dreamy late-night drive", "Rainy day study beats", "Summer festival anthem"];

const field =
  "w-full rounded-xl border border-line bg-sheet px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink-soft/60 focus-visible:border-accent";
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

function Ideas({ items, onPick }: { items: string[]; onPick: (v: string) => void }) {
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {items.map((t) => (
        <button
          type="button"
          key={t}
          onClick={() => onPick(t)}
          className="rounded-full border border-dashed border-line px-3 py-1 text-xs text-ink-soft hover:border-accent hover:text-accent-deep"
        >
          {t}
        </button>
      ))}
    </div>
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
  const shown: Kind = result ? resultKind : tab;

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
    `flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
      active ? "bg-ink text-white" : "text-ink-soft hover:text-ink"
    }`;

  const submitClass =
    "w-full rounded-xl bg-accent px-5 py-3.5 font-semibold text-white shadow-[0_8px_20px_-8px_rgba(91,61,245,0.7)] hover:bg-accent-deep disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none";

  return (
    <div>
      {/* Monitor panel */}
      <section className="relative mb-8 overflow-hidden rounded-3xl bg-ink px-6 pt-7 text-white sm:px-10 sm:pt-9">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-lg">
            <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              What are we writing today?
            </h1>
            <p className="mt-3 text-white/65">
              Choose lyrics or a music prompt, fill in the details, and generate.
            </p>
          </div>
          <CreditMeter credits={credits} tone="dark" />
        </div>
        <div className="-mx-6 mt-8 h-20 px-6 sm:-mx-10 sm:px-10">
          <Waveform active={loading} />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)]">
        {/* Controls */}
        <div className="rounded-2xl border border-line bg-sheet p-5 shadow-[0_12px_30px_-16px_rgba(91,61,245,0.3)] sm:p-6">
          <div role="tablist" className="mb-6 grid grid-cols-2 gap-1 rounded-2xl bg-paper p-1">
            <button
              role="tab"
              aria-selected={tab === "lyrics"}
              onClick={() => switchTab("lyrics")}
              className={tabClass(tab === "lyrics")}
            >
              Lyrics
              <span className="rounded-full bg-amber px-2 py-0.5 text-xs font-bold text-ink">5</span>
            </button>
            <button
              role="tab"
              aria-selected={tab === "prompt"}
              onClick={() => switchTab("prompt")}
              className={tabClass(tab === "prompt")}
            >
              Music prompt
              <span className="rounded-full bg-amber px-2 py-0.5 text-xs font-bold text-ink">2</span>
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
                <Ideas items={LYRIC_IDEAS} onPick={setTopic} />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                <div><label className={label}>Genre</label><Select value={genre} onChange={setGenre} options={GENRES} /></div>
                <div><label className={label}>Mood</label><Select value={mood} onChange={setMood} options={MOODS} /></div>
                <div><label className={label}>Language</label><Select value={language} onChange={setLanguage} options={LANGUAGES} /></div>
              </div>
              <button type="submit" disabled={loading || notEnough} className={submitClass}>
                {loading ? "Writing..." : "Generate lyrics"}
              </button>
              <p className="text-center text-xs text-ink-soft">Uses 5 credits</p>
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
                <Ideas items={PROMPT_IDEAS} onPick={setIdea} />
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
              <button type="submit" disabled={loading || notEnough} className={submitClass}>
                {loading ? "Building prompt..." : "Generate prompt"}
              </button>
              <p className="text-center text-xs text-ink-soft">Uses 2 credits</p>
            </form>
          )}

          {notEnough && !loading && (
            <p className="mt-3 rounded-lg bg-amber/20 p-3 text-sm text-ink">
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

        {/* Result sheet */}
        <section
          aria-live="polite"
          className="min-h-[380px] overflow-hidden rounded-2xl border border-line bg-sheet shadow-[0_12px_30px_-16px_rgba(91,61,245,0.3)]"
        >
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <h2 className="text-lg font-semibold">
              {shown === "lyrics" ? "Lyric sheet" : "Music prompt"}
            </h2>
            {result && !loading && <CopyButton text={result} />}
          </div>

          {loading ? (
            <div className="px-6 py-6" aria-label="Generating">
              <p className="mb-5 text-sm font-medium text-accent-deep">
                {tab === "lyrics" ? "Writing your lyrics..." : "Building your prompt..."}
              </p>
              <div className="space-y-4">
                {[90, 70, 82, 55, 78, 40, 85, 62].map((w, i) => (
                  <div
                    key={i}
                    className="h-3 rounded-full bg-line motion-safe:animate-pulse"
                    style={{ width: `${w}%` }}
                  />
                ))}
              </div>
            </div>
          ) : result ? (
            resultKind === "lyrics" ? (
              <div className="py-4">
                <pre className="ruled ml-6 whitespace-pre-wrap border-l-2 border-pink/40 py-3 pl-5 pr-6 font-lyric text-[17px]">
                  {result}
                </pre>
              </div>
            ) : (
              <p className="px-6 py-5 text-[15px] leading-7">{result}</p>
            )
          ) : (
            <div className="px-6 py-12">
              <div className="mb-5 h-10 w-28">
                <Waveform bars={14} tone="light" />
              </div>
              <p className="text-xl font-semibold">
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
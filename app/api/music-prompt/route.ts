import { NextResponse } from "next/server";
import { handleGeneration } from "@/lib/generate";

const clean = (v: unknown, max = 300) => String(v ?? "").trim().slice(0, max);

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const idea = clean(body.idea, 500);
  const genre = clean(body.genre, 50);
  const mood = clean(body.mood, 50);
  const vocal = clean(body.vocal, 50);
  const tempo = clean(body.tempo, 50);
  const instruments = Array.isArray(body.instruments)
    ? body.instruments.map((i: unknown) => clean(i, 40)).filter(Boolean).slice(0, 10)
    : [];

  if (!idea || !genre || !mood || !vocal || !tempo || instruments.length === 0) {
    return NextResponse.json({ error: "Please fill in all fields." }, { status: 400 });
  }

  return handleGeneration({
    type: "music_prompt",
    cost: 2,
    input: { idea, genre, mood, instruments, vocal, tempo },
    prompt:
      `Create one detailed text prompt for an AI music generator (like Suno or Udio).\n` +
      `Music idea: ${idea}\nGenre: ${genre}\nMood: ${mood}\n` +
      `Instruments: ${instruments.join(", ")}\nVocal style: ${vocal}\nTempo/energy: ${tempo}\n\n` +
      `Describe style, instrumentation, vocal delivery, tempo, structure, and production ` +
      `in a single paragraph of 60-120 words. Return only the prompt.`,
  });
}
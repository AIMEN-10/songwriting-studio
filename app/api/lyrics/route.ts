import { NextResponse } from "next/server";
import { handleGeneration } from "@/lib/generate";

const clean = (v: unknown, max = 300) => String(v ?? "").trim().slice(0, max);

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const topic = clean(body.topic, 500);
  const genre = clean(body.genre, 50);
  const mood = clean(body.mood, 50);
  const language = clean(body.language, 50);

  if (!topic || !genre || !mood || !language) {
    return NextResponse.json({ error: "Please fill in all fields." }, { status: 400 });
  }

  return handleGeneration({
    type: "lyrics",
    cost: 5,
    input: { topic, genre, mood, language },
    prompt:
      `You are a professional songwriter. Write original ${genre} song lyrics in ${language}.\n` +
      `Topic: ${topic}\nMood: ${mood}\n` +
      `Structure with labelled sections (Verse 1, Chorus, Verse 2, Chorus, Bridge, Outro). ` +
      `Return only the lyrics with a short title on the first line.`,
  });
}
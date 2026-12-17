import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateText } from "@/lib/ai";

type Options = {
  type: "lyrics" | "music_prompt";
  cost: number;
  input: Record<string, unknown>;
  prompt: string;
};

export async function handleGeneration({ type, cost, input, prompt }: Options) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in." }, { status: 401 });
  }

  // 1. Atomically reserve credits (fails if not enough)
  const { data: genId, error: reserveError } = await supabase.rpc(
    "reserve_credits",
    { p_cost: cost, p_type: type, p_input: input }
  );

  if (reserveError) {
    if (reserveError.message.includes("INSUFFICIENT_CREDITS")) {
      return NextResponse.json(
        { error: `Not enough credits. This costs ${cost}.` },
        { status: 402 }
      );
    }
    return NextResponse.json({ error: "Server error. Try again." }, { status: 500 });
  }

  // 2. Call the AI; refund if anything goes wrong
  try {
    const text = await generateText(prompt);

    const { error: completeError } = await supabase.rpc("complete_generation", {
      p_gen: genId,
      p_output: text,
    });
    if (completeError) throw new Error("Could not save result");

    const { data: profile } = await supabase
      .from("profiles")
      .select("credits")
      .eq("id", user.id)
      .single();

    return NextResponse.json({ text, credits: profile?.credits });
  } catch (err) {
    await supabase.rpc("refund_credits", { p_gen: genId });
    console.error("Generation failed:", err);
    return NextResponse.json(
      { error: "The AI request failed. No credits were used. Please try again." },
      { status: 502 }
    );
  }
}
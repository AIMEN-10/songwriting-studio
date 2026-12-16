import { createClient } from "@/lib/supabase/server";
import SignOutButton from "@/components/SignOutButton";

export default async function StudioPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("credits")
    .eq("id", user!.id)
    .single();

    

  return (
    <main className="max-w-3xl mx-auto p-4">
      <header className="flex items-center justify-between py-4">
        <h1 className="text-xl font-semibold">AI Songwriting Studio</h1>
        <div className="flex items-center gap-4">
          <span className="rounded-full bg-amber-100 text-amber-900 px-3 py-1 text-sm">
            Credits: {profile?.credits?? "–"}
          </span>
          <SignOutButton />
        </div>
      </header>
      <p className="text-gray-600">Studio coming on Day 2.</p>
    </main>
  );
}
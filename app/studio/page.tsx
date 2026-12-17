import { createClient } from "@/lib/supabase/server";
import AppHeader from "@/components/AppHeader";
import StudioClient from "@/components/StudioClient";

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
    <main className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      <AppHeader />
      <StudioClient initialCredits={profile?.credits ?? 0} />
    </main>
  );
}
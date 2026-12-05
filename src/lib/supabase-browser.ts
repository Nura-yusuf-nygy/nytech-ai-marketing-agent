import { createBrowserClient } from "@supabase/ssr";
import { supabaseEnvironment } from "@/lib/supabase-env";

export function createSupabaseBrowser() {
  const { url, anonKey: key } = supabaseEnvironment();
  if (!url || !key) return null;
  return createBrowserClient(url, key);
}

import { createClient } from "@supabase/supabase-js";
import { supabaseEnvironment } from "@/lib/supabase-env";

const { url, anonKey } = supabaseEnvironment();

export const supabaseConfigured = Boolean(url && anonKey);

export const supabase = supabaseConfigured
  ? createClient(url as string, anonKey as string)
  : null;

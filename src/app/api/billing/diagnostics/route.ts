import { NextResponse } from "next/server";
import { flutterwaveEnvironment, flutterwaveKeyMode } from "@/lib/flutterwave-env";
import { createSupabaseServer } from "@/lib/supabase-server";
import { supabaseEnvironment } from "@/lib/supabase-env";

export async function GET() {
  const supabase = await createSupabaseServer();
  if (!supabase) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });

  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const adminIds = (process.env.ADMIN_USER_IDS || "").split(",").map((value) => value.trim()).filter(Boolean);
  if (!adminIds.includes(user.id)) return NextResponse.json({ error: "Owner access required." }, { status: 403 });

  const flutterwave = flutterwaveEnvironment();
  return NextResponse.json({
    flutterwave: {
      publicKeyPresent: Boolean(flutterwave.publicKey),
      publicKeyMode: flutterwaveKeyMode(flutterwave.publicKey),
      secretKeyPresent: Boolean(flutterwave.secretKey),
      secretKeyMode: flutterwaveKeyMode(flutterwave.secretKey),
      secretHashPresent: Boolean(flutterwave.secretHash),
    },
    app: {
      urlConfigured: Boolean(process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL),
      serviceRoleConfigured: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
    },
    plans: {
      starterMonthly: Boolean(process.env.FLW_STARTER_MONTHLY_PLAN_ID || process.env.FLUTTERWAVE_STARTER_MONTHLY_PLAN_ID),
      starterYearly: Boolean(process.env.FLW_STARTER_YEARLY_PLAN_ID || process.env.FLUTTERWAVE_STARTER_YEARLY_PLAN_ID),
      growthMonthly: Boolean(process.env.FLW_GROWTH_MONTHLY_PLAN_ID || process.env.FLUTTERWAVE_GROWTH_MONTHLY_PLAN_ID),
      growthYearly: Boolean(process.env.FLW_GROWTH_YEARLY_PLAN_ID || process.env.FLUTTERWAVE_GROWTH_YEARLY_PLAN_ID),
    },
    supabase: {
      urlConfigured: Boolean(supabaseEnvironment().url),
      publicKeyConfigured: Boolean(supabaseEnvironment().anonKey),
    },
  });
}

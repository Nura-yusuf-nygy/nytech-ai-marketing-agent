import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase-server";
import { createClient } from "@supabase/supabase-js";
import { FLUTTERWAVE_PLANS, type BillingInterval, type BillingPlan } from "@/lib/billing";
import { flutterwaveEnvironment, flutterwaveKeyMode, flutterwavePlanId, isProductionRequest } from "@/lib/flutterwave-env";
import { supabaseEnvironment } from "@/lib/supabase-env";

export async function POST(request: Request) {
  const flutterwave = flutterwaveEnvironment();
  const secretKey = flutterwave.secretKey;
  const publicKey = flutterwave.publicKey;
  const supabaseUrl: string = supabaseEnvironment().url || "";
  const serviceKey: string = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

  if (!secretKey || !publicKey) {
    return NextResponse.json({
      success: false,
      error: "Flutterwave credentials are not configured.",
      missing: [!secretKey ? "FLUTTERWAVE_SECRET_KEY or FLW_SECRET_KEY" : null, !publicKey ? "FLUTTERWAVE_PUBLIC_KEY or FLW_PUBLIC_KEY" : null].filter(Boolean),
    }, { status: 503 });
  }

  const publicMode = flutterwaveKeyMode(publicKey);
  const secretMode = flutterwaveKeyMode(secretKey);
  const requestOrigin = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL;
  if (requestOrigin && isProductionRequest(requestOrigin) && (publicMode === "test" || secretMode === "test")) {
    return NextResponse.json({ success: false, error: "Test Flutterwave credentials cannot be used on the production website." }, { status: 503 });
  }

  const supabase = await createSupabaseServer();
  if (!supabase) return NextResponse.json({ success: false, error: "Supabase is not configured." }, { status: 503 });

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ success: false, error: "Authentication required." }, { status: 401 });

  const body = await request.json().catch(() => ({})) as { plan?: BillingPlan; interval?: BillingInterval };
  const plan: BillingPlan = body.plan === "growth" ? "growth" : "starter";
  const interval: BillingInterval = body.interval === "yearly" ? "yearly" : "monthly";
  const planConfig = FLUTTERWAVE_PLANS[plan][interval];
  const selectedPlanId = flutterwavePlanId(planConfig.planEnv);
  if (!selectedPlanId) {
    return NextResponse.json({ success: false, error: `Missing Flutterwave ${plan} ${interval} payment-plan ID.` }, { status: 503 });
  }

  const origin: string = (process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/$/, "");
  if (!/^https:\/\//i.test(origin)) {
    return NextResponse.json({ success: false, error: "NEXT_PUBLIC_APP_URL must be a public HTTPS production URL." }, { status: 503 });
  }

  const txRef = `nytech-${plan}-${interval}-${user.id}-${crypto.randomUUID()}`;
  const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

  const { error: transactionError } = await admin.from("transactions").insert({
    user_id: user.id,
    tx_ref: txRef,
    plan_id: `${plan}_${interval}`,
    billing_interval: interval,
    amount: planConfig.amount,
    currency: "USD",
    status: "pending",
    metadata: { flutterwave_plan_id: selectedPlanId },
  });
  if (transactionError) return NextResponse.json({ success: false, error: "Could not create pending payment record." }, { status: 500 });

  const response = await fetch("https://api.flutterwave.com/v3/payments", {
    method: "POST",
    headers: { Authorization: `Bearer ${secretKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      tx_ref: txRef,
      amount: planConfig.amount,
      currency: "USD",
      payment_plan: Number(selectedPlanId),
      redirect_url: `${origin}/dashboard?billing=checking&tx_ref=${encodeURIComponent(txRef)}`,
      customer: { email: user.email, name: user.user_metadata?.company_name || "NYTECH customer" },
      customizations: { title: "NYTECH AI AND SOFTWARE SOLUTIONS NIG LTD", description: `${plan} ${interval} plan`, logo: `${origin}/favicon.ico` },
      meta: { user_id: user.id, plan, interval, tx_ref: txRef },
    }),
  });

  const data = await response.json();
  if (!response.ok || data.status !== "success" || !data.data?.link) {
    await admin.from("transactions").update({ status: "failed", updated_at: new Date().toISOString(), metadata: { flutterwave_error: data.message } }).eq("tx_ref", txRef);
    return NextResponse.json({ success: false, error: data.message || "Could not initialize Flutterwave checkout." }, { status: 502 });
  }

  return NextResponse.json({ success: true, url: data.data.link, transactionReference: txRef });
}

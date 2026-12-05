import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase-server";
import { createClient } from "@supabase/supabase-js";
import { flutterwaveEnvironment } from "@/lib/flutterwave-env";
import { supabaseEnvironment } from "@/lib/supabase-env";

export async function GET() {
  const supabase = await createSupabaseServer();
  if (!supabase) return NextResponse.json({ success: false, error: "Supabase is not configured." }, { status: 503 });

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ success: false, error: "Authentication required." }, { status: 401 });

  const { data: subscription, error: subscriptionError } = await supabase
    .from("subscriptions")
    .select("plan,plan_id,billing_interval,status,start_date,renewal_date,expiry_date,current_period_end,cancellation_status,provider,provider_subscription_reference")
    .eq("user_id", user.id)
    .maybeSingle();

  if (subscriptionError) return NextResponse.json({ success: false, error: subscriptionError.message }, { status: 500 });

  const { data: transactions, error: transactionError } = await supabase
    .from("transactions")
    .select("tx_ref,provider_transaction_id,provider_subscription_reference,plan_id,billing_interval,amount,currency,status,payment_date,created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  if (transactionError) return NextResponse.json({ success: false, error: transactionError.message }, { status: 500 });
  return NextResponse.json({ success: true, subscription: subscription || null, transactions: transactions || [] });
}

export async function POST(request: Request) {
  const flutterwave = flutterwaveEnvironment();
  const secretKey = flutterwave.secretKey;
  const supabaseUrl = supabaseEnvironment().url;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!secretKey || !supabaseUrl || !serviceKey) {
    return NextResponse.json({ success: false, error: "Subscription cancellation is not configured." }, { status: 503 });
  }

  const supabase = await createSupabaseServer();
  if (!supabase) return NextResponse.json({ success: false, error: "Supabase is not configured." }, { status: 503 });

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ success: false, error: "Authentication required." }, { status: 401 });

  const body = await request.json().catch(() => ({})) as { cancel?: boolean };
  if (!body.cancel) return NextResponse.json({ success: false, error: "Cancellation confirmation is required." }, { status: 400 });

  const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: subscription } = await admin.from("subscriptions").select("provider_subscription_reference,expiry_date,status").eq("user_id", user.id).maybeSingle();

  if (!subscription?.provider_subscription_reference) {
    return NextResponse.json({ success: false, error: "No provider subscription reference is available." }, { status: 404 });
  }

  const providerResponse = await fetch(`https://api.flutterwave.com/v3/subscriptions/${encodeURIComponent(subscription.provider_subscription_reference)}/cancel`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${secretKey}`, "Content-Type": "application/json" },
  });

  const providerData = await providerResponse.json();
  if (!providerResponse.ok || providerData.status !== "success") {
    return NextResponse.json({ success: false, error: providerData.message || "Flutterwave could not cancel the subscription." }, { status: 502 });
  }

  const paidThrough = subscription.expiry_date || new Date().toISOString();
  const { error } = await admin.from("subscriptions").update({
    status: "active",
    cancellation_status: "cancelled",
    updated_at: new Date().toISOString(),
  }).eq("user_id", user.id);

  if (error) return NextResponse.json({ success: false, error: "Provider cancelled but local status update failed." }, { status: 500 });
  return NextResponse.json({ success: true, paidThrough, message: "Subscription cancelled. Paid-through access remains valid until expiry." });
}

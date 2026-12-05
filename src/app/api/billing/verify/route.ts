import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase-server";
import { createClient } from "@supabase/supabase-js";
import { periodFor, type BillingInterval } from "@/lib/billing";
import { flutterwaveEnvironment } from "@/lib/flutterwave-env";
import { supabaseEnvironment } from "@/lib/supabase-env";

export async function POST(request: Request) {
  const flutterwave = flutterwaveEnvironment();
  const secretKey = flutterwave.secretKey;
  const supabaseUrl = supabaseEnvironment().url;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secretKey || !supabaseUrl || !serviceKey) {
    return NextResponse.json({ success: false, error: "Payment verification is not configured." }, { status: 503 });
  }

  const supabase = await createSupabaseServer();
  if (!supabase) return NextResponse.json({ success: false, error: "Supabase is not configured." }, { status: 503 });

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ success: false, error: "Authentication required." }, { status: 401 });

  const body = await request.json().catch(() => ({})) as { transactionId?: number | string; txRef?: string };
  if (!body.transactionId || !body.txRef) {
    return NextResponse.json({ success: false, error: "Transaction id and reference are required." }, { status: 400 });
  }

  const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: pending, error: pendingError } = await admin
    .from("transactions")
    .select("*")
    .eq("tx_ref", body.txRef)
    .eq("user_id", user.id)
    .maybeSingle();

  if (pendingError || !pending) return NextResponse.json({ success: false, error: "Payment transaction could not be found for this account." }, { status: 404 });

  const verifyResponse = await fetch(`https://api.flutterwave.com/v3/transactions/${encodeURIComponent(String(body.transactionId))}/verify`, {
    headers: { Authorization: `Bearer ${secretKey}` },
  });
  const verification = await verifyResponse.json();
  const data = verification.data;

  if (!verifyResponse.ok || verification.status !== "success" || !data) {
    await admin.from("transactions").update({ status: "pending_verification", updated_at: new Date().toISOString() }).eq("tx_ref", body.txRef);
    return NextResponse.json({ success: false, error: "Payment could not be verified." }, { status: 502 });
  }

  const expectedAmount = Number(pending.amount);
  const actualAmount = Number(data.amount);
  const actualCurrency = String(data.currency || "").toUpperCase();

  if (data.tx_ref !== body.txRef || data.status !== "successful") {
    await admin.from("transactions").update({ status: data.status === "failed" ? "failed" : "pending", updated_at: new Date().toISOString(), provider_transaction_id: String(data.id) }).eq("tx_ref", body.txRef);
    return NextResponse.json({ success: false, status: data.status, error: "The payment is not successful or the reference does not match." }, { status: 409 });
  }

  if (actualAmount !== expectedAmount || actualCurrency !== "USD") {
    await admin.from("transactions").update({ status: "failed", updated_at: new Date().toISOString(), provider_transaction_id: String(data.id) }).eq("tx_ref", body.txRef);
    return NextResponse.json({ success: false, error: "Verified amount or currency does not match the selected plan." }, { status: 409 });
  }

  if (String(data.customer?.email || "").toLowerCase() !== String(user.email || "").toLowerCase()) {
    await admin.from("transactions").update({ status: "failed", updated_at: new Date().toISOString(), provider_transaction_id: String(data.id) }).eq("tx_ref", body.txRef);
    return NextResponse.json({ success: false, error: "Verified customer identity does not match this account." }, { status: 409 });
  }

  const interval = pending.billing_interval as BillingInterval;
  const now = new Date();
  const expiry = periodFor(interval, now);

  await admin.from("transactions").update({
    provider_transaction_id: String(data.id),
    provider_subscription_reference: data.payment_plan?.id ? String(data.payment_plan.id) : null,
    status: "successful",
    payment_date: now.toISOString(),
    updated_at: now.toISOString(),
  }).eq("tx_ref", body.txRef);

  const { error: subscriptionError } = await admin.from("subscriptions").upsert({
    user_id: user.id,
    provider: "flutterwave",
    plan: pending.plan_id === "growth_monthly" || pending.plan_id === "growth_yearly" ? "growth" : "starter",
    plan_id: pending.plan_id,
    billing_interval: interval,
    provider_subscription_reference: data.payment_plan?.id ? String(data.payment_plan.id) : null,
    flutterwave_transaction_id: String(data.id),
    flutterwave_customer_id: data.customer?.id ? String(data.customer.id) : null,
    status: "active",
    start_date: now.toISOString(),
    renewal_date: expiry,
    expiry_date: expiry,
    current_period_end: expiry,
    cancellation_status: "none",
    updated_at: now.toISOString(),
  }, { onConflict: "user_id" });

  if (subscriptionError) return NextResponse.json({ success: false, error: "Payment verified but subscription activation failed." }, { status: 500 });
  return NextResponse.json({ success: true, plan: pending.plan_id, interval, expiresAt: expiry });
}

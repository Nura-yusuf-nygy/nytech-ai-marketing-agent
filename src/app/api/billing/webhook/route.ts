import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { periodFor, type BillingInterval } from "@/lib/billing";
import { flutterwaveEnvironment } from "@/lib/flutterwave-env";
import { supabaseEnvironment } from "@/lib/supabase-env";

type FlutterwaveWebhook = {
  event?: string;
  data?: {
    id?: number | string;
    tx_ref?: string;
    status?: string;
  };
};

export async function POST(request: Request) {
  const flutterwave = flutterwaveEnvironment();
  const secretHash = flutterwave.secretHash;
  const secretKey = flutterwave.secretKey;
  const supabaseUrl = supabaseEnvironment().url;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!secretHash || !secretKey || !supabaseUrl || !serviceKey) {
    return NextResponse.json({ error: "Flutterwave webhook is not configured." }, { status: 503 });
  }

  const signature = request.headers.get("verif-hash") || request.headers.get("Verif-Hash");
  if (!signature || signature !== secretHash) {
    return NextResponse.json({ error: "Invalid Flutterwave webhook signature." }, { status: 401 });
  }

  let event: FlutterwaveWebhook;
  try { event = await request.json(); }
  catch { return NextResponse.json({ error: "Invalid webhook payload." }, { status: 400 }); }

  const eventType = typeof event.event === "string" ? event.event : "unknown";
  const eventId = event.data?.id ? String(event.data.id) : null;
  const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

  if (eventId) {
    const { data: existing } = await admin.from("webhook_events").select("id,processing_status").eq("provider","flutterwave").eq("event_id",eventId).maybeSingle();
    if (existing?.processing_status === "processed") return NextResponse.json({ received: true, duplicate: true });
  }

  const { error: eventInsertError } = await admin.from("webhook_events").upsert({
    provider: "flutterwave",
    event_id: eventId,
    event_type: eventType,
    tx_ref: event.data?.tx_ref || null,
    processing_status: "received",
    payload: event,
  }, { onConflict: eventId ? "provider,event_id" : undefined });

  if (eventInsertError) {
    await admin.from("webhook_events").insert({ provider: "flutterwave", event_type: eventType, tx_ref: event.data?.tx_ref || null, processing_status: "failed", payload: event, error: eventInsertError.message });
    return NextResponse.json({ error: "Could not record webhook event." }, { status: 500 });
  }

  if (eventType !== "charge.completed" || event.data?.status !== "successful") {
    await admin.from("webhook_events").update({ processing_status: "ignored" }).eq("provider","flutterwave").eq("event_id",eventId || "");
    return NextResponse.json({ received: true });
  }

  const transactionId = event.data.id;
  const txRef = event.data.tx_ref;
  if (!transactionId || !txRef) {
    await admin.from("webhook_events").update({ processing_status: "failed", error: "Missing transaction id or tx_ref" }).eq("provider","flutterwave").eq("event_id",eventId || "");
    return NextResponse.json({ error: "Missing transaction identity." }, { status: 400 });
  }

  const verifyResponse = await fetch(`https://api.flutterwave.com/v3/transactions/${encodeURIComponent(String(transactionId))}/verify`, {
    headers: { Authorization: `Bearer ${secretKey}` },
  });
  const verification = await verifyResponse.json();
  const data = verification.data;

  if (!verifyResponse.ok || verification.status !== "success" || data?.status !== "successful") {
    await admin.from("webhook_events").update({ processing_status: "failed", error: "Server verification failed" }).eq("provider","flutterwave").eq("event_id",eventId || "");
    return NextResponse.json({ error: "Transaction verification failed." }, { status: 400 });
  }

  const { data: pending, error: pendingError } = await admin.from("transactions").select("*").eq("tx_ref",txRef).maybeSingle();
  if (pendingError || !pending) {
    await admin.from("webhook_events").update({ processing_status: "failed", error: "Unknown tx_ref" }).eq("provider","flutterwave").eq("event_id",eventId || "");
    return NextResponse.json({ error: "Unknown payment reference." }, { status: 400 });
  }

  if (data.tx_ref !== txRef) {
    await admin.from("webhook_events").update({ processing_status: "failed", error: "tx_ref mismatch" }).eq("provider","flutterwave").eq("event_id",eventId || "");
    return NextResponse.json({ error: "Transaction reference mismatch." }, { status: 409 });
  }

  if (Number(data.amount) !== Number(pending.amount) || String(data.currency).toUpperCase() !== String(pending.currency).toUpperCase()) {
    await admin.from("transactions").update({ status: "failed", updated_at: new Date().toISOString(), provider_transaction_id: String(data.id) }).eq("tx_ref",txRef);
    await admin.from("webhook_events").update({ processing_status: "failed", error: "Amount or currency mismatch" }).eq("provider","flutterwave").eq("event_id",eventId || "");
    return NextResponse.json({ error: "Amount or currency mismatch." }, { status: 409 });
  }

  const { data: userRecord } = await admin.auth.admin.getUserById(pending.user_id);
  if (!userRecord.user?.email || String(data.customer?.email || "").toLowerCase() !== String(userRecord.user.email).toLowerCase()) {
    await admin.from("transactions").update({ status: "failed", updated_at: new Date().toISOString(), provider_transaction_id: String(data.id) }).eq("tx_ref",txRef);
    await admin.from("webhook_events").update({ processing_status: "failed", error: "Customer identity mismatch" }).eq("provider","flutterwave").eq("event_id",eventId || "");
    return NextResponse.json({ error: "Customer identity mismatch." }, { status: 409 });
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
  }).eq("tx_ref",txRef);

  const plan = pending.plan_id?.startsWith("growth_") ? "growth" : "starter";
  const { error: subscriptionError } = await admin.from("subscriptions").upsert({
    user_id: pending.user_id,
    provider: "flutterwave",
    plan,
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

  if (subscriptionError) {
    await admin.from("webhook_events").update({ processing_status: "failed", error: subscriptionError.message }).eq("provider","flutterwave").eq("event_id",eventId || "");
    return NextResponse.json({ error: "Could not activate subscription." }, { status: 500 });
  }

  await admin.from("webhook_events").update({ processing_status: "processed", tx_ref: txRef }).eq("provider","flutterwave").eq("event_id",eventId || "");
  return NextResponse.json({ received: true });
}

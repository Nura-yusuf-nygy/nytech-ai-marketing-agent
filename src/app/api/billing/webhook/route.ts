import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  const secretHash = process.env.FLW_SECRET_HASH;
  const secretKey = process.env.FLW_SECRET_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!secretHash || !secretKey || !supabaseUrl || !serviceKey) {
    return NextResponse.json({ error: "Flutterwave webhook is not configured." }, { status: 503 });
  }

  const signature = request.headers.get("verif-hash");
  if (!signature || signature !== secretHash) {
    return NextResponse.json({ error: "Invalid Flutterwave webhook signature." }, { status: 401 });
  }

  let event: {
    event?: string;
    data?: {
      id?: number;
      tx_ref?: string;
      status?: string;
      meta?: { user_id?: string; plan?: string };
      customer?: { email?: string };
    };
  };

  try {
    event = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid Flutterwave webhook payload." }, { status: 400 });
  }

  if (event.event !== "charge.completed" || event.data?.status !== "successful") {
    return NextResponse.json({ received: true });
  }

  const transactionId = event.data.id;
  if (!transactionId) return NextResponse.json({ error: "Missing Flutterwave transaction id." }, { status: 400 });

  const verifyResponse = await fetch(`https://api.flutterwave.com/v3/transactions/${transactionId}/verify`, {
    headers: { Authorization: `Bearer ${secretKey}` },
  });
  const verification = await verifyResponse.json();

  if (!verifyResponse.ok || verification.status !== "success" || verification.data?.status !== "successful") {
    return NextResponse.json({ error: "Flutterwave transaction verification failed." }, { status: 400 });
  }

  const data = verification.data;
  const userId = data.meta?.user_id;
  if (!userId) return NextResponse.json({ error: "Flutterwave transaction has no associated user." }, { status: 400 });

  const plan = data.meta?.plan === "growth" ? "growth" : "starter";
  const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

  const { error } = await admin.from("subscriptions").upsert({
    user_id: userId,
    flutterwave_customer_id: data.customer?.id ? String(data.customer.id) : null,
    flutterwave_transaction_id: String(data.id),
    plan,
    status: "active",
    updated_at: new Date().toISOString(),
  }, { onConflict: "user_id" });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ received: true });
}

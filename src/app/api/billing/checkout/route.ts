import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase-server";

export async function POST(request: Request) {
  const secretKey = process.env.FLW_SECRET_KEY;
  const publicKey = process.env.FLW_PUBLIC_KEY;

  if (!secretKey || !publicKey) {
    return NextResponse.json(
      { success: false, error: "Flutterwave is not configured. Add FLW_PUBLIC_KEY and FLW_SECRET_KEY." },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServer();
  if (!supabase) {
    return NextResponse.json({ success: false, error: "Supabase is not configured." }, { status: 503 });
  }

  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) {
    return NextResponse.json({ success: false, error: "Authentication required." }, { status: 401 });
  }

  const body = await request.json().catch(() => ({})) as { plan?: "starter" | "growth" };
  const plan = body.plan === "growth" ? "growth" : "starter";
  const amounts = { starter: 29, growth: 79 } as const;
  const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
  const txRef = `nytech-${plan}-${user.id}-${Date.now()}`;

  const response = await fetch("https://api.flutterwave.com/v3/payments", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      tx_ref: txRef,
      amount: amounts[plan],
      currency: "USD",
      redirect_url: `${origin}/dashboard?billing=checking`,
      customer: { email: user.email, name: user.user_metadata?.company_name || "NYTECH customer" },
      customizations: { title: "NYTECH AI Marketing Agent", description: `${plan} plan subscription`, logo: `${origin}/favicon.ico` },
      meta: { user_id: user.id, plan },
    }),
  });

  const data = await response.json();
  if (!response.ok || data.status !== "success" || !data.data?.link) {
    return NextResponse.json(
      { success: false, error: data.message || "Could not initialize Flutterwave checkout." },
      { status: 502 }
    );
  }

  return NextResponse.json({ success: true, url: data.data.link, transactionReference: txRef });
}

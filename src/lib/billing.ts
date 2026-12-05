import type { SupabaseClient } from "@supabase/supabase-js";

export type BillingPlan = "starter" | "growth";
export type BillingInterval = "monthly" | "yearly";
export type Entitlement = "starter" | "growth";

export const FLUTTERWAVE_PLANS: Record<BillingPlan, Record<BillingInterval, { amount: number; planEnv: string }>> = {
  starter: {
    monthly: { amount: 29, planEnv: "FLW_STARTER_MONTHLY_PLAN_ID" },
    yearly: { amount: 290, planEnv: "FLW_STARTER_YEARLY_PLAN_ID" },
  },
  growth: {
    monthly: { amount: 79, planEnv: "FLW_GROWTH_MONTHLY_PLAN_ID" },
    yearly: { amount: 790, planEnv: "FLW_GROWTH_YEARLY_PLAN_ID" },
  },
};

export function isPaidPlanActive(subscription: {
  status?: string;
  expiry_date?: string | null;
  current_period_end?: string | null;
} | null): boolean {
  if (!subscription || !["active", "trialing"].includes(subscription.status || "")) return false;
  const expiry = subscription.expiry_date || subscription.current_period_end;
  return !expiry || new Date(expiry).getTime() > Date.now();
}

export async function getEntitlement(admin: SupabaseClient, userId: string): Promise<Entitlement | null> {
  const { data, error } = await admin
    .from("subscriptions")
    .select("plan,billing_interval,status,expiry_date,current_period_end")
    .eq("user_id", userId)
    .maybeSingle();

  if (error || !data) return null;
  if (!isPaidPlanActive(data)) return null;

  if (data.plan === "growth") return "growth";
  if (data.plan === "starter") return "starter";
  return null;
}

export function periodFor(interval: BillingInterval, start = new Date()) {
  const end = new Date(start);
  if (interval === "monthly") end.setUTCMonth(end.getUTCMonth() + 1);
  else end.setUTCFullYear(end.getUTCFullYear() + 1);
  return end.toISOString();
}

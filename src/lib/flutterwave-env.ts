export function flutterwaveEnvironment() {
  const publicKey =
    process.env.FLUTTERWAVE_PUBLIC_KEY || process.env.FLW_PUBLIC_KEY;
  const secretKey =
    process.env.FLUTTERWAVE_SECRET_KEY || process.env.FLW_SECRET_KEY;
  const secretHash =
    process.env.FLUTTERWAVE_SECRET_HASH || process.env.FLW_SECRET_HASH;

  return { publicKey, secretKey, secretHash };
}

export function flutterwaveKeyMode(key: string | undefined): "live" | "test" | "missing" | "unknown" {
  if (!key) return "missing";
  const normalized = key.toUpperCase();
  if (normalized.includes("TEST") || normalized.includes("-TEST")) return "test";
  if (normalized.includes("LIVE")) return "live";
  return "unknown";
}

export function isProductionRequest(origin: string): boolean {
  try {
    const host = new URL(origin).hostname;
    return host !== "localhost" && host !== "127.0.0.1";
  } catch {
    return false;
  }
}

export function flutterwavePlanId(planEnv: string): string | undefined {
  const aliases: Record<string, string[]> = {
    FLW_STARTER_MONTHLY_PLAN_ID: ["FLUTTERWAVE_STARTER_MONTHLY_PLAN_ID"],
    FLW_STARTER_YEARLY_PLAN_ID: ["FLUTTERWAVE_STARTER_YEARLY_PLAN_ID"],
    FLW_GROWTH_MONTHLY_PLAN_ID: ["FLUTTERWAVE_GROWTH_MONTHLY_PLAN_ID"],
    FLW_GROWTH_YEARLY_PLAN_ID: ["FLUTTERWAVE_GROWTH_YEARLY_PLAN_ID"],
  };
  return process.env[planEnv] || aliases[planEnv]?.map((name) => process.env[name]).find(Boolean);
}

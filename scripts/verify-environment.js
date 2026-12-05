const fs = require("node:fs");
const path = require("node:path");
const envFile = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const separator = trimmed.indexOf("=");
    if (separator < 1) continue;
    const key = trimmed.slice(0, separator).trim();
    if (!process.env[key]) process.env[key] = trimmed.slice(separator + 1).trim().replace(/^['"]|['"]$/g, "");
  }
}

const required = {
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL,
};

const flutterwavePublic = process.env.FLUTTERWAVE_PUBLIC_KEY || process.env.FLW_PUBLIC_KEY;
const flutterwaveSecret = process.env.FLUTTERWAVE_SECRET_KEY || process.env.FLW_SECRET_KEY;
const flutterwaveHash = process.env.FLUTTERWAVE_SECRET_HASH || process.env.FLW_SECRET_HASH;

const flutterwavePlans = {
  FLW_STARTER_MONTHLY_PLAN_ID: process.env.FLW_STARTER_MONTHLY_PLAN_ID,
  FLW_STARTER_YEARLY_PLAN_ID: process.env.FLW_STARTER_YEARLY_PLAN_ID,
  FLW_GROWTH_MONTHLY_PLAN_ID: process.env.FLW_GROWTH_MONTHLY_PLAN_ID,
  FLW_GROWTH_YEARLY_PLAN_ID: process.env.FLW_GROWTH_YEARLY_PLAN_ID,
};

function mode(value) {
  if (!value) return "missing";
  if (value.toUpperCase().includes("TEST")) return "test";
  if (value.toUpperCase().includes("LIVE")) return "live";
  return "unknown";
}

console.log(JSON.stringify({
  requiredPresent: Object.fromEntries(Object.entries(required).map(([key, value]) => [key, Boolean(value)])),
  flutterwave: {
    publicKeyMode: mode(flutterwavePublic),
    secretKeyMode: mode(flutterwaveSecret),
    secretHashPresent: Boolean(flutterwaveHash),
  },
  flutterwavePlans: Object.fromEntries(Object.entries(flutterwavePlans).map(([key, value]) => [key, Boolean(value)])),
}, null, 2));

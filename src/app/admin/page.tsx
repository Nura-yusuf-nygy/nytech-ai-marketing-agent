import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase-server";
import { createClient } from "@supabase/supabase-js";
import { Users, Building2, Megaphone, Database, ShieldCheck } from "lucide-react";
import { supabaseEnvironment } from "@/lib/supabase-env";

export const instant = false;

export default async function AdminPage() {
  const supabase = await createSupabaseServer();
  if (!supabase) redirect("/auth");

  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/auth");

  const adminIds = (process.env.ADMIN_USER_IDS || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  if (!adminIds.includes(user.id)) redirect("/dashboard");

  const { url } = supabaseEnvironment();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  let customerCount = 0;
  let contentCount = 0;
  let campaignCount = 0;
  let leadCount = 0;

  if (url && serviceKey) {
    const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: users } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
    customerCount = users?.users.length || 0;

    const [contents, campaigns, leads] = await Promise.all([
      admin.from("marketing_contents").select("id", { count: "exact", head: true }),
      admin.from("campaigns").select("id", { count: "exact", head: true }),
      admin.from("leads").select("id", { count: "exact", head: true }),
    ]);
    contentCount = contents.count || 0;
    campaignCount = campaigns.count || 0;
    leadCount = leads.count || 0;
  }

  const cards = [
    ["Registered accounts", customerCount, Users],
    ["Marketing workspaces", customerCount, Building2],
    ["Saved campaigns", campaignCount, Megaphone],
    ["Generated content records", contentCount, Database],
  ] as const;

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-8 text-white">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between border-b border-white/10 pb-6">
          <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600"><ShieldCheck size={20}/></span><div><h1 className="text-xl font-extrabold">NYTECH Owner Console</h1><p className="mt-1 text-[10px] text-slate-400">Platform operations and tenant overview</p></div></div>
          <a href="/dashboard" className="rounded-xl border border-white/15 px-4 py-2.5 text-xs font-bold">Open client workspace</a>
        </header>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(([label, value, Icon]) => <div key={label} className="rounded-2xl border border-white/10 bg-white/5 p-5"><div className="flex items-center justify-between text-xs text-slate-400"><span>{label}</span><Icon size={16}/></div><p className="mt-5 text-3xl font-extrabold">{value}</p></div>)}
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <section className="rounded-2xl border border-white/10 bg-white/5 p-5"><h2 className="text-sm font-extrabold">Lead and revenue visibility</h2><div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-xl bg-white/5 p-4"><p className="text-[10px] text-slate-400">CRM leads</p><p className="mt-2 text-2xl font-extrabold">{leadCount}</p></div><div className="rounded-xl bg-white/5 p-4"><p className="text-[10px] text-slate-400">Revenue</p><p className="mt-2 text-sm font-bold text-amber-300">Flutterwave ready after webhook</p></div></div></section>
          <section className="rounded-2xl border border-white/10 bg-white/5 p-5"><h2 className="text-sm font-extrabold">System status</h2><div className="mt-5 space-y-3 text-xs"><div className="flex justify-between"><span className="text-slate-400">Database access</span><b className={url && serviceKey ? "text-emerald-400" : "text-amber-300"}>{url && serviceKey ? "Service credentials active" : "Service key required"}</b></div><div className="flex justify-between"><span className="text-slate-400">Gemini</span><b className="text-emerald-400">Server route ready</b></div><div className="flex justify-between"><span className="text-slate-400">Flutterwave</span><b className="text-amber-300">Configure hosted-charge webhook</b></div></div></section>
        </div>

        {!serviceKey && <p className="mt-5 rounded-xl border border-amber-400/20 bg-amber-400/10 p-4 text-xs text-amber-200">Set <code>SUPABASE_SERVICE_ROLE_KEY</code> only in server environment variables to enable cross-account owner metrics. Never expose it to browser code.</p>}
      </div>
    </main>
  );
}

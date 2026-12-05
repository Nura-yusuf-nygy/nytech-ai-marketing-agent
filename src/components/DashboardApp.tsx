"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  LayoutDashboard, Sparkles, Megaphone, CalendarDays, Users, BarChart3,
  Settings, Menu, X, Plus, Save, Copy, Trash2, LogOut, WandSparkles,
  Search, BadgeCheck
} from "lucide-react";
import { createSupabaseBrowser } from "@/lib/supabase-browser";
import type { BrandProfile, Campaign, Lead, MarketingContent } from "@/lib/types";
import { useRouter } from "next/navigation";

type View =
  | "Dashboard"
  | "AI Studio"
  | "Campaigns"
  | "Calendar"
  | "Brand"
  | "Leads"
  | "Analytics"
  | "Daily Brief"
  | "AI Assistant"
  | "Settings";

const nav: [View, typeof LayoutDashboard][] = [
  ["Dashboard", LayoutDashboard],
  ["AI Studio", Sparkles],
  ["Campaigns", Megaphone],
  ["Calendar", CalendarDays],
  ["Brand", BadgeCheck],
  ["Leads", Users],
  ["Analytics", BarChart3],
  ["Daily Brief", CalendarDays],
  ["AI Assistant", Sparkles],
  ["Settings", Settings],
];

const leadStatuses: Lead["status"][] = [
  "New", "Contacted", "Qualified", "Converted", "Lost"
];

const platforms = [
  "Facebook",
  "Instagram",
  "LinkedIn",
  "X (Twitter)",
  "TikTok",
  "WhatsApp Business",
];

const input =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-xs outline-none focus:border-indigo-400 focus:bg-white";

export default function DashboardApp() {
  const supabase = useMemo(() => createSupabaseBrowser(), []);
  const router = useRouter();

  const [view, setView] = useState<View>("Dashboard");
  const [mobile, setMobile] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const [contents, setContents] = useState<MarketingContent[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);

  const [brand, setBrand] = useState<BrandProfile>({
    businessName: "NYTECH AI & Software Solutions",
    description: "",
    industry: "Technology",
    targetAudience: "",
    tone: "Professional",
    personality: "Innovative, trustworthy, practical",
    language: "English",
    products: "",
    services: "",
    markets: [],
    competitors: "",
    pricing: "",
    goals: "",
    website: "",
    approvedClaims: "",
  });

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = useCallback((message: string) => {
    setToast(message);

    if (toastTimer.current) {
      clearTimeout(toastTimer.current);
    }

    toastTimer.current = setTimeout(() => setToast(""), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) {
        clearTimeout(toastTimer.current);
      }
    };
  }, []);

  const load = useCallback(async () => {
    if (!supabase) {
      setError("Supabase environment variables are not configured.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      if (!authData.user) {
        setContents([]);
        setCampaigns([]);
        setLeads([]);
        router.replace("/auth");
        return;
      }

      const [c, k, l, b] = await Promise.all([
        supabase
          .from("marketing_contents")
          .select("*")
          .order("created_at", { ascending: false }),

        supabase
          .from("campaigns")
          .select("*")
          .order("created_at", { ascending: false }),

        supabase
          .from("leads")
          .select("*")
          .order("created_at", { ascending: false }),

        supabase
          .from("brand_profiles")
          .select("*")
          .maybeSingle(),
      ]);

      const queryError = c.error || k.error || l.error || b.error;
      if (queryError) throw queryError;

      setContents(
        (c.data ?? []).map((r) => ({
          id: r.id,
          title: r.title,
          body: r.body,
          platform: r.platform,
          status: r.status,
          date: r.date,
          createdAt: r.created_at,
        }))
      );

      setCampaigns(
        (k.data ?? []).map((r) => ({
          id: r.id,
          name: r.name,
          objective: r.objective || "",
          platforms: r.platforms || [],
          duration: r.duration || "",
          output: r.output || "",
          createdAt: r.created_at,
        }))
      );

      setLeads(
        (l.data ?? []).map((r) => ({
          id: r.id,
          name: r.name,
          email: r.email || "",
          phone: r.phone || "",
          company: r.company || "",
          source: r.source || "",
          status: r.status,
          notes: r.notes || "",
          createdAt: r.created_at,
        }))
      );

      const savedProfile = b.data?.profile;

      if (savedProfile) {
        setBrand((current) => ({
          ...current,
          ...savedProfile,
        }));
      }
    } catch (caught) {
      const message =
        caught instanceof Error
          ? caught.message
          : "Could not load workspace data.";

      setError(message);
    } finally {
      setLoading(false);
    }
  }, [supabase, router]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  async function logout() {
    if (!supabase) {
      router.replace("/auth");
      return;
    }

    const { error: signOutError } = await supabase.auth.signOut();

    if (signOutError) {
      setError(signOutError.message);
      return;
    }

    router.replace("/auth");
    router.refresh();
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const txRef = params.get("tx_ref");
    const transactionId = params.get("transaction_id") || params.get("transaction_id");
    if (!txRef || !transactionId) return;

    let active = true;
    fetch("/api/billing/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ transactionId, txRef }),
    }).then(async (response) => {
      const data = await response.json();
      if (!active) return;
      if (!response.ok) notify(data.error || "Payment verification failed.");
      else notify("Payment verified and subscription activated.");
      void load();
    }).catch(() => { if (active) notify("Payment verification failed."); });

    return () => { active = false; };
  }, [load, notify]);

  return (
    <main className="min-h-screen bg-[#f6f7fb] text-slate-900">
      {mobile && (
        <button
          aria-label="Close navigation"
          onClick={() => setMobile(false)}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      <div className="flex min-h-screen">
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-[250px] flex-col border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0 ${
            mobile ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <button
            onClick={() => setView("Dashboard")}
            className="flex h-[76px] items-center gap-3 px-5 text-left"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Sparkles size={20} />
            </span>

            <span>
              <b className="text-sm">
                NYTECH<span className="text-indigo-600">.</span>
              </b>
              <small className="block text-[9px] font-bold uppercase tracking-[1.8px] text-slate-400">
                AI Marketing Agent
              </small>
            </span>
          </button>

          <nav className="flex-1 space-y-1 px-3 py-5">
            {nav.map(([name, Icon]) => (
              <button
                key={name}
                onClick={() => {
                  setView(name);
                  setMobile(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold ${
                  view === name
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                <Icon size={17} />
                {name}
              </button>
            ))}
          </nav>

          <button
            onClick={logout}
            className="m-3 flex items-center gap-3 rounded-xl border border-slate-200 px-3 py-3 text-xs font-bold text-slate-600"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                className="rounded-lg p-2 lg:hidden"
                onClick={() => setMobile(true)}
              >
                <Menu size={20} />
              </button>

              <div>
                <h1 className="text-base font-extrabold">{view}</h1>
                <p className="text-[10px] text-slate-400">
                  NYTECH AI Marketing Workspace
                </p>
              </div>
            </div>

            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
              NY
            </span>
          </header>

          <div className="mx-auto max-w-[1450px] p-4 sm:p-6 lg:p-8">
            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
                {error}
              </div>
            )}

            {loading ? (
              <Loading />
            ) : (
              <>
                {view === "Dashboard" && (
                  <Dashboard
                    brand={brand}
                    contents={contents}
                    campaigns={campaigns}
                    leads={leads}
                    setView={setView}
                  />
                )}

                {view === "AI Studio" && (
                  <AIStudio
                    brand={brand}
                    onSave={async (item) => {
                      if (!supabase) return;

                      const {
                        data: { user },
                        error: authError,
                      } = await supabase.auth.getUser();

                      if (authError || !user) {
                        setError(authError?.message || "Please sign in again.");
                        return;
                      }

                      const { error } = await supabase
                        .from("marketing_contents")
                        .insert({
                          user_id: user.id,
                          title: item.title,
                          body: item.body,
                          platform: item.platform,
                          status: item.status,
                          date: item.date,
                        });

                      if (error) {
                        setError(error.message);
                        return;
                      }

                      await load();
                      notify("Content saved to Supabase.");
                    }}
                  />
                )}

                {view === "Campaigns" && (
                  <CampaignView
                    brand={brand}
                    campaigns={campaigns}
                    refresh={load}
                    notify={notify}
                  />
                )}

                {view === "Calendar" && (
                  <Calendar
                    contents={contents}
                    refresh={load}
                    notify={notify}
                  />
                )}

                {view === "Brand" && (
                  <BrandView
                    brand={brand}
                    refresh={load}
                    notify={notify}
                  />
                )}

                {view === "Leads" && (
                  <LeadsView
                    leads={leads}
                    refresh={load}
                    notify={notify}
                  />
                )}

                {view === "Analytics" && (
                  <Analytics
                    contents={contents}
                    campaigns={campaigns}
                    leads={leads}
                  />
                )}

                {view === "Daily Brief" && (
                  <DailyBriefView
                    contents={contents}
                    campaigns={campaigns}
                    leads={leads}
                    setView={setView}
                  />
                )}

                {view === "AI Assistant" && (
                  <AssistantView
                    brand={brand}
                    contents={contents}
                    campaigns={campaigns}
                    leads={leads}
                  />
                )}

                {view === "Settings" && <SettingsView brand={brand} />}
              </>
            )}
          </div>
        </section>
      </div>

      {toast && (
        <div className="fixed bottom-5 right-5 z-[70] rounded-xl bg-slate-900 px-4 py-3 text-xs font-semibold text-white shadow-xl">
          {toast}
        </div>
      )}
    </main>
  );
}

function Loading() {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {[1, 2, 3].map((x) => (
        <div
          key={x}
          className="h-28 animate-pulse rounded-2xl bg-slate-200"
        />
      ))}
    </div>
  );
}

function Title({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex items-start justify-between gap-3">
      <div>
        <h2 className="text-2xl font-extrabold">{title}</h2>
        <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-xs text-slate-400">
      {text}
    </div>
  );
}

function Dashboard({
  brand,
  contents,
  campaigns,
  leads,
  setView,
}: {
  brand: BrandProfile;
  contents: MarketingContent[];
  campaigns: Campaign[];
  leads: Lead[];
  setView: (v: View) => void;
}) {
  const cards = [
    ["Generated content", contents.length, Sparkles],
    ["Campaigns", campaigns.length, Megaphone],
    ["Leads", leads.length, Users],
    ["Qualified", leads.filter((x) => x.status === "Qualified").length, BadgeCheck],
  ] as const;

  return (
    <>
      <Title
        title={`Welcome, ${brand.businessName}`}
        subtitle="Your private marketing workspace activity."
        action={
          <button
            onClick={() => setView("AI Studio")}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-xs font-bold text-white"
          >
            <Plus size={16} />
            Create content
          </button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([name, value, Icon]) => (
          <div
            key={name}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{name}</span>
              <span className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                <Icon size={16} />
              </span>
            </div>
            <p className="mt-4 text-3xl font-extrabold">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-extrabold">Recent content</h3>

          <div className="mt-4 space-y-3">
            {contents.length ? (
              contents.slice(0, 5).map((x) => (
                <div
                  key={x.id}
                  className="rounded-xl border border-slate-100 p-3"
                >
                  <b className="text-xs">{x.title}</b>
                  <p className="mt-1 text-[10px] text-slate-400">
                    {x.platform} · {x.status}
                  </p>
                </div>
              ))
            ) : (
              <Empty text="No content yet. Generate your first marketing post in AI Studio." />
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-extrabold">Lead status</h3>

          <div className="mt-5 space-y-3">
            {leadStatuses.map((s) => {
              const n = leads.filter((x) => x.status === s).length;

              return (
                <div key={s}>
                  <div className="mb-1 flex justify-between text-[10px]">
                    <span>{s}</span>
                    <b>{n}</b>
                  </div>

                  <div className="h-2 rounded-full bg-slate-100">
                    <div
                      className="h-2 rounded-full bg-indigo-500"
                      style={{
                        width: `${
                          leads.length
                            ? Math.max(8, (n / leads.length) * 100)
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}

async function generate(prompt: string, operation = "content") {
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, operation }),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.error || "Generation failed.");
  }

  return data.result as string;
}

function AIStudio({
  brand,
  onSave,
}: {
  brand: BrandProfile;
  onSave: (item: MarketingContent) => Promise<void>;
}) {
  const [form, setForm] = useState({
    product: brand.products,
    audience: brand.targetAudience,
    platform: "Instagram",
    objective: "Increase awareness",
    tone: brand.tone,
    language: brand.language,
    type: "Promotional post",
    length: "Medium",
  });

  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function run() {
    setLoading(true);
    setError("");

    try {
      const prompt = `
Act as a senior marketing copywriter.

Generate polished ${form.type} copy in ${form.language}.

Business: ${brand.businessName}
Description: ${brand.description}
Industry: ${brand.industry}
Product/service: ${form.product}
Audience: ${form.audience}
Platform: ${form.platform}
Objective: ${form.objective}
Tone: ${form.tone}
Length: ${form.length}

Include:
- A strong headline
- Engaging marketing copy
- A clear call to action
- 5-10 relevant hashtags
- An image concept

Do not invent prices, statistics, achievements or testimonials.
      `;

      setOutput(await generate(prompt));
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Generation failed."
      );
    } finally {
      setLoading(false);
    }
  }

  async function copy() {
    await navigator.clipboard.writeText(output);
  }

  async function save(status: "draft" | "scheduled") {
    if (!output) return;

    await onSave({
      id: "",
      title: `${form.type} · ${form.platform}`,
      body: output,
      platform: form.platform,
      status,
      date: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
    });
  }

  return (
    <>
      <Title
        title="AI Content Studio"
        subtitle="Generate editable, platform-ready marketing copy."
      />

      <div className="grid gap-5 xl:grid-cols-[.9fr_1.1fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-[10px] font-bold">
                Platform
              </label>
              <select
                className={input}
                value={form.platform}
                onChange={(e) =>
                  setForm({ ...form, platform: e.target.value })
                }
              >
                {platforms.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-[10px] font-bold">
                Content type
              </label>
              <select
                className={input}
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                {[
                  "Promotional post",
                  "Educational post",
                  "Product description",
                  "Sales copy",
                  "Caption",
                  "Advertising copy",
                  "Blog article",
                  "Marketing email",
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-[10px] font-bold">
                Objective
              </label>
              <select
                className={input}
                value={form.objective}
                onChange={(e) =>
                  setForm({ ...form, objective: e.target.value })
                }
              >
                {[
                  "Increase awareness",
                  "Generate leads",
                  "Drive sales",
                  "Build trust",
                  "Promote launch",
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-[10px] font-bold">
                Tone
              </label>
              <select
                className={input}
                value={form.tone}
                onChange={(e) => setForm({ ...form, tone: e.target.value })}
              >
                {[
                  "Professional",
                  "Friendly",
                  "Persuasive",
                  "Creative",
                  "Formal",
                  "Conversational",
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-[10px] font-bold">
                Language
              </label>
              <select
                className={input}
                value={form.language}
                onChange={(e) =>
                  setForm({ ...form, language: e.target.value })
                }
              >
                {["English", "Arabic", "French", "Hausa", "Igbo", "Yoruba"].map(
                  (x) => (
                    <option key={x}>{x}</option>
                  )
                )}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-[10px] font-bold">
                Length
              </label>
              <select
                className={input}
                value={form.length}
                onChange={(e) => setForm({ ...form, length: e.target.value })}
              >
                {["Short", "Medium", "Long"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            disabled={loading || !form.product.trim()}
            onClick={run}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-xs font-bold text-white disabled:opacity-40"
          >
            <WandSparkles size={16} />
            {loading ? "Generating..." : "Generate content"}
          </button>

          {error && (
            <p className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-700">
              {error}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-extrabold">Generated content</h3>

            {output && (
              <div className="flex gap-2">
                <button
                  onClick={run}
                  title="Regenerate"
                  className="rounded-lg border p-2"
                >
                  <Sparkles size={14} />
                </button>

                <button
                  onClick={copy}
                  title="Copy"
                  className="rounded-lg border p-2"
                >
                  <Copy size={14} />
                </button>
              </div>
            )}
          </div>

          {loading ? (
            <div className="flex h-72 items-center justify-center text-xs text-indigo-600">
              Gemini is writing...
            </div>
          ) : output ? (
            <>
              <textarea
                className={`${input} h-[420px] resize-y`}
                value={output}
                onChange={(e) => setOutput(e.target.value)}
              />

              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => save("draft")}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border py-3 text-xs font-bold"
                >
                  <Save size={14} />
                  Save draft
                </button>

                <button
                  onClick={() => save("scheduled")}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-xs font-bold text-white"
                >
                  <CalendarDays size={14} />
                  Schedule
                </button>
              </div>
            </>
          ) : (
            <Empty text="Your generated copy will appear here." />
          )}
        </div>
      </div>
    </>
  );
}

function CampaignView({
  brand,
  campaigns,
  refresh,
  notify,
}: {
  brand: BrandProfile;
  campaigns: Campaign[];
  refresh: () => Promise<void>;
  notify: (m: string) => void;
}) {
  const supabase = createSupabaseBrowser();

  const [form, setForm] = useState({
    name: "",
    product: "",
    audience: "",
    objective: "Increase awareness",
    duration: "30 days",
    platforms: ["Instagram", "Facebook"],
  });

  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generateCampaign() {
    setLoading(true);
    setError("");

    try {
      const prompt = `
Create a complete marketing campaign.

Brand: ${brand.businessName}
Campaign: ${form.name || "Untitled"}
Product: ${form.product}
Audience: ${form.audience || brand.targetAudience}
Objective: ${form.objective}
Duration: ${form.duration}
Platforms: ${form.platforms.join(", ")}

Include:
- Campaign strategy
- Content pillars
- Publishing schedule
- Calls to action
- Hashtags
- Internal KPIs

Label any platform metric that requires native analytics.
Do not invent campaign results.
      `;

      setOutput(await generate(prompt, "campaign"));
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Generation failed."
      );
    } finally {
      setLoading(false);
    }
  }

  async function save() {
    if (!output || !supabase) return;

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { error } = await supabase.from("campaigns").insert({
      user_id: user.id,
      name: form.name || "Untitled campaign",
      objective: form.objective,
      platforms: form.platforms,
      duration: form.duration,
      output,
    });

    if (error) {
      setError(error.message);
      return;
    }

    setOutput("");
    await refresh();
    notify("Campaign saved.");
  }

  async function remove(id: string) {
    if (!supabase) return;

    const { error } = await supabase
      .from("campaigns")
      .delete()
      .eq("id", id);

    if (error) {
      setError(error.message);
      return;
    }

    await refresh();
    notify("Campaign deleted.");
  }

  return (
    <>
      <Title
        title="Campaign Management"
        subtitle="Generate, save, edit and remove campaign strategies."
      />

      <div className="grid gap-5 xl:grid-cols-[.75fr_1.25fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-[10px] font-bold">
                Campaign name
              </label>
              <input
                className={input}
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-2 block text-[10px] font-bold">
                Product or service
              </label>
              <textarea
                className={`${input} h-20 resize-none`}
                value={form.product}
                onChange={(e) =>
                  setForm({ ...form, product: e.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-2 block text-[10px] font-bold">
                Target audience
              </label>
              <textarea
                className={`${input} h-20 resize-none`}
                value={form.audience}
                onChange={(e) =>
                  setForm({ ...form, audience: e.target.value })
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <select
                className={input}
                value={form.objective}
                onChange={(e) =>
                  setForm({ ...form, objective: e.target.value })
                }
              >
                {[
                  "Increase awareness",
                  "Generate leads",
                  "Drive sales",
                  "Build trust",
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>

              <select
                className={input}
                value={form.duration}
                onChange={(e) =>
                  setForm({ ...form, duration: e.target.value })
                }
              >
                {["7 days", "14 days", "30 days", "90 days"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap gap-2">
              {platforms.map((p) => (
                <button
                  key={p}
                  onClick={() =>
                    setForm({
                      ...form,
                      platforms: form.platforms.includes(p)
                        ? form.platforms.filter((x) => x !== p)
                        : [...form.platforms, p],
                    })
                  }
                  className={`rounded-lg border px-2 py-2 text-[10px] ${
                    form.platforms.includes(p)
                      ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                      : "text-slate-500"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <button
            disabled={loading || !form.product.trim()}
            onClick={generateCampaign}
            className="mt-5 w-full rounded-xl bg-indigo-600 py-3 text-xs font-bold text-white"
          >
            {loading ? "Generating..." : "Generate campaign"}
          </button>

          {error && <p className="mt-3 text-xs text-red-600">{error}</p>}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="mb-4 text-sm font-extrabold">Generated strategy</h3>

          {output ? (
            <>
              <textarea
                className={`${input} h-[380px] resize-y`}
                value={output}
                onChange={(e) => setOutput(e.target.value)}
              />

              <button
                onClick={save}
                className="mt-3 w-full rounded-xl bg-slate-900 py-3 text-xs font-bold text-white"
              >
                Save campaign
              </button>
            </>
          ) : (
            <Empty text="Generate a strategy to begin." />
          )}
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-sm font-extrabold">Saved campaigns</h3>

        <div className="mt-4 space-y-3">
          {campaigns.length === 0
            ? <Empty text="No saved campaigns." />
            : campaigns.map((c) => (
                <div key={c.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-4">
                  <div>
                    <b className="text-xs">{c.name}</b>
                    <p className="mt-1 text-[10px] text-slate-400">{c.objective} · {c.duration}</p>
                  </div>
                  <button onClick={() => remove(c.id)} className="rounded-lg p-2 text-red-500"><Trash2 size={15}/></button>
                </div>
              ))}
        </div>
      </div>
    </>
  );
}

function Calendar({
  contents,
  refresh,
  notify,
}: {
  contents: MarketingContent[];
  refresh: () => Promise<void>;
  notify: (m: string) => void;
}) {
  const supabase = createSupabaseBrowser();

  const [month, setMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );
  const [platform, setPlatform] = useState("All");
  const [status, setStatus] = useState("all");

  const filtered = contents.filter(
    (x) =>
      (platform === "All" || x.platform === platform) &&
      (status === "all" || x.status === status) &&
      x.date.startsWith(month)
  );

  async function update(
    id: string,
    changes: Partial<MarketingContent>
  ) {
    if (!supabase) return;

    const { error } = await supabase
      .from("marketing_contents")
      .update({
        date: changes.date,
        status: changes.status,
        body: changes.body,
        title: changes.title,
      })
      .eq("id", id);

    if (error) {
      notify(error.message);
      return;
    }

    await refresh();
    notify("Content updated.");
  }

  async function remove(id: string) {
    if (!supabase) return;

    const { error } = await supabase
      .from("marketing_contents")
      .delete()
      .eq("id", id);

    if (error) {
      notify(error.message);
      return;
    }

    await refresh();
    notify("Content deleted.");
  }

  return (
    <>
      <Title
        title="Content Calendar"
        subtitle="Plan drafts and scheduled content. Publishing is manual."
      />

      <div className="mb-5 flex flex-wrap gap-3">
        <input
          type="month"
          className={`${input} max-w-[170px]`}
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        />

        <select
          className={`${input} max-w-[160px]`}
          value={platform}
          onChange={(e) => setPlatform(e.target.value)}
        >
          <option>All</option>
          {platforms.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>

        <select
          className={`${input} max-w-[150px]`}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">All statuses</option>
          <option value="draft">Draft</option>
          <option value="scheduled">Scheduled</option>
          <option value="published">Published</option>
        </select>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white">
        {filtered.length ? (
          <div className="divide-y">
            {filtered.map((x) => (
              <div
                key={x.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <b className="text-xs">{x.title}</b>
                  <p className="mt-1 text-[10px] text-slate-400">
                    {x.platform} · {x.status}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <input
                    type="date"
                    className={input}
                    value={x.date}
                    onChange={(e) =>
                      update(x.id, {
                        date: e.target.value,
                        status: "scheduled",
                      })
                    }
                  />

                  <select
                    className={input}
                    value={x.status}
                    onChange={(e) =>
                      update(x.id, {
                        status: e.target.value as MarketingContent["status"],
                      })
                    }
                  >
                    <option>draft</option>
                    <option>scheduled</option>
                    <option>published</option>
                  </select>

                  <button
                    onClick={() => remove(x.id)}
                    className="rounded-lg border p-3 text-red-500"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-5">
            <Empty text="No content matches this view." />
          </div>
        )}
      </div>
    </>
  );
}

function BrandView({
  brand,
  refresh,
  notify,
}: {
  brand: BrandProfile;
  refresh: () => Promise<void>;
  notify: (m: string) => void;
}) {
  const supabase = createSupabaseBrowser();

  const [form, setForm] = useState(brand);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    if (!supabase) {
      setError("Supabase is not configured.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        setError("Please sign in again.");
        return;
      }

      const { error: saveError } = await supabase
        .from("brand_profiles")
        .upsert(
          {
            user_id: user.id,
            profile: form,
          },
          { onConflict: "user_id" }
        );

      if (saveError) throw saveError;

      await refresh();
      notify("Brand profile saved.");
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not save brand profile."
      );
    } finally {
      setSaving(false);
    }
  }

  const fields: [keyof BrandProfile, string][] = [
    ["businessName", "Business name"],
    ["industry", "Industry"],
    ["description", "Description"],
    ["products", "Products and services"],
    ["targetAudience", "Target audience"],
    ["tone", "Brand voice"],
    ["personality", "Brand personality"],
    ["language", "Preferred language"],
  ];

  return (
    <>
      <Title
        title="Brand Profile"
        subtitle="Saved brand context is reused across Gemini generations."
      />

      <div className="max-w-4xl rounded-2xl border border-slate-200 bg-white p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map(([key, label]) => (
            <div
              key={key}
              className={
                key === "description" ||
                key === "products" ||
                key === "targetAudience" ||
                key === "personality"
                  ? "sm:col-span-2"
                  : ""
              }
            >
              <label className="mb-2 block text-[10px] font-bold">
                {label}
              </label>

              {[
                "description",
                "products",
                "targetAudience",
                "personality",
              ].includes(key) ? (
                <textarea
                  className={`${input} h-20 resize-none`}
                  value={typeof form[key] === "string" ? form[key] : ""}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                />
              ) : (
                <input
                  className={input}
                  value={typeof form[key] === "string" ? form[key] : ""}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                />
              )}
            </div>
          ))}
        </div>

        {error && (
          <p className="mt-4 text-xs text-red-600">{error}</p>
        )}

        <button
          disabled={saving}
          onClick={save}
          className="mt-5 flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-xs font-bold text-white"
        >
          <Save size={15} />
          {saving ? "Saving..." : "Save brand profile"}
        </button>
      </div>
    </>
  );
}

function LeadsView({
  leads,
  refresh,
  notify,
}: {
  leads: Lead[];
  refresh: () => Promise<void>;
  notify: (m: string) => void;
}) {
  const supabase = createSupabaseBrowser();

  const empty = {
    name: "",
    email: "",
    phone: "",
    company: "",
    source: "",
    status: "New" as Lead["status"],
    notes: "",
  };

  const [form, setForm] = useState(empty);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [qualifying, setQualifying] = useState<Lead | null>(null);
  const [assessment, setAssessment] = useState("");

  const filtered = leads.filter(
    (x) =>
      (filter === "All" || x.status === filter) &&
      `${x.name} ${x.company} ${x.email}`
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  async function add() {
    if (!form.name.trim() || !supabase) return;

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      notify(authError?.message || "Please sign in again.");
      return;
    }

    const { error } = await supabase
      .from("leads")
      .insert({
        user_id: user.id,
        ...form,
      });

    if (error) {
      notify(error.message);
      return;
    }

    setForm(empty);
    await refresh();
    notify("Lead added.");
  }

  async function remove(id: string) {
    if (!supabase) {
      notify("Database is not configured.");
      return;
    }

    const { error } = await supabase
      .from("leads")
      .delete()
      .eq("id", id);

    if (error) {
      notify(error.message);
      return;
    }

    await refresh();
    notify("Lead deleted.");
  }

  async function status(id: string, status: Lead["status"]) {
    if (!supabase) {
      notify("Database is not configured.");
      return;
    }

    const { error } = await supabase
      .from("leads")
      .update({ status })
      .eq("id", id);

    if (error) {
      notify(error.message);
      return;
    }

    await refresh();
  }

  async function qualify(lead: Lead) {
    setQualifying(lead);
    setAssessment("");

    try {
      setAssessment(
        await generate(
          `Evaluate this manually provided lead information for qualification.

Lead: ${JSON.stringify(lead)}

Return:
1. Qualification assessment
2. Potential needs based only on the notes/company
3. Suggested approach
4. Recommended next action
5. Data gaps

Do not claim to have contacted or discovered the lead.`,
          "lead"
        )
      );
    } catch (caught) {
      setAssessment(
        caught instanceof Error
          ? caught.message
          : "Qualification failed."
      );
    }
  }

  return (
    <>
      <Title
        title="Lead Management"
        subtitle="Private CRM records and AI-assisted qualification."
      />

      <div className="grid gap-5 xl:grid-cols-[.7fr_1.3fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-[10px] font-bold">
                Name
              </label>
              <input
                className={input}
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-2 block text-[10px] font-bold">
                Company
              </label>
              <input
                className={input}
                value={form.company}
                onChange={(e) =>
                  setForm({ ...form, company: e.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-2 block text-[10px] font-bold">
                Email
              </label>
              <input
                type="email"
                className={input}
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-2 block text-[10px] font-bold">
                Phone
              </label>
              <input
                className={input}
                value={form.phone}
                onChange={(e) =>
                  setForm({ ...form, phone: e.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-2 block text-[10px] font-bold">
                Source
              </label>
              <input
                className={input}
                value={form.source}
                onChange={(e) =>
                  setForm({ ...form, source: e.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-2 block text-[10px] font-bold">
                Status
              </label>
              <select
                className={input}
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as Lead["status"],
                  })
                }
              >
                {leadStatuses.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-[10px] font-bold">
                Notes
              </label>
              <textarea
                className={`${input} h-20 resize-none`}
                value={form.notes}
                onChange={(e) =>
                  setForm({ ...form, notes: e.target.value })
                }
              />
            </div>
          </div>

          <button
            onClick={add}
            disabled={!form.name.trim()}
            className="mt-4 w-full rounded-xl bg-indigo-600 py-3 text-xs font-bold text-white"
          >
            Add lead
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-4 flex flex-wrap gap-3">
            <div className="relative flex-1">
              <Search
                size={14}
                className="absolute left-3 top-3.5 text-slate-400"
              />

              <input
                className={`${input} pl-9`}
                placeholder="Search leads..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className={`${input} max-w-[150px]`}
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option>All</option>
              {leadStatuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="space-y-3">
            {filtered.length === 0
              ? <Empty text="No leads match this view." />
              : filtered.map((lead) => (
                  <div key={lead.id} className="rounded-xl border border-slate-100 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div><b className="text-xs">{lead.name}</b><p className="mt-1 text-[10px] text-slate-400">{lead.company || "No company"} · {lead.email || "No email"}</p></div>
                      <div className="flex gap-1">
                        <button onClick={() => qualify(lead)} title="AI qualify" className="rounded-lg border p-2 text-indigo-600"><Sparkles size={14}/></button>
                        <button onClick={() => remove(lead.id)} title="Delete" className="rounded-lg border p-2 text-red-500"><Trash2 size={14}/></button>
                      </div>
                    </div>
                    <select className={`${input} mt-3 max-w-[160px]`} value={lead.status} onChange={(e) => status(lead.id, e.target.value as Lead["status"])}>{leadStatuses.map((s) => <option key={s}>{s}</option>)}</select>
                  </div>
                ))}
          </div>
        </div>
      </div>

      {qualifying && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/40 p-4">
          <div className="max-h-[80vh] w-full max-w-2xl overflow-auto rounded-2xl bg-white p-5">
            <div className="mb-4 flex justify-between">
              <div>
                <h3 className="text-sm font-extrabold">
                  AI Lead Qualification
                </h3>
                <p className="mt-1 text-[10px] text-slate-400">
                  {qualifying.name}
                </p>
              </div>

              <button onClick={() => setQualifying(null)}>
                <X size={18} />
              </button>
            </div>

            {assessment ? (
              <pre className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-xs leading-6">
                {assessment}
              </pre>
            ) : (
              <p className="text-xs text-indigo-600">
                Evaluating lead information...
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function Analytics({
  contents,
  campaigns,
  leads,
}: {
  contents: MarketingContent[];
  campaigns: Campaign[];
  leads: Lead[];
}) {
  const statuses = [
    ["Draft", contents.filter((x) => x.status === "draft").length],
    ["Scheduled", contents.filter((x) => x.status === "scheduled").length],
    ["Published", contents.filter((x) => x.status === "published").length],
  ] as const;

  return (
    <>
      <Title
        title="Analytics"
        subtitle="Actual workspace records only. No simulated engagement or revenue data."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Generated content", contents.length],
          ["Campaigns", campaigns.length],
          ["Total leads", leads.length],
          ["Qualified leads", leads.filter((x) => x.status === "Qualified").length],
          ["Converted leads", leads.filter((x) => x.status === "Converted").length],
        ].map(([name, value]) => (
          <div
            key={String(name)}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <p className="text-xs text-slate-500">{name}</p>
            <p className="mt-3 text-3xl font-extrabold">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-extrabold">Content status</h3>

          <div className="mt-5 space-y-4">
            {statuses.map(([name, value]) => (
              <div key={name}>
                <div className="mb-1 flex justify-between text-[10px]">
                  <span>{name}</span>
                  <b>{value}</b>
                </div>

                <div className="h-2 rounded-full bg-slate-100">
                  <div
                    className="h-2 rounded-full bg-indigo-500"
                    style={{
                      width: `${
                        contents.length
                          ? Math.max(8, (value / contents.length) * 100)
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-extrabold">Lead distribution</h3>

          <div className="mt-5 space-y-4">
            {leadStatuses.map((s) => {
              const value = leads.filter((x) => x.status === s).length;

              return (
                <div key={s}>
                  <div className="mb-1 flex justify-between text-[10px]">
                    <span>{s}</span>
                    <b>{value}</b>
                  </div>

                  <div className="h-2 rounded-full bg-slate-100">
                    <div
                      className="h-2 rounded-full bg-violet-500"
                      style={{
                        width: `${
                          leads.length
                            ? Math.max(8, (value / leads.length) * 100)
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}

function SettingsView({ brand }: { brand: BrandProfile }) {
  const [subscription, setSubscription] = useState<{ plan?: string; billing_interval?: string; status?: string; expiry_date?: string } | null>(null);
  const [transactions, setTransactions] = useState<Array<{ tx_ref: string; plan_id?: string; currency?: string; amount?: number | string; status?: string }>>([]);
  const [billingLoading, setBillingLoading] = useState(true);
  const [billingError, setBillingError] = useState("");
  const [billingMessage, setBillingMessage] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/billing/subscription")
      .then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.error || "Could not load billing data."); if (active) { setSubscription(data.subscription || null); setTransactions(data.transactions || []); } })
      .catch((caught) => { if (active) setBillingError(caught instanceof Error ? caught.message : "Could not load billing data."); })
      .finally(() => { if (active) setBillingLoading(false); });
    return () => { active = false; };
  }, []);

  async function cancelSubscription() {
    setBillingError(""); setBillingMessage("");
    const response = await fetch("/api/billing/subscription", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cancel: true }) });
    const data = await response.json();
    if (!response.ok) { setBillingError(data.error || "Cancellation failed."); return; }
    setBillingMessage(data.message || "Subscription cancelled.");
    const refresh = await fetch("/api/billing/subscription");
    const refreshed = await refresh.json();
    setSubscription(refreshed.subscription || null); setTransactions(refreshed.transactions || []);
  }

  return (
    <>
      <Title title="Settings" subtitle="Workspace, billing, and integration status." />
      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-extrabold">Workspace</h3>
          <div className="mt-4 space-y-3 text-xs"><div className="flex justify-between"><span className="text-slate-500">Brand</span><b>{brand.businessName}</b></div><div className="flex justify-between"><span className="text-slate-500">Persistence</span><b className="text-emerald-600">Database</b></div></div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-extrabold">Subscription</h3>
          {billingLoading ? <p className="mt-4 text-xs text-slate-400">Loading billing status...</p> : subscription ? <div className="mt-4 space-y-3 text-xs"><div className="flex justify-between"><span className="text-slate-500">Plan</span><b>{String(subscription.plan)} · {String(subscription.billing_interval)}</b></div><div className="flex justify-between"><span className="text-slate-500">Status</span><b>{String(subscription.status)}</b></div>{subscription.expiry_date && <div className="flex justify-between"><span className="text-slate-500">Expires</span><b>{new Date(String(subscription.expiry_date)).toLocaleDateString()}</b></div>}<button onClick={cancelSubscription} className="mt-2 w-full rounded-xl border border-red-200 py-3 text-xs font-bold text-red-600">Cancel subscription</button></div> : <><p className="mt-4 text-xs text-slate-400">No active subscription record.</p><a href="/pricing" className="mt-3 block rounded-xl bg-indigo-600 py-3 text-center text-xs font-bold text-white">View plans</a></>}
          {billingError && <p className="mt-3 text-xs text-red-600">{billingError}</p>}{billingMessage && <p className="mt-3 text-xs text-emerald-600">{billingMessage}</p>}
        </div>
      </div>
      <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5"><h3 className="text-sm font-extrabold">Payment history</h3><div className="mt-4 space-y-3">{transactions.length ? transactions.map((transaction) => <div key={String(transaction.tx_ref)} className="flex justify-between rounded-xl border border-slate-100 p-3 text-xs"><div><b>{String(transaction.plan_id)}</b><p className="mt-1 text-[10px] text-slate-400">{String(transaction.tx_ref)}</p></div><div className="text-right"><b>{String(transaction.currency)} {String(transaction.amount)}</b><p className="mt-1 text-[10px] text-slate-400">{String(transaction.status)}</p></div></div>) : <p className="text-xs text-slate-400">No payment records.</p>}</div></div>
    </>
  );
}

function DailyBriefView({ contents, campaigns, leads, setView }: { contents: MarketingContent[]; campaigns: Campaign[]; leads: Lead[]; setView: (view: View) => void }) {
  const today = new Date().toISOString().slice(0, 10);
  const scheduled = contents.filter((item) => item.status === "scheduled" || item.date === today);
  const qualified = leads.filter((lead) => lead.status === "Qualified" || lead.status === "New").slice(0, 5);
  const actions = [scheduled.length ? `Review ${scheduled.length} scheduled or due content item(s).` : "Create this week's priority content.", qualified.length ? `Follow up with ${qualified.length} promising lead(s).` : "Add or qualify manual leads.", campaigns.length ? "Review saved campaign progress when actual channel data is connected." : "Create a first 30-day campaign."];
  return <><Title title="Daily Marketing Brief" subtitle="Actual workspace signals and approved next actions."/><div className="grid gap-4 md:grid-cols-3"><div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs text-slate-500">Content to review</p><p className="mt-3 text-3xl font-extrabold">{scheduled.length}</p></div><div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs text-slate-500">Promising leads</p><p className="mt-3 text-3xl font-extrabold">{qualified.length}</p></div><div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs text-slate-500">Saved campaigns</p><p className="mt-3 text-3xl font-extrabold">{campaigns.length}</p></div></div><div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5"><h3 className="text-sm font-extrabold">Today&apos;s work</h3><div className="mt-4 space-y-3">{actions.map((action) => <div key={action} className="rounded-xl border border-slate-100 p-3 text-xs text-slate-600">{action}</div>)}</div><button onClick={() => setView("Leads")} className="mt-4 rounded-xl border border-slate-200 px-4 py-3 text-xs font-bold">Open lead pipeline</button></div></>;
}

function AssistantView({ brand, contents, campaigns, leads }: { brand: BrandProfile; contents: MarketingContent[]; campaigns: Campaign[]; leads: Lead[] }) {
  const [instruction, setInstruction] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  async function run() {
    if (!instruction.trim()) return;
    setLoading(true); setError("");
    try {
      const context = JSON.stringify({ brand, records: { contents: contents.length, campaigns: campaigns.length, leads: leads.length, qualified: leads.filter((lead) => lead.status === "Qualified").length } });
      setResponse(await generate(`Act as a NYTECH marketing operations agent. Actual workspace context: ${context}. Instruction: ${instruction}. If an action publishes, sends, spends, or discovers externally, request approval and do not claim completion.`, "assistant"));
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Assistant request failed."); }
    finally { setLoading(false); }
  }
  return <><Title title="AI Marketing Assistant" subtitle="Request plans or reports from actual workspace context."/><div className="grid gap-5 lg:grid-cols-[.75fr_1.25fr]"><div className="rounded-2xl border border-slate-200 bg-white p-5"><label className="mb-2 block text-[10px] font-bold">Instruction</label><textarea className={`${input} h-44`} value={instruction} onChange={(event) => setInstruction(event.target.value)} placeholder="Prepare a 30-day campaign, inspect lead priorities, or summarize workspace activity..."/><button disabled={loading || !instruction.trim()} onClick={run} className="mt-4 w-full rounded-xl bg-indigo-600 py-3.5 text-xs font-bold text-white">{loading ? "Working..." : "Ask the agent"}</button>{error && <p className="mt-3 text-xs text-red-600">{error}</p>}</div><div className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="mb-4 text-sm font-extrabold">Agent response</h3>{loading ? <p className="text-xs text-indigo-600">Analyzing workspace...</p> : response ? <pre className="max-h-[540px] overflow-auto whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-xs leading-6">{response}</pre> : <Empty text="The agent will provide an evidence-based plan or approval request."/>}</div></div></>;
}

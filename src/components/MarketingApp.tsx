"use client";

import { useMemo, useState } from "react";
import {
  LayoutDashboard, Sparkles, Megaphone, Repeat2, Hash, CalendarDays,
  BadgeCheck, Users, BarChart3, Settings, Bell, Search, Menu, X,
  Plus, Copy, Trash2, Save, WandSparkles, ChevronRight, ArrowUpRight
} from "lucide-react";
import type { BrandProfile, Campaign, Lead, MarketingContent } from "@/lib/types";
import { defaultBrand, getBrand, getCampaigns, getContents, getLeads, setBrand, setCampaigns, setContents, setLeads } from "@/lib/storage";

const nav = [
  ["Dashboard", LayoutDashboard], ["AI Content Studio", Sparkles], ["Campaign Generator", Megaphone],
  ["Content Repurposing", Repeat2], ["Hashtag Generator", Hash], ["Content Calendar", CalendarDays],
  ["Brand Voice", BadgeCheck], ["Lead Management", Users], ["Analytics", BarChart3], ["Settings", Settings]
] as const;

const platforms = ["Facebook", "Instagram", "LinkedIn", "X (Twitter)", "TikTok", "WhatsApp Business"];
const contentTypes = ["Promotional post", "Educational post", "Product description", "Sales copy", "Caption", "Advertising copy", "Brand awareness", "Call to action", "Campaign idea"];

async function generate(prompt: string, operation = "content") {
  const res = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt, operation }) });
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.error || "Generation failed.");
  return data.result as string;
}

export default function MarketingApp() {
  const [active, setActive] = useState("Dashboard");
  const [mobile, setMobile] = useState(false);
  const [toast, setToast] = useState("");
  const [contents, setContentsState] = useState<MarketingContent[]>(() => getContents());
  const [campaigns, setCampaignsState] = useState<Campaign[]>(() => getCampaigns());
  const [leads, setLeadsState] = useState<Lead[]>(() => getLeads());
  const [brand, setBrandState] = useState<BrandProfile>(() => getBrand());

  function notify(message: string) { setToast(message); window.setTimeout(() => setToast(""), 2600); }

  const saveContents = (items: MarketingContent[]) => { setContents(items); setContentsState(items); };
  const saveCampaigns = (items: Campaign[]) => { setCampaigns(items); setCampaignsState(items); };
  const saveLeads = (items: Lead[]) => { setLeads(items); setLeadsState(items); };
  const saveBrand = (value: BrandProfile) => { setBrand(value); setBrandState(value); notify("Brand voice saved."); };

  const counts = useMemo(() => ({
    all: contents.length,
    scheduled: contents.filter(x => x.status === "scheduled").length,
    published: contents.filter(x => x.status === "published").length,
    drafts: contents.filter(x => x.status === "draft").length,
  }), [contents]);

  return (
    <main className="min-h-screen bg-[#f6f7fb] text-slate-900">
      {mobile && <button aria-label="Close navigation overlay" className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden" onClick={() => setMobile(false)} />}
      <div className="flex min-h-screen">
        <aside className={`fixed inset-y-0 left-0 z-50 flex w-[250px] flex-col border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0 ${mobile ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="flex h-[76px] items-center justify-between px-5">
            <button onClick={() => setActive("Dashboard")} className="flex items-center gap-3 text-left">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white"><Sparkles size={20} /></div>
              <div><p className="text-sm font-extrabold">NYTECH<span className="text-indigo-600">.</span></p><p className="text-[9px] font-bold uppercase tracking-[1.8px] text-slate-400">AI Marketing Agent</p></div>
            </button>
            <button className="p-2 lg:hidden" onClick={() => setMobile(false)} aria-label="Close menu"><X size={19} /></button>
          </div>
          <nav className="flex-1 space-y-1 px-3 py-5">
            {nav.map(([name, Icon]) => (
              <button key={name} onClick={() => { setActive(name); setMobile(false); }} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${active === name ? "bg-indigo-50 text-indigo-700" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`}>
                <Icon size={17} />{name}{name === "AI Content Studio" && <span className="ml-auto rounded-md bg-violet-100 px-1.5 py-0.5 text-[8px] text-violet-700">AI</span>}
              </button>
            ))}
          </nav>
          <div className="m-3 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-800 p-4 text-white"><WandSparkles size={18} /><p className="mt-3 text-xs font-bold">NYTECH Marketing Suite</p><p className="mt-1 text-[10px] leading-5 text-indigo-100">Local workspace mode. Supabase credentials are not required for local drafts.</p></div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur lg:px-8">
            <div className="flex items-center gap-3"><button className="rounded-lg p-2 lg:hidden" onClick={() => setMobile(true)} aria-label="Open menu"><Menu size={20} /></button><div><h1 className="text-base font-extrabold">{active}</h1><p className="hidden text-[10px] text-slate-400 sm:block">NYTECH AI Marketing Workspace</p></div></div>
            <div className="flex items-center gap-2"><div className="hidden items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-[10px] text-slate-400 md:flex"><Search size={14} />Search workspace</div><button className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500" aria-label="Notifications"><Bell size={17} /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-indigo-600" /></button><div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">NY</div></div>
          </header>

          <div className="mx-auto max-w-[1450px] p-4 sm:p-6 lg:p-8">
            {active === "Dashboard" && <Dashboard brand={brand} counts={counts} contents={contents} leads={leads} setActive={setActive} />}
            {active === "AI Content Studio" && <ContentStudio brand={brand} onSave={(item) => saveContents([item, ...contents])} notify={notify} />}
            {active === "Campaign Generator" && <CampaignGenerator brand={brand} campaigns={campaigns} onSave={(item) => saveCampaigns([item, ...campaigns])} />}
            {active === "Content Repurposing" && <RepurposeTool />}
            {active === "Hashtag Generator" && <HashtagTool />}
            {active === "Content Calendar" && <CalendarView contents={contents} onChange={saveContents} notify={notify} />}
            {active === "Brand Voice" && <BrandVoice brand={brand} onSave={saveBrand} />}
            {active === "Lead Management" && <LeadManager leads={leads} onChange={saveLeads} notify={notify} />}
            {active === "Analytics" && <Analytics contents={contents} campaigns={campaigns} leads={leads} />}
            {active === "Settings" && <SettingsView brand={brand} />}
          </div>
        </section>
      </div>
      {toast && <div className="fixed bottom-5 right-5 z-[70] rounded-xl bg-slate-900 px-4 py-3 text-xs font-semibold text-white shadow-xl">{toast}</div>}
    </main>
  );
}

function PageTitle({ title, subtitle, action }: { title: string; subtitle: string; action?: React.ReactNode }) {
  return <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h2 className="text-2xl font-extrabold tracking-tight">{title}</h2><p className="mt-1 text-xs text-slate-500">{subtitle}</p></div>{action}</div>;
}

function Dashboard({ brand, counts, contents, leads, setActive }: { brand: BrandProfile; counts: Record<string, number>; contents: MarketingContent[]; leads: Lead[]; setActive: (value: string) => void }) {
  const stats = [{ label: "Total generated", value: counts.all, icon: Sparkles }, { label: "Scheduled posts", value: counts.scheduled, icon: CalendarDays }, { label: "Published posts", value: counts.published, icon: ArrowUpRight }, { label: "Drafts", value: counts.drafts, icon: Save }];
  const platformCounts = platforms.map(p => ({ p, n: contents.filter(x => x.platform === p).length })).filter(x => x.n > 0);
  return <>
    <PageTitle title={`Welcome, ${brand.businessName}`} subtitle="Here is your real workspace activity." action={<button onClick={() => setActive("AI Content Studio")} className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-xs font-bold text-white"><Plus size={16} />Create content</button>} />
    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map(({ label, value, icon: Icon }) => <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center justify-between"><p className="text-xs font-semibold text-slate-500">{label}</p><div className="rounded-lg bg-indigo-50 p-2 text-indigo-600"><Icon size={16} /></div></div><p className="mt-4 text-3xl font-extrabold">{value}</p></div>)}</div>
    <div className="grid gap-5 xl:grid-cols-[1.4fr_.6fr]"><div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="mb-5 flex items-center justify-between"><div><h3 className="text-sm font-extrabold">Recent activity</h3><p className="mt-1 text-[10px] text-slate-400">From this browser workspace</p></div><button onClick={() => setActive("Content Calendar")} className="text-[10px] font-bold text-indigo-600">View calendar</button></div>{contents.length ? <div className="space-y-3">{contents.slice(0,5).map(x => <div key={x.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3"><div><p className="text-xs font-bold">{x.title}</p><p className="mt-1 text-[10px] text-slate-400">{x.platform} Ã‚Â· {x.status}</p></div><ChevronRight size={16} className="text-slate-300" /></div>)}</div> : <Empty text="No content yet. Generate your first marketing post." />}</div>
      <div className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="text-sm font-extrabold">Platform distribution</h3><div className="mt-5 space-y-4">{platformCounts.length ? platformCounts.map(x => <div key={x.p}><div className="mb-1 flex justify-between text-[10px]"><span className="font-semibold text-slate-600">{x.p}</span><span>{x.n}</span></div><div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-indigo-500" style={{ width: `${Math.max(12, x.n / contents.length * 100)}%` }} /></div></div>) : <p className="text-xs text-slate-400">Distribution appears after content is saved.</p>}</div></div>
    </div>
    <div className="mt-5 grid gap-5 md:grid-cols-3"><Quick title="Create content" text="Build a platform-ready post" target="AI Content Studio" setActive={setActive} /><Quick title="Plan campaign" text="Generate a complete strategy" target="Campaign Generator" setActive={setActive} /><Quick title="Manage leads" text={`${leads.length} lead${leads.length === 1 ? "" : "s"} in your CRM`} target="Lead Management" setActive={setActive} /></div>
  </>;
}

function Quick({ title, text, target, setActive }: { title: string; text: string; target: string; setActive: (v:string)=>void }) { return <button onClick={() => setActive(target)} className="rounded-2xl border border-slate-200 bg-white p-5 text-left hover:border-indigo-200"><div className="flex items-center justify-between"><div><p className="text-xs font-extrabold">{title}</p><p className="mt-1 text-[10px] text-slate-400">{text}</p></div><ChevronRight size={16} className="text-indigo-500" /></div></button>; }

function Empty({ text }: { text: string }) { return <div className="rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center text-xs text-slate-400">{text}</div>; }

function Field({ label, children, wide=false }: { label: string; children: React.ReactNode; wide?: boolean }) { return <div className={wide ? "sm:col-span-2" : ""}><label className="mb-2 block text-[10px] font-bold text-slate-600">{label}</label>{children}</div>; }
const inputClass = "w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-xs outline-none focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100";

function ContentStudio({ brand, onSave, notify }: { brand: BrandProfile; onSave: (item: MarketingContent)=>void; notify:(m:string)=>void }) {
  const [form, setForm] = useState({ business: brand.businessName, description: brand.description, industry: brand.industry, product: brand.products, audience: brand.targetAudience, platform: "Instagram", type: "Promotional post", objectives: "Increase awareness", tone: brand.tone, language: brand.language });
  const [output, setOutput] = useState(""); const [loading, setLoading] = useState(false); const [error, setError] = useState("");
  const set = (key:string, value:string) => setForm(x => ({...x,[key]:value}));
  async function run(regenerate=false) { setLoading(true); setError(""); try { const prompt=`Act as a senior marketing copywriter. Generate ready-to-use ${form.type} in ${form.language}.\nBusiness: ${form.business}\nDescription: ${form.description}\nIndustry: ${form.industry}\nProduct/service: ${form.product}\nTarget audience: ${form.audience}\nPlatform: ${form.platform}\nMarketing objective: ${form.objectives}\nTone: ${form.tone}\n${regenerate ? "Create a distinctly different fresh variation." : ""}\nInclude: attention-grabbing headline, main marketing copy, 5-10 relevant hashtags, call to action, and a suggested image concept. Do not invent prices, statistics, testimonials, or achievements. Return structured, polished copy.`; setOutput(await generate(prompt)); } catch(e){setError(e instanceof Error?e.message:"Generation failed.");} finally{setLoading(false);} }
  async function copy() { await navigator.clipboard.writeText(output); notify("Content copied."); }
  function save(status:"draft"|"scheduled"="draft") { if(!output) return; onSave({ id: crypto.randomUUID(), title: `${form.type} Ã‚Â· ${form.platform}`, body:output, platform:form.platform, status, date:new Date().toISOString().slice(0,10), createdAt:new Date().toISOString() }); notify(status === "draft" ? "Saved as draft." : "Added to calendar."); }
  return <><PageTitle title="AI Content Studio" subtitle="Create polished, platform-specific marketing copy." />
    <div className="grid gap-5 xl:grid-cols-[.9fr_1.1fr]"><div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="grid gap-4 sm:grid-cols-2">
      {[["business","Business name"],["description","Business description"],["industry","Industry"],["product","Product or service"],["audience","Target audience"]].map(([key,label]) => <Field key={key} label={label} wide={key=== "description" || key=== "audience"}><input className={inputClass} value={(form as unknown as Record<string,string>)[key]} onChange={e=>set(key,e.target.value)} /></Field>)}
      <Field label="Platform"><select className={inputClass} value={form.platform} onChange={e=>set("platform",e.target.value)}>{platforms.map(x=><option key={x}>{x}</option>)}</select></Field><Field label="Content type"><select className={inputClass} value={form.type} onChange={e=>set("type",e.target.value)}>{contentTypes.map(x=><option key={x}>{x}</option>)}</select></Field>
      <Field label="Marketing objective"><select className={inputClass} value={form.objectives} onChange={e=>set("objectives",e.target.value)}>{["Increase awareness","Generate leads","Drive sales","Educate audience","Build trust","Promote launch"].map(x=><option key={x}>{x}</option>)}</select></Field><Field label="Tone"><select className={inputClass} value={form.tone} onChange={e=>set("tone",e.target.value)}>{["Professional","Friendly","Persuasive","Creative","Formal","Conversational"].map(x=><option key={x}>{x}</option>)}</select></Field>
      <Field label="Language"><select className={inputClass} value={form.language} onChange={e=>set("language",e.target.value)}>{["English","Arabic","French","Hausa","Igbo","Yoruba"].map(x=><option key={x}>{x}</option>)}</select></Field>
    </div><button disabled={loading || !form.business.trim()} onClick={()=>run()} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-xs font-bold text-white disabled:opacity-40"><WandSparkles size={16}/>{loading?"Generating...":"Generate content"}</button>{error&&<p className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>}</div>
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <div><h3 className="text-sm font-extrabold">Generated content</h3><p className="mt-1 text-[10px] text-slate-400">Review before saving or scheduling.</p></div>
          {output && <div className="flex gap-2"><button onClick={() => run(true)} className="rounded-lg border p-2" title="Regenerate"><Repeat2 size={14}/></button><button onClick={copy} className="rounded-lg border p-2" title="Copy"><Copy size={14}/></button></div>}
        </div>
        {loading ? <div className="flex h-72 items-center justify-center text-xs text-indigo-600">Gemini is writing your content...</div> : output ? <>
          <pre className="max-h-[520px] overflow-auto whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-xs leading-6 text-slate-700">{output}</pre>
          <div className="mt-3 flex gap-2"><button onClick={() => save("draft")} className="flex flex-1 items-center justify-center gap-2 rounded-xl border py-3 text-xs font-bold"><Save size={14}/>Save draft</button><button onClick={() => save("scheduled")} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-xs font-bold text-white"><CalendarDays size={14}/>Add to calendar</button></div>
        </> : <Empty text="Your generated marketing copy will appear here." />}
      </div>
    </div></>;
}

function CampaignGenerator({ brand, campaigns, onSave }: { brand: BrandProfile; campaigns: Campaign[]; onSave:(v:Campaign)=>void }) {
  const [form,setForm]=useState({name:"",product:"",audience:"",objective:"Increase awareness",duration:"30 days",platforms:["Facebook","Instagram"],budget:""});
  const [output,setOutput]=useState(""); const [loading,setLoading]=useState(false); const [error,setError]=useState("");
  async function run(){setLoading(true);setError("");try{const prompt=`Create a complete marketing campaign for ${brand.businessName}. Campaign name: ${form.name||"Untitled campaign"}. Product/service: ${form.product}. Target audience: ${form.audience||brand.targetAudience}. Objective: ${form.objective}. Duration: ${form.duration}. Platforms: ${form.platforms.join(", ")}. Budget: ${form.budget||"not specified"}. Include strategy, content ideas, posting schedule, marketing messages, CTAs, hashtags, and measurable internal KPIs. Clearly label any social platform metrics that require native analytics. Do not invent results.`;setOutput(await generate(prompt,"campaign"));}catch(e){setError(e instanceof Error?e.message:"Generation failed.");}finally{setLoading(false)}}
  function save(){if(!output)return;onSave({id:crypto.randomUUID(),name:form.name||"Untitled campaign",objective:form.objective,platforms:form.platforms,duration:form.duration,output,createdAt:new Date().toISOString()});setOutput("");}
  return <><PageTitle title="Campaign Generator" subtitle="Generate a complete, structured marketing campaign."/><div className="grid gap-5 xl:grid-cols-[.75fr_1.25fr]"><div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="space-y-4"><Field label="Campaign name"><input className={inputClass} value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Q1 Brand Launch"/></Field><Field label="Product or service"><textarea className={`${inputClass} h-20 resize-none`} value={form.product} onChange={e=>setForm({...form,product:e.target.value})} /></Field><Field label="Target audience"><input className={inputClass} value={form.audience} onChange={e=>setForm({...form,audience:e.target.value})} /></Field><div className="grid grid-cols-2 gap-3"><Field label="Objective"><select className={inputClass} value={form.objective} onChange={e=>setForm({...form,objective:e.target.value})}><option>Increase awareness</option><option>Generate leads</option><option>Drive sales</option><option>Build trust</option></select></Field><Field label="Duration"><select className={inputClass} value={form.duration} onChange={e=>setForm({...form,duration:e.target.value})}><option>7 days</option><option>14 days</option><option>30 days</option><option>90 days</option></select></Field></div><Field label="Marketing budget (optional)"><input className={inputClass} value={form.budget} onChange={e=>setForm({...form,budget:e.target.value})} placeholder="Enter your available budget"/></Field><Field label="Preferred platforms"><div className="flex flex-wrap gap-2">{platforms.map(p=><button key={p} onClick={()=>setForm({...form,platforms:form.platforms.includes(p)?form.platforms.filter(x=>x!==p):[...form.platforms,p]})} className={`rounded-lg border px-2.5 py-2 text-[10px] font-semibold ${form.platforms.includes(p)?"border-indigo-300 bg-indigo-50 text-indigo-700":"text-slate-500"}`}>{p}</button>)}</div></Field></div><button disabled={loading||!form.product.trim()} onClick={run} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-xs font-bold text-white disabled:opacity-40"><WandSparkles size={15}/>{loading?"Building campaign...":"Generate campaign"}</button>{error&&<p className="mt-3 text-xs text-red-600">{error}</p>}</div><div className="rounded-2xl border border-slate-200 bg-white p-5">{output?<><pre className="max-h-[610px] overflow-auto whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-xs leading-6">{output}</pre><button onClick={save} className="mt-3 w-full rounded-xl bg-slate-900 py-3 text-xs font-bold text-white">Save campaign</button></>:<Empty text={campaigns.length?`${campaigns.length} saved campaign${campaigns.length===1?"":"s"}. Generate another strategy.`:"Your campaign strategy will appear here."}/>}</div></div></>;
}

function RepurposeTool(){const [source,setSource]=useState("");const [target,setTarget]=useState("Instagram captions");const [output,setOutput]=useState("");const [loading,setLoading]=useState(false);const [error,setError]=useState("");async function run(){setLoading(true);setError("");try{setOutput(await generate(`Repurpose the following source content into 5 high-quality ${target}. Preserve factual meaning and add a strong CTA and relevant hashtags. Source: ${source}`,"repurpose"));}catch(e){setError(e instanceof Error?e.message:"Repurposing failed.");}finally{setLoading(false)}}return <><PageTitle title="Content Repurposing" subtitle="Transform existing copy for different channels."/><div className="grid gap-5 lg:grid-cols-2"><div className="rounded-2xl border border-slate-200 bg-white p-5"><Field label="Original content"><textarea className={`${inputClass} h-52 resize-none`} value={source} onChange={e=>setSource(e.target.value)} placeholder="Paste a blog post, article, product description or social post..."/></Field><Field label="Convert to"><select className={inputClass} value={target} onChange={e=>setTarget(e.target.value)}><option>Instagram captions</option><option>Facebook posts</option><option>LinkedIn posts</option><option>WhatsApp marketing messages</option><option>Short social posts</option></select></Field><button disabled={loading||source.length<20} onClick={run} className="mt-4 w-full rounded-xl bg-indigo-600 py-3 text-xs font-bold text-white disabled:opacity-40">{loading?"Repurposing...":"Transform content"}</button>{error&&<p className="mt-3 text-xs text-red-600">{error}</p>}</div><div className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="mb-4 text-sm font-extrabold">Repurposed result</h3>{output?<pre className="max-h-[550px] overflow-auto whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-xs leading-6">{output}</pre>:<Empty text="Choose a format and paste source content to begin."/>}</div></div></>;
}

function HashtagTool(){const [form,setForm]=useState({industry:"Technology",product:"",audience:"",platform:"Instagram",objective:"Increase awareness"});const [output,setOutput]=useState("");const [loading,setLoading]=useState(false);async function run(){setLoading(true);try{setOutput(await generate(`Generate a balanced hashtag set for Industry: ${form.industry}; Product: ${form.product}; Audience: ${form.audience}; Platform: ${form.platform}; Objective: ${form.objective}. Return 5 broad, 5 niche, 5 campaign-specific and 5 brand-safe hashtags. Explain where to use each group.`,"hashtags"));}finally{setLoading(false)}}return <><PageTitle title="Hashtag Generator" subtitle="Create relevant, platform-aware hashtag groups."/><div className="grid gap-5 lg:grid-cols-2"><div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="grid gap-4 sm:grid-cols-2"><Field label="Industry"><input className={inputClass} value={form.industry} onChange={e=>setForm({...form,industry:e.target.value})}/></Field><Field label="Product"><input className={inputClass} value={form.product} onChange={e=>setForm({...form,product:e.target.value})}/></Field><Field label="Target audience"><input className={inputClass} value={form.audience} onChange={e=>setForm({...form,audience:e.target.value})}/></Field><Field label="Platform"><select className={inputClass} value={form.platform} onChange={e=>setForm({...form,platform:e.target.value})}>{platforms.map(p=><option key={p}>{p}</option>)}</select></Field><Field label="Campaign objective" wide><select className={inputClass} value={form.objective} onChange={e=>setForm({...form,objective:e.target.value})}><option>Increase awareness</option><option>Generate leads</option><option>Drive sales</option><option>Build community</option></select></Field></div><button disabled={loading} onClick={run} className="mt-5 w-full rounded-xl bg-indigo-600 py-3 text-xs font-bold text-white">{loading?"Generating hashtags...":"Generate hashtags"}</button></div><div className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="mb-4 text-sm font-extrabold">Recommended hashtags</h3>{output?<pre className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-xs leading-6">{output}</pre>:<Empty text="Your grouped hashtags will appear here."/>}</div></div></>;
}

function CalendarView({contents,onChange,notify}:{contents:MarketingContent[];onChange:(v:MarketingContent[])=>void;notify:(m:string)=>void}){const [platform,setPlatform]=useState("All");const [status,setStatus]=useState("all");const [month,setMonth]=useState(new Date().toISOString().slice(0,7));const filtered=contents.filter(x=>(platform==="All"||x.platform===platform)&&(status==="all"||x.status===status)&&x.date.startsWith(month));function remove(id:string){onChange(contents.filter(x=>x.id!==id));notify("Content deleted.")}function editDate(id:string,date:string){onChange(contents.map(x=>x.id===id?{...x,date,status:"scheduled"}:x));notify("Publishing date updated.")}return <><PageTitle title="Content Calendar" subtitle="Plan drafts and scheduled content. Automatic publishing is not enabled."/><div className="mb-5 flex flex-wrap gap-3"><input type="month" className={inputClass+" max-w-[170px]"} value={month} onChange={e=>setMonth(e.target.value)}/><select className={inputClass+" max-w-[160px]"} value={platform} onChange={e=>setPlatform(e.target.value)}><option>All</option>{platforms.map(p=><option key={p}>{p}</option>)}</select><select className={inputClass+" max-w-[150px]"} value={status} onChange={e=>setStatus(e.target.value)}><option value="all">All statuses</option><option value="draft">Draft</option><option value="scheduled">Scheduled</option><option value="published">Published</option></select></div><div className="rounded-2xl border border-slate-200 bg-white"><div className="grid grid-cols-7 border-b border-slate-100 text-center text-[9px] font-bold uppercase text-slate-400">{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d=><div key={d} className="py-3">{d}</div>)}</div>{filtered.length?<div className="divide-y">{filtered.map(x=><div key={x.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-bold">{x.title}</p><p className="mt-1 text-[10px] text-slate-400">{x.platform} Ã‚Â· <span className="capitalize">{x.status}</span></p></div><div className="flex items-center gap-2"><input type="date" className="rounded-lg border px-2 py-2 text-[10px]" value={x.date} onChange={e=>editDate(x.id,e.target.value)}/><button onClick={()=>remove(x.id)} className="rounded-lg p-2 text-red-500 hover:bg-red-50" aria-label="Delete content"><Trash2 size={15}/></button></div></div>)}</div>:<div className="p-6"><Empty text="No content matches this month and filter."/></div>}</div></>}

function BrandVoice({brand,onSave}:{brand:BrandProfile;onSave:(v:BrandProfile)=>void}){const [form,setForm]=useState(brand);const set=(key:keyof BrandProfile,value:string)=>setForm({...form,[key]:value});return <><PageTitle title="Brand Voice" subtitle="Save reusable brand context for better generations."/><div className="max-w-4xl rounded-2xl border border-slate-200 bg-white p-5"><div className="grid gap-4 sm:grid-cols-2">{([ ["businessName","Business name"],["description","Description"],["industry","Industry"],["targetAudience","Target audience"],["tone","Preferred tone"],["personality","Brand personality"],["language","Preferred language"],["products","Products and services"]] as [keyof BrandProfile,string][]).map(([key,label])=><Field key={key} label={label} wide={key=== "description"||key=== "products"||key=== "personality"}><textarea className={`${inputClass} ${key=== "description"||key=== "products"||key=== "personality"?"h-20":""} resize-none`} value={typeof form[key] === "string" ? form[key] : ""} onChange={e=>set(key,e.target.value)} /></Field>)}</div><button onClick={()=>onSave(form)} className="mt-5 flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-xs font-bold text-white"><Save size={15}/>Save brand voice</button></div></>}

function LeadManager({leads,onChange,notify}:{leads:Lead[];onChange:(v:Lead[])=>void;notify:(m:string)=>void}){const empty={name:"",email:"",phone:"",company:"",source:"",status:"New" as Lead["status"],notes:""};const [form,setForm]=useState(empty);const [search,setSearch]=useState("");const [filter,setFilter]=useState("All");function add(){if(!form.name.trim())return;onChange([{id:crypto.randomUUID(),...form,createdAt:new Date().toISOString()},...leads]);setForm(empty);notify("Lead added.")}function remove(id:string){onChange(leads.filter(x=>x.id!==id));notify("Lead deleted.")}const filtered=leads.filter(x=>(filter=== "All"||x.status===filter)&&`${x.name} ${x.company} ${x.email}`.toLowerCase().includes(search.toLowerCase()));return <><PageTitle title="Lead Management" subtitle="Maintain a private, local CRM list."/><div className="grid gap-5 xl:grid-cols-[.7fr_1.3fr]"><div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="grid gap-3 sm:grid-cols-2"><Field label="Name"><input className={inputClass} value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></Field><Field label="Company"><input className={inputClass} value={form.company} onChange={e=>setForm({...form,company:e.target.value})}/></Field><Field label="Email"><input type="email" className={inputClass} value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></Field><Field label="Phone"><input className={inputClass} value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></Field><Field label="Lead source"><input className={inputClass} value={form.source} onChange={e=>setForm({...form,source:e.target.value})} placeholder="Referral, website, event..."/></Field><Field label="Status"><select className={inputClass} value={form.status} onChange={e=>setForm({...form,status:e.target.value as Lead["status"]})}>{["New","Contacted","Qualified","Converted","Lost"].map(s=><option key={s}>{s}</option>)}</select></Field><Field label="Notes" wide><textarea className={`${inputClass} h-20 resize-none`} value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/></Field></div><button onClick={add} className="mt-4 w-full rounded-xl bg-indigo-600 py-3 text-xs font-bold text-white">Add lead</button></div><div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="mb-4 flex gap-2"><input className={inputClass} placeholder="Search leads" value={search} onChange={e=>setSearch(e.target.value)}/><select className={inputClass+" max-w-[130px]"} value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option>{["New","Contacted","Qualified","Converted","Lost"].map(s=><option key={s}>{s}</option>)}</select></div>{filtered.length?<div className="space-y-3">{filtered.map(l=><div key={l.id} className="flex items-start justify-between rounded-xl border border-slate-100 p-3"><div><p className="text-xs font-bold">{l.name} <span className="font-normal text-slate-400">Ã‚Â· {l.company}</span></p><p className="mt-1 text-[10px] text-slate-500">{l.email||l.phone||"No contact details"}</p><p className="mt-2 text-[10px] text-slate-400">{l.status} Ã‚Â· {l.source||"Unknown source"}</p></div><button onClick={()=>remove(l.id)} className="p-2 text-slate-400 hover:text-red-500" aria-label="Delete lead"><Trash2 size={14}/></button></div>)}</div>:<Empty text="No leads match this view."/>}</div></div></>}

function Analytics({contents,campaigns,leads}:{contents:MarketingContent[];campaigns:Campaign[];leads:Lead[]}){
  const status=[{n:"Drafts",v:contents.filter(x=>x.status=== "draft").length},{n:"Scheduled",v:contents.filter(x=>x.status=== "scheduled").length},{n:"Published",v:contents.filter(x=>x.status=== "published").length}];
  const monthly=Array.from({length:6},(_,i)=>{const d=new Date();d.setMonth(d.getMonth()-5+i);const key=d.toISOString().slice(0,7);return{label:d.toLocaleString("en",{month:"short"}),v:contents.filter(x=>x.createdAt.startsWith(key)).length}});
  return <>
    <PageTitle title="Analytics" subtitle="Internal workspace analytics only. Social engagement data is not invented."/>
    <div className="mb-5 grid gap-4 sm:grid-cols-3">
      <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs text-slate-500">Content generated</p><p className="mt-3 text-3xl font-extrabold">{contents.length}</p></div>
      <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs text-slate-500">Saved campaigns</p><p className="mt-3 text-3xl font-extrabold">{campaigns.length}</p></div>
      <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs text-slate-500">CRM leads</p><p className="mt-3 text-3xl font-extrabold">{leads.length}</p></div>
    </div>
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="text-sm font-extrabold">Content status</h3><div className="mt-5 space-y-4">{status.map(x=><div key={x.n}><div className="mb-1 flex justify-between text-[10px]"><span className="font-semibold text-slate-600">{x.n}</span><span>{x.v}</span></div><div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-indigo-500" style={{width:`${contents.length?Math.max(12,x.v/contents.length*100):0}%`}}/></div></div>)}</div></div>
      <div className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="text-sm font-extrabold">Monthly content activity</h3><div className="mt-8 flex h-32 items-end gap-3">{monthly.map(x=><div key={x.label} className="flex flex-1 flex-col items-center justify-end gap-2"><div className="w-full rounded-t-md bg-indigo-500" style={{height:`${Math.max(8,x.v*18)}px`}}/><span className="text-[9px] text-slate-400">{x.label}</span></div>)}</div></div>
    </div>
  </<>;
}

function SettingsView({brand}:{brand:BrandProfile}){
  return <>
    <PageTitle title="Settings" subtitle="Workspace configuration and integration status."/>
    <div className="grid gap-5 md:grid-cols-2">
      <div className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="text-sm font-extrabold">Workspace</h3><div className="mt-4 space-y-3 text-xs"><div className="flex justify-between"><span className="text-slate-500">Brand</span><span className="font-bold">{brand.businessName}</span></div><div className="flex justify-between"><span className="text-slate-500">Storage mode</span><span className="font-bold">Local browser</span></div></div></div>
      <div className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="text-sm font-extrabold">Integrations</h3><div className="mt-4 space-y-3 text-xs"><div className="flex justify-between"><span className="text-slate-500">Google Gemini</span><span className="font-bold text-emerald-600">Server configured when key is present</span></div><div className="flex justify-between"><span className="text-slate-500">Supabase</span><span className="font-bold text-amber-600">Optional: credentials required</span></div></div><p className="mt-5 text-[10px] leading-5 text-slate-400">Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, then run the included SQL schema for future authenticated persistence.</p></div>
    </div>
  </>;
}

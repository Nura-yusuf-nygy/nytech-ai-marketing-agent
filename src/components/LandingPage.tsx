"use client";

import Link from "next/link";
import { ArrowRight, Bot, CalendarDays, Megaphone, Sparkles, Users } from "lucide-react";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-950">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white"><Sparkles size={20}/></span>
          <span><b className="text-sm">NYTECH AI<span className="text-indigo-600">.</span></b><small className="block text-[9px] font-bold uppercase tracking-[1.7px] text-slate-400">AI Marketing Agent</small></span>
        </Link>
        <div className="flex items-center gap-2"><Link href="/pricing" className="hidden rounded-xl px-4 py-2.5 text-xs font-bold text-slate-600 sm:block">Pricing</Link><Link href="/auth" className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold">Sign in</Link><Link href="/auth?mode=register" className="rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white">Start free</Link></div>
      </header>

      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-12 lg:grid-cols-[1.08fr_.92fr] lg:px-8 lg:pb-24 lg:pt-20">
        <div><div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-2 text-[10px] font-bold uppercase tracking-[1.5px] text-indigo-700"><Bot size={14}/>Your AI marketing department</div><h1 className="max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">Turn business knowledge into <span className="text-indigo-600">consistent growth.</span></h1><p className="mt-6 max-w-2xl text-base leading-7 text-slate-600">NYTECH AI helps your company build its brand, create campaign-ready content, organize leads, plan schedules and identify the next best marketing action.</p><div className="mt-8 flex flex-col gap-3 sm:flex-row"><Link href="/auth?mode=register" className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-4 text-sm font-bold text-white">Create your workspace <ArrowRight size={17}/></Link><Link href="/pricing" className="flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm font-bold">View plans</Link></div><p className="mt-4 text-[10px] text-slate-400">Private database workspace · NytechAI-powered drafting · No simulated publishing</p></div>
        <div className="relative rounded-[28px] border border-slate-200 bg-white p-4 shadow-2xl shadow-indigo-100/50"><div className="rounded-2xl bg-slate-950 p-5 text-white"><div className="flex items-center justify-between"><div><p className="text-[10px] uppercase tracking-[1.5px] text-indigo-300">Daily marketing brief</p><p className="mt-2 text-lg font-bold">Good morning, NYTECH</p></div><span className="rounded-xl bg-white/10 p-3"><Sparkles size={18}/></span></div><div className="mt-6 grid grid-cols-3 gap-2">{[["Scheduled","4"],["Leads","12"],["Actions","3"]].map(([label,value])=><div key={label} className="rounded-xl bg-white/8 p-3"><p className="text-xl font-extrabold">{value}</p><p className="mt-1 text-[9px] text-slate-400">{label}</p></div>)}</div></div><div className="mt-3 grid gap-3 sm:grid-cols-2"><div className="rounded-2xl border border-slate-100 p-4"><p className="text-xs font-bold">30-day campaign</p><div className="mt-4 h-2 rounded-full bg-slate-100"><div className="h-2 w-3/5 rounded-full bg-indigo-500"/></div><p className="mt-3 text-[10px] text-slate-400">12 content items prepared</p></div><div className="rounded-2xl border border-slate-100 p-4"><p className="text-xs font-bold">Lead follow-ups</p><p className="mt-4 text-2xl font-extrabold text-indigo-600">5</p><p className="mt-1 text-[10px] text-slate-400">Promising conversations</p></div></div></div>
      </section>

      <section className="border-y border-slate-200 bg-white"><div className="mx-auto grid max-w-7xl gap-px bg-slate-200 sm:grid-cols-2 lg:grid-cols-4">{[
        { Icon: Megaphone, title: "Campaign planning", text: "Turn goals into channels, timelines and measurable targets." },
        { Icon: Sparkles, title: "AI content", text: "Create and edit platform-specific copy from your brand context." },
        { Icon: Users, title: "Lead CRM", text: "Organize prospects and prepare qualification and follow-up." },
        { Icon: CalendarDays, title: "Marketing calendar", text: "Connect drafts to a clear, reviewable publishing schedule." },
      ].map(({ Icon, title, text }) => <div key={title} className="bg-white p-6 lg:p-8"><Icon size={20} className="text-indigo-600"/><h2 className="mt-5 text-sm font-extrabold">{title}</h2><p className="mt-2 text-xs leading-5 text-slate-500">{text}</p></div>)}</div></section>

      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8"><div className="rounded-[28px] bg-slate-950 px-6 py-10 text-white sm:px-10"><div className="flex flex-col justify-between gap-8 md:flex-row md:items-center"><div><p className="text-[10px] font-bold uppercase tracking-[1.6px] text-indigo-300">Built for execution</p><h2 className="mt-3 max-w-xl text-3xl font-extrabold">From business profile to coordinated marketing work.</h2></div><Link href="/auth?mode=register" className="flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-xs font-bold text-slate-950">Register your company <ArrowRight size={16}/></Link></div></div></section>

      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
          <div className="grid gap-8 md:grid-cols-[.7fr_1.3fr]">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[1.6px] text-indigo-600">Contact NYTECH</p>
              <h2 className="mt-3 text-2xl font-extrabold">Talk with our team.</h2>
            </div>
            <div className="grid gap-3 text-xs sm:grid-cols-2">
              <a href="mailto:info@nytechai.com.ng" className="rounded-xl border border-slate-200 p-4 font-bold text-slate-700"><span className="block text-[10px] text-slate-400">Primary email</span><span className="mt-1 block">info@nytechai.com.ng</span></a>
              <a href="mailto:nytechaisoftware@gmail.com" className="rounded-xl border border-slate-200 p-4 font-bold text-slate-700"><span className="block text-[10px] text-slate-400">Software email</span><span className="mt-1 block">nytechaisoftware@gmail.com</span></a>
              <a href="tel:+9647769662508" className="rounded-xl border border-slate-200 p-4 font-bold text-slate-700"><span className="block text-[10px] text-slate-400">Phone / WhatsApp 1</span><span className="mt-1 block">+964 776 966 2508</span></a>
              <a href="tel:+2349019449250" className="rounded-xl border border-slate-200 p-4 font-bold text-slate-700"><span className="block text-[10px] text-slate-400">Phone / WhatsApp 2</span><span className="mt-1 block">+234 901 944 9250</span></a>
              <a href="tel:+9647864435198" className="rounded-xl border border-slate-200 p-4 font-bold text-slate-700"><span className="block text-[10px] text-slate-400">Phone / WhatsApp 3</span><span className="mt-1 block">+964 786 443 5198</span></a>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200"><div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-7 text-[10px] text-slate-400 sm:flex-row sm:items-center sm:justify-between lg:px-8"><p>© 2026 NYTECH AI Marketing Agent</p><div className="flex gap-5"><Link href="/pricing">Pricing</Link><Link href="/auth">Client login</Link></div></div></footer>
    </main>
  );
}

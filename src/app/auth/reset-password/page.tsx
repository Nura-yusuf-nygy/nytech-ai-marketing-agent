"use client";

import { FormEvent, useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase-browser";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault(); setLoading(true); setError(""); setMessage("");
    const supabase = createSupabaseBrowser();
    if (!supabase) { setError("Supabase is not configured."); setLoading(false); return; }
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) setError(updateError.message);
    else setMessage("Password updated successfully.");
    setLoading(false);
  }

  return <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4"><form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl"><h1 className="text-2xl font-extrabold">Set a new password</h1><p className="mt-2 text-xs text-slate-500">Enter a secure replacement password.</p><label className="mb-2 mt-6 block text-[10px] font-bold">New password</label><input type="password" minLength={6} required value={password} onChange={e=>setPassword(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"/> {error&&<p className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>} {message&&<p className="mt-4 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-700">{message}</p>}<button disabled={loading} className="mt-4 w-full rounded-xl bg-indigo-600 py-3.5 text-xs font-bold text-white">{loading?"Updating...":"Update password"}</button></form></main>;
}

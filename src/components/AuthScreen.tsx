"use client";

import { FormEvent, useState } from "react";
import { Sparkles } from "lucide-react";
import { createSupabaseBrowser } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";

export default function AuthScreen({ initialMode = "login" }: { initialMode?: "login" | "register" | "forgot" }) {
  const [mode, setMode] = useState<"login" | "register" | "forgot">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true); setError(""); setMessage("");
    const supabase = createSupabaseBrowser();
    if (!supabase) { setError("Supabase environment variables are not configured."); setLoading(false); return; }

    try {
      if (mode === "forgot") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth/callback?next=/auth/reset-password`,
        });
        if (resetError) throw resetError;
        setMessage("Password reset instructions have been sent to your email.");
      } else if (mode === "register") {
        if (!companyName.trim()) { setError("Enter your company or business name."); setLoading(false); return; }
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
            data: { company_name: companyName.trim() },
          },
        });
        if (signUpError) throw signUpError;
        setMessage("Registration complete. Check your email if confirmation is enabled.");
      } else {
        const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
        if (loginError) throw loginError;
        router.push("/dashboard");
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Authentication failed.");
    } finally { setLoading(false); }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
        <div className="mb-8 flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white"><Sparkles size={21}/></div><div><p className="text-lg font-extrabold">NYTECH<span className="text-indigo-600">.</span></p><p className="text-[9px] font-bold uppercase tracking-[1.8px] text-slate-400">AI Marketing Agent</p></div></div>
        <h1 className="text-2xl font-extrabold">{mode === "login" ? "Welcome back" : mode === "register" ? "Create your account" : "Reset password"}</h1>
        <p className="mt-2 text-xs text-slate-500">{mode === "forgot" ? "Enter your account email to receive reset instructions." : "Sign in securely to access your private marketing workspace."}</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div><label className="mb-2 block text-[10px] font-bold text-slate-600">Email address</label><input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-indigo-400" /></div>
          {mode !== "forgot" && <div><label className="mb-2 block text-[10px] font-bold text-slate-600">Password</label><input type="password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-indigo-400" /></div>}
          {mode === "register" && <div><label className="mb-2 block text-[10px] font-bold text-slate-600">Company Name</label><input type="text" required value={companyName} onChange={e => setCompanyName(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-indigo-400" /></div>}
          {error && <p className="rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>}
          {message && <p className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-700">{message}</p>}
          <button disabled={loading} className="w-full rounded-xl bg-indigo-600 py-3.5 text-xs font-bold text-white disabled:opacity-50">{loading ? "Please wait..." : mode === "login" ? "Sign in" : mode === "register" ? "Create account" : "Send reset link"}</button>
        </form>
        <div className="mt-5 flex flex-wrap justify-between gap-3 text-[11px] font-bold text-indigo-600">
          {mode !== "login" ? <button onClick={() => setMode("login")}>Back to sign in</button> : <><button onClick={() => setMode("register")}>Create account</button><button onClick={() => setMode("forgot")}>Forgot password?</button></>}
        </div>
      </div>
    </main>
  );
}

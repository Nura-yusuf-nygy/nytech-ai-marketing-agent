import AuthScreen from "@/components/AuthScreen";
import { Suspense } from "react";

async function AuthContent({ searchParams }: { searchParams: Promise<{ mode?: string }> }) {
  const params = await searchParams;
  const initialMode = params.mode === "register" ? "register" : "login";
  return <AuthScreen initialMode={initialMode} />;
}

export default function AuthPage({ searchParams }: { searchParams: Promise<{ mode?: string }> }) {
  return (
    <Suspense fallback={<main className="min-h-screen bg-slate-50" />}>
      <AuthContent searchParams={searchParams} />
    </Suspense>
  );
}

import Link from "next/link";
import { Sparkles } from "lucide-react";
import PricingCards from "@/components/PricingCards";

export default function PricingPage() {
	return (
		<main className="min-h-screen bg-[#f8fafc] text-slate-950">
			<header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
				<Link href="/" className="flex items-center gap-3">
					<span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
						<Sparkles size={20} />
					</span>
					<span>
						<b className="text-sm">
							NYTECH AI<span className="text-indigo-600">.</span>
						</b>
						<small className="block text-[9px] font-bold uppercase tracking-[1.7px] text-slate-400">
							Pricing
						</small>
					</span>
				</Link>
				<Link
					href="/auth"
					className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold"
				>
					Sign in
				</Link>
			</header>
			<section className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
				<div className="mx-auto max-w-2xl text-center">
					<p className="text-[10px] font-bold uppercase tracking-[1.6px] text-indigo-600">
						Simple plans
					</p>
					<h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
						Choose how much marketing support you need.
					</h1>
					<p className="mt-4 text-sm leading-6 text-slate-500">
						Plans can be activated after secure checkout is configured by the
						platform owner.
					</p>
				</div>
				<PricingCards />
				<div className="mt-10 rounded-2xl border border-slate-200 bg-white p-5">
					<p className="text-[10px] font-bold uppercase tracking-[1.6px] text-indigo-600">
						Questions or business plans
					</p>
					<div className="mt-4 flex flex-col gap-3 text-xs sm:flex-row sm:flex-wrap">
						<a
							href="mailto:info@nytechai.com.ng"
							className="font-bold text-slate-700"
						>
							info@nytechai.com.ng
						</a>
						<a
							href="mailto:nytechaisoftware@gmail.com"
							className="font-bold text-slate-700"
						>
							nytechaisoftware@gmail.com
						</a>
						<a
							href="tel:+9647769662508"
							className="font-bold text-slate-700"
						>
							+964 776 966 2508
						</a>
						<a
							href="tel:+2349019449250"
							className="font-bold text-slate-700"
						>
							+234 901 944 9250
						</a>
						<a
							href="tel:+9647864435198"
							className="font-bold text-slate-700"
						>
							+964 786 443 5198
						</a>
					</div>
				</div>
			</section>
		</main>
	);
}

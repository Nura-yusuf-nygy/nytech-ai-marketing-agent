"use client";

import { useState } from "react";
import { Check } from "lucide-react";

const plans = [
	{
		name: "Starter",
		price: "$29",
		plan: "starter",
		description: "For one small business getting consistent.",
		features: [
			"1 brand workspace",
			"AI content studio",
			"Campaign planning",
			"Lead CRM",
			"Content calendar",
			"Monthly analytics",
		],
	},
	{
		name: "Growth",
		price: "$79",
		plan: "growth",
		description: "For growing teams coordinating multiple channels.",
		featured: true,
		features: [
			"Everything in Starter",
			"Daily marketing brief",
			"AI marketing assistant",
			"Advanced lead qualification",
			"Approval workflows",
			"Priority support",
		],
	},
	{
		name: "Business",
		price: "Custom",
		description: "For organizations needing controls and integrations.",
		featured: false,
		features: [
			"Multiple brands",
			"Team members and roles",
			"External integrations",
			"Advanced reporting",
			"Custom onboarding",
			"Commercial support",
		],
	},
];

export default function PricingCards() {
	const [loading, setLoading] = useState("");
	const [error, setError] = useState("");
	const [interval, setInterval] = useState<"monthly" | "yearly">("monthly");

	async function checkout(plan: "starter" | "growth") {
		setLoading(`${plan}-${interval}`);
		setError("");
		try {
			const response = await fetch("/api/billing/checkout", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ plan, interval }),
			});
			const data = await response.json();
			if (!response.ok || !data.url)
				throw new Error(data.error || "Checkout unavailable.");
			window.location.assign(data.url);
		} catch (caught) {
			setError(
				caught instanceof Error ? caught.message : "Checkout unavailable."
			);
		} finally {
			setLoading("");
		}
	}

	return (
		<>
			<div className="mt-8 flex justify-center">
				<div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
					<button
						onClick={() => setInterval("monthly")}
						className={`rounded-lg px-4 py-2 text-xs font-bold ${
							interval === "monthly"
								? "bg-indigo-600 text-white"
								: "text-slate-500"
						}`}
					>
						Monthly
					</button>
					<button
						onClick={() => setInterval("yearly")}
						className={`rounded-lg px-4 py-2 text-xs font-bold ${
							interval === "yearly"
								? "bg-indigo-600 text-white"
								: "text-slate-500"
						}`}
					>
						Yearly{" "}
						<span className="text-[9px] opacity-70">Save</span>
					</button>
				</div>
			</div>
			<div className="mt-10 grid gap-5 lg:grid-cols-3">
				{plans.map((plan) => (
					<article
						key={plan.name}
						className={`rounded-[24px] border p-6 ${
							plan.featured
								? "border-indigo-600 bg-slate-950 text-white shadow-2xl"
								: "border-slate-200 bg-white"
						}`}
					>
						<h2 className="text-sm font-extrabold">{plan.name}</h2>
						<p className="mt-4 text-4xl font-extrabold">
							{plan.price === "Custom"
								? "Custom"
								: interval === "monthly"
								? plan.price
								: plan.plan === "growth"
								? "$790"
								: "$290"}
							{plan.price !== "Custom" && (
								<span className="text-xs font-semibold text-slate-400">
									{" "}
									/ {interval}
								</span>
							)}
						</p>
						<p
							className={`mt-3 min-h-10 text-xs leading-5 ${
								plan.featured ? "text-slate-300" : "text-slate-500"
							}`}
						>
							{plan.description}
						</p>
						<ul className="mt-6 space-y-3">
							{plan.features.map((feature) => (
								<li
									key={feature}
									className="flex items-center gap-2 text-xs"
								>
									<Check size={14} className="text-indigo-500" />
									<span>{feature}</span>
								</li>
							))}
						</ul>
						{plan.price === "Custom" ? (
							<a
								href="mailto:info@nytechai.com.ng"
								className={`mt-7 flex justify-center rounded-xl py-3.5 text-xs font-bold ${
									plan.featured
										? "bg-indigo-600 text-white"
										: "border border-slate-200"
								}`}
							>
								Contact sales
							</a>
						) : (
							<button
								disabled={Boolean(loading)}
								onClick={() =>
									checkout(plan.plan as "starter" | "growth")
								}
								className={`mt-7 flex w-full justify-center rounded-xl py-3.5 text-xs font-bold ${
									plan.featured
										? "bg-indigo-600 text-white"
										: "border border-slate-200"
								}`}
							>
								{loading === `${plan.plan}-${interval}`
									? "Opening checkout..."
									: "Pay securely"}
							</button>
						)}
					</article>
				))}
			</div>
			{error && (
				<p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-center text-xs text-amber-800">
					{error}
				</p>
			)}
		</>
	);
}

"use client";

import { useState } from "react";
import { Calculator, Compass, Layers } from "lucide-react";

const GUIDE_CARDS = [
  {
    tag: "Before Renting",
    title: "Rent & Deposit Transparency Checklist",
    summary:
      "Always verify monthly maintenance, lock-in period, notice duration, and separate brokerage disclosures before paying any token.",
  },
  {
    tag: "Before Construction",
    title: "Soil Testing & Foundation Basics",
    summary:
      "For G+1 or G+2 residential plots, soil bearing capacity and structural drawings prevent costly settlement cracks later.",
  },
  {
    tag: "For Renovations",
    title: "Comparing Itemized Contractor Quotes",
    summary:
      "Compare plywood grade (BWP vs HDHMR), hardware brand, completion milestones, and warranty terms — not just lump-sum cost.",
  },
];

export function HomeownerGuidesSection() {
  const [areaSqft, setAreaSqft] = useState(1000);
  const [finishTier, setFinishTier] = useState<"essential" | "signature" | "bespoke">(
    "signature"
  );

  const rates = {
    essential: { min: 950, max: 1250, label: "Essential Refresh" },
    signature: { min: 1350, max: 1850, label: "Signature Modular & Finish" },
    bespoke: { min: 2000, max: 2800, label: "Bespoke Architectural" },
  };

  const activeRate = rates[finishTier];
  const minCost = areaSqft * activeRate.min;
  const maxCost = areaSqft * activeRate.max;

  return (
    <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Left: Homeowner Guides */}
        <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-5 shadow-xs sm:p-6">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[var(--espresso)] sm:text-3xl">
              Checklists Before You Deal
            </h2>

            <div className="mt-4 space-y-3">
              {GUIDE_CARDS.map((guide) => (
                <div
                  key={guide.title}
                  className="rounded-xl border border-[var(--border-warm)] bg-[var(--background)] p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--terracotta)]">
                      {guide.tag}
                    </span>
                    <Compass className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
                  </div>
                  <h3 className="mt-1 text-sm font-bold text-[var(--espresso)]">
                    {guide.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--muted-foreground)]">
                    {guide.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Renovation Cost Estimator */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-[#322b25] bg-[#1e1b18] p-5 text-[#faf7f2] shadow-sm sm:p-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#d6a972]">
              <Calculator className="h-3.5 w-3.5" />
              Renovation Budget Estimator
            </div>
            <p className="mt-1 text-xs text-stone-300">
              Rough planning range before requesting itemized studio quotes.
            </p>

            <div className="mt-6 space-y-5">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-stone-300">Carpet / Built-up Area</span>
                  <span className="font-bold text-white">{areaSqft.toLocaleString("en-IN")} sq.ft</span>
                </div>
                <input
                  type="range"
                  min={300}
                  max={3500}
                  step={50}
                  value={areaSqft}
                  onChange={(e) => setAreaSqft(Number(e.target.value))}
                  className="mt-2.5 w-full accent-[#c2593f]"
                />
                <div className="mt-1 flex justify-between text-[10px] text-stone-400">
                  <span>300 sq.ft</span>
                  <span>3,500 sq.ft</span>
                </div>
              </div>

              <div>
                <div className="text-xs text-stone-300 mb-2">Specification Tier</div>
                <div className="grid grid-cols-3 gap-2">
                  {(["essential", "signature", "bespoke"] as const).map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setFinishTier(tier)}
                      className={`rounded-xl px-2.5 py-2 text-[11px] font-semibold capitalize transition-all ${
                        finishTier === tier
                          ? "bg-[#c2593f] text-white shadow-sm"
                          : "border border-white/15 bg-white/5 text-stone-300 hover:bg-white/10"
                      }`}
                    >
                      {tier}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#d6a972]">
                  <Layers className="h-3.5 w-3.5" />
                  {activeRate.label}
                </div>
                <div className="font-editorial mt-1.5 text-3xl font-semibold text-white">
                  ₹{(minCost / 100000).toFixed(1)}L – ₹{(maxCost / 100000).toFixed(1)}L
                </div>
                <div className="mt-1 text-[11px] text-stone-300">
                  Indicative rate: ₹{activeRate.min.toLocaleString("en-IN")} – ₹{activeRate.max.toLocaleString("en-IN")} / sq.ft
                </div>
              </div>
            </div>
          </div>

          <p className="mt-5 border-t border-white/10 pt-4 text-[10px] leading-relaxed text-stone-400">
            Assumptions: Indicative material + labour planning estimate only, excluding civil structural changes and appliances. Actual quotes vary by site condition and vendor scope.
          </p>
        </div>
      </div>
    </section>
  );
}

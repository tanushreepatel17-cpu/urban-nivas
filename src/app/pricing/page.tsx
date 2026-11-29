"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, ShieldCheck, Sparkles } from "lucide-react";
import { PROPOSED_LAUNCH_PLANS } from "@/lib/pricing";
import { useMarketplace } from "@/components/MarketplaceContext";

function makeIdempotencyKey(planCode: string, userId?: string) {
  return `${planCode}-${userId ?? "guest"}-${Math.floor(Date.now() / 60000)}`;
}

export default function PricingPage() {
  const { currentUser } = useMarketplace();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleRequestPromotion = async (planCode: string) => {
    setNotice(null);
    if (planCode === "FREE_CORE") {
      setSelectedPlan(planCode);
      setNotice("Basic listing, requirement posting, and normal direct connections are free.");
      return;
    }

    try {
      const res = await fetch("/api/promotions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planCode,
          idempotencyKey: makeIdempotencyKey(planCode, currentUser?.id),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setNotice("Sign in via Mobile OTP (/login) to initiate a promotion order.");
        return;
      }
      if (res.status === 503) {
        setSelectedPlan(planCode);
        setNotice(
          `Preview mode: selected ${planCode}. Payment gateway & live orders activate after DB & gateway setup.`
        );
        return;
      }
      if (!res.ok) {
        setNotice(data.error ?? "Unable to create promotion order.");
        return;
      }
      setSelectedPlan(planCode);
      setNotice(`Promotion order queued (${data.order?.status ?? "PENDING_PAYMENT"}).`);
    } catch {
      setNotice("Network error checking promotions endpoint.");
    }
  };

  return (
    <div className="pb-16">
      <section className="border-b border-[var(--border-warm)] bg-gradient-to-b from-[#f3ebe0] to-[var(--background)]">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#dcccb7] bg-white/90 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--brass)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--terracotta)]" />
              Proposed Launch Pricing • Visibility &amp; Business Tools
            </span>
            <h1 className="font-editorial mt-4 text-4xl font-semibold text-[var(--espresso)] sm:text-5xl">
              Monetize Visibility, Never Ordinary Connections
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted-foreground)] sm:text-base">
              Basic property/requirement posting, search, and normal direct connections stay free (subject to fair-use limits). Optional promotions carry an unmistakable <strong>Sponsored</strong> tag and are strictly separate from verification checks.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
        {notice && (
          <div className="mb-6 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] px-4 py-3 text-xs font-medium text-[var(--foreground)] shadow-sm">
            {notice}
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {PROPOSED_LAUNCH_PLANS.map((plan) => {
            const isFree = plan.code === "FREE_CORE";
            const isPicked = selectedPlan === plan.code;
            return (
              <div
                key={plan.code}
                className={`flex flex-col justify-between rounded-3xl border p-6 shadow-sm transition-all ${
                  isFree
                    ? "border-[var(--espresso)] bg-[#1e1b18] text-white"
                    : isPicked
                    ? "border-[var(--terracotta)] bg-[var(--surface)] ring-2 ring-[var(--terracotta)]/20"
                    : "border-[var(--border-warm)] bg-[var(--surface)]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-[0.16em] ${
                        isFree ? "text-[#d6a972]" : "text-[var(--terracotta)]"
                      }`}
                    >
                      {plan.audience}
                    </span>
                    {!isFree && (
                      <span className="rounded-full bg-[var(--surface-muted)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--foreground)]">
                        Proposed
                      </span>
                    )}
                  </div>

                  <h2
                    className={`font-editorial mt-2 text-2xl font-semibold ${
                      isFree ? "text-white" : "text-[var(--espresso)]"
                    }`}
                  >
                    {plan.name}
                  </h2>

                  <div
                    className={`mt-3 text-3xl font-extrabold ${
                      isFree ? "text-[#e6b785]" : "text-[var(--terracotta)]"
                    }`}
                  >
                    {plan.priceLabel}
                  </div>
                  <div
                    className={`text-xs ${
                      isFree ? "text-stone-300" : "text-[var(--muted-foreground)]"
                    }`}
                  >
                    {plan.cadence}
                  </div>

                  <ul className="mt-5 space-y-2.5 text-xs">
                    {plan.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <Check
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                            isFree ? "text-emerald-400" : "text-emerald-600"
                          }`}
                        />
                        <span className={isFree ? "text-stone-200" : "text-[var(--foreground)]"}>
                          {h}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-current/10">
                  {isFree ? (
                    <Link
                      href="/post"
                      className="block w-full rounded-full bg-[var(--terracotta)] px-4 py-2.5 text-center text-xs font-semibold text-white hover:bg-[var(--terracotta-dark)]"
                    >
                      Post Free Ad Now
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleRequestPromotion(plan.code)}
                      className="w-full rounded-full border border-[var(--espresso)] bg-[var(--espresso)] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[var(--terracotta)] hover:border-[var(--terracotta)] transition-colors"
                    >
                      Select Promotion Plan
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-10 flex items-start gap-3 rounded-3xl border border-[var(--border-warm)] bg-[var(--surface-muted)] p-5 text-xs leading-relaxed text-[var(--muted-foreground)]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--terracotta)]" />
          <p>
            <strong>Trust &amp; Billing Boundary:</strong> Verification badges (Mobile OTP, Identity, Ownership, Business Credentials) are never sold and cannot be purchased through promotions. Platform promotion payments are strictly separate from user-to-user property or service transactions.
          </p>
        </div>
      </section>
    </div>
  );
}

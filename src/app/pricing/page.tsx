"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, ShieldCheck } from "lucide-react";
import { PROPOSED_LAUNCH_PLANS } from "@/lib/pricing";
import { useMarketplace } from "@/components/MarketplaceContext";

function makeIdempotencyKey(planCode: string, userId?: string) {
  return `${planCode}-${userId ?? "guest"}-${Math.floor(Date.now() / 60000)}`;
}

export default function PricingPage() {
  const { currentUser } = useMarketplace();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [submittingPlan, setSubmittingPlan] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleRequestPromotion = async (planCode: string) => {
    if (submittingPlan) return;
    setNotice(null);
    if (planCode === "FREE_CORE") {
      setSelectedPlan(planCode);
      setNotice("Basic listing, requirement posting, and normal direct connections are free.");
      return;
    }

    setSubmittingPlan(planCode);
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
    } finally {
      setSubmittingPlan(null);
    }
  };

  return (
    <div className="pb-16">
      <section className="border-b border-[var(--border-warm)] bg-gradient-to-b from-[#f3ebe0] to-[#faf7f2]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-12">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#dcccb7] bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--brass)]">
              Proposed Launch Pricing • Visibility &amp; Business Tools
            </span>
            <h1 className="font-editorial mt-3 text-3xl font-semibold text-[var(--espresso)] sm:text-5xl">
              Monetize Visibility, Never Ordinary Connections
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted-foreground)]">
              Basic property/requirement posting, search, and normal direct connections stay free (subject to fair-use limits). Optional promotions carry a clear <strong>Sponsored</strong> tag and never affect verification status.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
        {notice && (
          <div className="mb-6 rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] px-4 py-3 text-xs font-medium text-[var(--foreground)] shadow-sm">
            {notice}
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {PROPOSED_LAUNCH_PLANS.map((plan) => {
            const isFree = plan.code === "FREE_CORE";
            const isPicked = selectedPlan === plan.code;
            const isSubmitting = submittingPlan === plan.code;
            return (
              <div
                key={plan.code}
                className={`flex flex-col justify-between rounded-2xl border p-6 shadow-sm transition-all ${
                  isFree
                    ? "border-2 border-[var(--terracotta)] bg-white"
                    : isPicked
                    ? "border-[var(--terracotta)] bg-[var(--surface)] ring-2 ring-[var(--terracotta)]/20"
                    : "border-[var(--border-warm)] bg-[var(--surface)]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--terracotta)]">
                      {plan.audience}
                    </span>
                    <span className="rounded-md bg-[var(--surface-muted)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--foreground)]">
                      {isFree ? "Core Free" : "Proposed"}
                    </span>
                  </div>

                  <h2 className="font-editorial mt-2 text-2xl font-semibold text-[var(--espresso)]">
                    {plan.name}
                  </h2>

                  <div className="mt-3 text-3xl font-extrabold text-[var(--terracotta)]">
                    {plan.priceLabel}
                  </div>
                  <div className="text-xs text-[var(--muted-foreground)]">
                    {plan.cadence}
                  </div>

                  <ul className="mt-5 space-y-2.5 text-xs">
                    {plan.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span className="text-[var(--foreground)]">{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 border-t border-[var(--border-warm)] pt-4">
                  {isFree ? (
                    <Link
                      href="/post"
                      className="block w-full rounded-xl bg-[var(--terracotta)] px-4 py-2.5 text-center text-xs font-semibold text-white hover:bg-[var(--terracotta-dark)]"
                    >
                      Post Free Ad Now
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled={submittingPlan !== null}
                      onClick={() => handleRequestPromotion(plan.code)}
                      className="w-full rounded-xl bg-[var(--espresso)] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--terracotta)] disabled:opacity-60"
                    >
                      {isSubmitting ? "Submitting..." : "Select Promotion Plan"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-10 flex items-start gap-3 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-muted)] p-4 text-xs leading-relaxed text-[var(--muted-foreground)]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--terracotta)]" />
          <p>
            <strong>Trust &amp; Billing Boundary:</strong> Verification badges (Mobile OTP, Identity, Ownership, Business Credentials) are never sold and cannot be purchased through promotions. Platform promotion payments are strictly separate from user-to-user property or service transactions.
          </p>
        </div>
      </section>
    </div>
  );
}

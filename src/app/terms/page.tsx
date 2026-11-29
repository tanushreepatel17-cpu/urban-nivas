import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--terracotta)]">
        Platform Governance
      </span>
      <h1 className="font-editorial mt-2 text-4xl font-semibold text-[var(--espresso)]">
        Terms of Use (Draft Reference)
      </h1>
      <p className="mt-2 text-xs text-[var(--muted-foreground)]">
        Subject to final jurisdiction-specific legal review prior to commercial production launch.
      </p>

      <div className="mt-8 space-y-5 text-sm leading-relaxed text-[var(--muted-foreground)]">
        <section className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6">
          <h2 className="font-editorial text-2xl font-semibold text-[var(--espresso)]">
            1. Neutral Marketplace Role
          </h2>
          <p className="mt-2 text-xs leading-relaxed sm:text-sm">
            Urban Nivas operates solely as a neutral digital discovery and communication bridge between property owners, seekers, brokers, builders, and independent home-service providers. Urban Nivas does not buy, sell, own, lease, construct, design, or renovate listed properties, nor does it hold user-to-user rent, deposits, or project escrow.
          </p>
        </section>

        <section className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6">
          <h2 className="font-editorial text-2xl font-semibold text-[var(--espresso)]">
            2. Independent Transactions &amp; Due Diligence
          </h2>
          <p className="mt-2 text-xs leading-relaxed sm:text-sm">
            Users negotiate terms, inspect properties, verify legal title/ownership/RERA disclosures, and settle payments independently outside Urban Nivas. Selecting a quotation or scheduling a visit slot through platform tools does not constitute a platform-guaranteed contract.
          </p>
        </section>

        <section className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6">
          <h2 className="font-editorial text-2xl font-semibold text-[var(--espresso)]">
            3. Platform Subscriptions &amp; Promotions
          </h2>
          <p className="mt-2 text-xs leading-relaxed sm:text-sm">
            Optional visibility boosts or business subscriptions cover digital placement only and are separate from user-to-user transactions. Verification badges cannot be purchased.
          </p>
        </section>
      </div>

      <div className="mt-8 flex gap-3">
        <Link href="/privacy" className="text-xs font-semibold text-[var(--terracotta)] underline">
          Privacy Policy
        </Link>
        <Link href="/listing-rules" className="text-xs font-semibold text-[var(--terracotta)] underline">
          Listing Rules &amp; Grievance Process
        </Link>
      </div>
    </div>
  );
}

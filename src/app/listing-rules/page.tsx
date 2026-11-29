import Link from "next/link";

export default function ListingRulesPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--terracotta)]">
        Moderation &amp; Grievance Guide
      </span>
      <h1 className="font-editorial mt-2 text-4xl font-semibold text-[var(--espresso)]">
        Listing Rules &amp; Appeal Process
      </h1>

      <div className="mt-8 space-y-5">
        <section className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6">
          <h2 className="font-editorial text-2xl font-semibold text-[var(--espresso)]">
            Transparent Pricing &amp; Role Disclosure
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[var(--muted-foreground)] sm:text-sm">
            Every property offer must accurately disclose whether the poster is an Owner, Broker, or Builder, and separate rent, security deposit, maintenance, and brokerage charges clearly. Brokers and builders may participate with full transparency.
          </p>
        </section>

        <section className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6">
          <h2 className="font-editorial text-2xl font-semibold text-[var(--espresso)]">
            Prohibited Content
          </h2>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[var(--muted-foreground)] sm:text-sm">
            <li>• Duplicate spam postings, fabricated inventory, or misleading stock photos represented as real properties.</li>
            <li>• Advance-fee / gate-pass / OTP harvesting scams.</li>
            <li>• Publishing another person&apos;s private phone number or Aadhaar/PAN documents in public descriptions.</li>
          </ul>
        </section>

        <section className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6">
          <h2 className="font-editorial text-2xl font-semibold text-[var(--espresso)]">
            Moderation, Appeals &amp; Reporting
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[var(--muted-foreground)] sm:text-sm">
            Rejected submissions display a specific correction reason. Users can report suspicious or stale listings directly from any listing page, and all moderator decisions are logged for audit and appeal review.
          </p>
        </section>
      </div>

      <div className="mt-8 flex gap-3">
        <Link
          href="/post"
          className="rounded-full bg-[var(--espresso)] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[var(--terracotta)]"
        >
          Post a Compliant Listing
        </Link>
        <Link
          href="/safety"
          className="rounded-full border border-[var(--border-warm)] px-6 py-2.5 text-xs font-semibold"
        >
          Safety Center
        </Link>
      </div>
    </div>
  );
}

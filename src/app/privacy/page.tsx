import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--terracotta)]">
        Privacy &amp; Data Protection
      </span>
      <h1 className="font-editorial mt-2 text-4xl font-semibold text-[var(--espresso)]">
        Privacy Policy (Draft Reference)
      </h1>

      <div className="mt-8 space-y-5 text-sm leading-relaxed text-[var(--muted-foreground)]">
        <section className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6">
          <h2 className="font-editorial text-2xl font-semibold text-[var(--espresso)]">
            1. No Unsolicited Lead Resale or Public Contact Leakage
          </h2>
          <p className="mt-2 text-xs leading-relaxed sm:text-sm">
            Mobile numbers, private verification documents, and exact residential street addresses are excluded from public HTML and public listing APIs. Contact details are revealed only with explicit user consent through Contact Request approval or user-selected channels.
          </p>
        </section>

        <section className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6">
          <h2 className="font-editorial text-2xl font-semibold text-[var(--espresso)]">
            2. Media Metadata &amp; Sensitive Evidence Controls
          </h2>
          <p className="mt-2 text-xs leading-relaxed sm:text-sm">
            Uploaded property images are intended to strip embedded EXIF location metadata. Optional identity or ownership verification evidence is restricted to authorized moderation staff and never published publicly.
          </p>
        </section>

        <section className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6">
          <h2 className="font-editorial text-2xl font-semibold text-[var(--espresso)]">
            3. Opt-In Alerts &amp; Account Controls
          </h2>
          <p className="mt-2 text-xs leading-relaxed sm:text-sm">
            Saved search alerts are strictly opt-in and can be paused or deleted anytime from your{" "}
            <Link href="/dashboard" className="font-semibold text-[var(--terracotta)] underline">
              User Dashboard
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}

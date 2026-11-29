import Link from "next/link";
import {
  AlertTriangle,
  BadgeCheck,
  Lock,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

export default function SafetyCenterPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="rounded-[2rem] border border-[var(--border-warm)] bg-gradient-to-b from-[#f3ebe0] to-[var(--surface)] p-8 sm:p-10">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--terracotta)]">
          <ShieldCheck className="h-4 w-4" />
          Trust &amp; Safety Center
        </span>
        <h1 className="font-editorial mt-2 text-4xl font-semibold text-[var(--espresso)] sm:text-5xl">
          Staying Safe on Urban Nivas
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--muted-foreground)]">
          Urban Nivas is a neutral discovery bridge. Users negotiate, visit properties, and contract services independently — always verify documents and physical sites directly before making any payment.
        </p>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
            <AlertTriangle className="h-5 w-5" />
            Guard Against Advance-Payment &amp; OTP Scams
          </div>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-amber-950">
            <li>• Never transfer booking tokens or &ldquo;gate-pass fees&rdquo; before physically inspecting the property and meeting the verified owner/representative.</li>
            <li>• Never share login OTPs, UPI PINs, or QR scan approvals to &ldquo;receive&rdquo; rent or deposits.</li>
            <li>• Verify ownership records, RERA registration where applicable, and written rental/service agreements independently.</li>
          </ul>
        </div>

        <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--espresso)]">
            <Lock className="h-5 w-5 text-[var(--terracotta)]" />
            Privacy-First Contact &amp; Location Rules
          </div>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[var(--muted-foreground)]">
            <li>• Phone numbers and private addresses are never exposed in public HTML or public search APIs.</li>
            <li>• Use in-app messaging and Contact Consent requests so you control who sees your mobile number.</li>
            <li>• Uploaded photos should avoid exposing sensitive identity documents publicly.</li>
          </ul>
        </div>
      </div>

      <div className="mt-8 rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 sm:p-8">
        <h2 className="font-editorial text-3xl font-semibold text-[var(--espresso)]">
          What Each Verification Badge Means
        </h2>
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
          Badges reflect specific checks completed — they are not a legal title guarantee, structural warranty, or workmanship endorsement.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {[
            {
              title: "Mobile OTP Verified",
              desc: "Confirms the user controls the registered 10-digit mobile number.",
            },
            {
              title: "Identity Checked",
              desc: "Indicates identity documentation was reviewed during verification.",
            },
            {
              title: "Ownership Evidence Reviewed",
              desc: "Indicates supporting ownership/authority records were submitted and reviewed.",
            },
            {
              title: "Business Credentials Reviewed",
              desc: "Indicates an independent service provider submitted relevant business credentials.",
            },
          ].map((badge) => (
            <div
              key={badge.title}
              className="rounded-2xl border border-[var(--border-warm)] bg-[var(--background)] p-4"
            >
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                <BadgeCheck className="h-4 w-4 text-emerald-600" />
                {badge.title}
              </div>
              <p className="mt-1.5 text-xs text-[var(--muted-foreground)]">{badge.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-3xl border border-[var(--border-warm)] bg-[var(--surface-muted)] p-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[var(--terracotta)]" />
          <div className="text-xs text-[var(--foreground)]">
            <strong>Spot a fake, duplicate, or already-rented listing?</strong> Open the listing page and use <em>Report Suspicious / Stale Listing</em> for human moderation review.
          </div>
        </div>
        <Link
          href="/explore"
          className="shrink-0 rounded-full bg-[var(--espresso)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--terracotta)]"
        >
          Back to Marketplace
        </Link>
      </div>
    </div>
  );
}

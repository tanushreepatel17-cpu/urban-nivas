import Link from "next/link";
import { Building2, Compass, ShieldCheck } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--terracotta)]">
        <Building2 className="h-4 w-4" />
        About Urban Nivas
      </span>
      <h1 className="font-editorial mt-2 text-4xl font-semibold text-[var(--espresso)] sm:text-5xl">
        Find. List. Connect. — Without Unnecessary Middlemen.
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-[var(--muted-foreground)] sm:text-base">
        Urban Nivas is a hyperlocal two-way marketplace built to connect property owners, buyers, tenants, brokers, and independent home-service professionals in one transparent digital space.
      </p>

      <div className="mt-8 space-y-5">
        <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6">
          <h2 className="font-editorial text-2xl font-semibold text-[var(--espresso)]">
            Our Non-Negotiable Platform Boundary
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[var(--muted-foreground)] sm:text-sm">
            Urban Nivas is NOT a construction contractor, interior design agency, real estate brokerage, or property developer. We do not execute renovation work, collect rent or security deposits, guarantee third-party workmanship, or conduct physical site visits ourselves. All negotiations, contracts, and payments take place directly between users.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6">
            <Compass className="h-5 w-5 text-[var(--terracotta)]" />
            <h3 className="font-editorial mt-3 text-xl font-semibold text-[var(--espresso)]">
              One Account, Four Two-Way Flows
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted-foreground)]">
              Every eligible account can list properties, post property requirements, offer independent home services, and request itemized service quotations without maintaining separate logins.
            </p>
          </div>

          <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6">
            <ShieldCheck className="h-5 w-5 text-[var(--terracotta)]" />
            <h3 className="font-editorial mt-3 text-xl font-semibold text-[var(--espresso)]">
              Built for Underserved Local Markets
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted-foreground)]">
              Designed for India-wide scale with focused local density rollouts (starting across Indore, Jabalpur, Sagar, Damoh, and Bhopal) in both English and Hindi.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/explore"
          className="rounded-full bg-[var(--espresso)] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[var(--terracotta)]"
        >
          Explore Marketplace
        </Link>
        <Link
          href="/safety"
          className="rounded-full border border-[var(--border-warm)] px-6 py-2.5 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--terracotta)]"
        >
          Visit Safety Center
        </Link>
      </div>
    </div>
  );
}

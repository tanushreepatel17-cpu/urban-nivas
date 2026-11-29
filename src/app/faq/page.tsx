import Link from "next/link";

const FAQS = [
  {
    q: "Does Urban Nivas charge brokerage on rent or property sales?",
    a: "Proposed launch policy keeps basic listing, requirement posting, and normal direct connections free (subject to fair-use limits) with zero platform brokerage. Brokers may participate on the platform with their identity and brokerage terms clearly disclosed.",
  },
  {
    q: "Does Urban Nivas execute construction or interior design projects?",
    a: "No. Urban Nivas is strictly a digital marketplace connecting homeowners with independent professionals. Providers submit private quotations directly, and all contracting and payments occur independently outside Urban Nivas.",
  },
  {
    q: "How does the 7-day availability check work?",
    a: "To reduce stale and already-rented listings, active listings have a configurable confirmation window (default 7 days). Owners can reconfirm availability in one click from their Dashboard.",
  },
  {
    q: "Can competing contractors see my private quotation?",
    a: "No. Quotations submitted on a service requirement are private between the submitting provider and the requirement owner.",
  },
  {
    q: "Is my mobile number visible publicly on my listing?",
    a: "No. Private phone numbers and exact street addresses are protected from public pages and APIs until you explicitly approve a contact request.",
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--terracotta)]">
        Help &amp; Guidelines
      </span>
      <h1 className="font-editorial mt-2 text-4xl font-semibold text-[var(--espresso)] sm:text-5xl">
        Frequently Asked Questions
      </h1>

      <div className="mt-8 space-y-4">
        {FAQS.map((item) => (
          <div
            key={item.q}
            className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 shadow-sm"
          >
            <h2 className="font-editorial text-xl font-semibold text-[var(--espresso)]">
              {item.q}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[var(--muted-foreground)] sm:text-sm">
              {item.a}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex gap-3">
        <Link
          href="/post"
          className="rounded-full bg-[var(--terracotta)] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[var(--terracotta-dark)]"
        >
          Post Free Ad
        </Link>
        <Link
          href="/safety"
          className="rounded-full border border-[var(--border-warm)] px-6 py-2.5 text-xs font-semibold text-[var(--foreground)]"
        >
          Safety Center
        </Link>
      </div>
    </div>
  );
}

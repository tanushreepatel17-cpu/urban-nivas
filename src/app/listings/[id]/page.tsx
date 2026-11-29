"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  CalendarClock,
  Clock,
  FileText,
  Heart,
  Lock,
  MapPin,
  MessageSquare,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import {
  MarketplaceItem,
  findDeterministicMatches,
} from "@/lib/marketplace";
import { QrCodeCard } from "@/components/QrCodeCard";
import { useMarketplace } from "@/components/MarketplaceContext";

interface QuotationEntry {
  id: string;
  providerName: string;
  providerVerified: boolean;
  totalAmount: number;
  timelineText: string;
  warrantyText: string | null;
  terms: string | null;
  status: string;
  items: { id: string; scopeItem: string; material: string | null; amount: number }[];
}

function ListingDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { items, currentUser } = useMarketplace();

  const listingId = params?.id ?? "";
  const localMatch = items.find((i) => i.id === listingId) ?? null;

  const [item, setItem] = useState<MarketplaceItem | null>(localMatch);
  const [isOwner, setIsOwner] = useState(false);
  const [loading, setLoading] = useState(!localMatch);
  const [favorited, setFavorited] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState("MISLEADING_PRICING");
  const [reportDetails, setReportDetails] = useState("");

  const [quotations, setQuotations] = useState<QuotationEntry[]>([]);
  const [quoteAmount, setQuoteAmount] = useState("");
  const [quoteTimeline, setQuoteTimeline] = useState("30 days");
  const [quoteWarranty, setQuoteWarranty] = useState("");
  const [quoteTerms, setQuoteTerms] = useState("");
  const [quoteScope, setQuoteScope] = useState("");
  const [visitDate, setVisitDate] = useState("2026-12-02");
  const [visitTime, setVisitTime] = useState("11:00");

  useEffect(() => {
    if (!listingId) return;
    let active = true;
    fetch(`/api/listings/${encodeURIComponent(listingId)}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.listing) return;
        setItem(data.listing);
        setIsOwner(Boolean(data.isOwner));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [listingId]);

  useEffect(() => {
    if (!item || item.kind !== "SERVICE_REQUIREMENT" || item.isPreviewSample) return;
    let active = true;
    fetch(`/api/quotations?listingId=${encodeURIComponent(item.id)}`, {
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.quotations)) {
          setQuotations(data.quotations);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [item]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-sm text-[var(--muted-foreground)]">
        Loading listing details...
      </div>
    );
  }

  if (!item) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <p className="text-sm text-[var(--muted-foreground)]">Listing not found.</p>
        <Link
          href="/explore"
          className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[var(--terracotta)]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Explore
        </Link>
      </div>
    );
  }

  const matches = findDeterministicMatches(item, items);

  const handleStartChat = async () => {
    setNotice(null);
    if (item.isPreviewSample || item.id.startsWith("local-")) {
      setNotice("Preview mode: connect PostgreSQL and sign in with OTP to start live in-app chats.");
      return;
    }
    if (!currentUser) {
      router.push("/login");
      return;
    }
    const res = await fetch("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId: item.id }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setNotice(data.error ?? "Unable to start conversation.");
      return;
    }
    router.push(`/dashboard?tab=messages&conv=${data.conversationId}`);
  };

  const handleContactRequest = async () => {
    setNotice(null);
    if (item.isPreviewSample || item.id.startsWith("local-")) {
      setNotice("Preview contact request simulated (no private details exposed).");
      return;
    }
    const res = await fetch("/api/contact-requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        listingId: item.id,
        message: "Hi, I would like to connect regarding your listing on Urban Nivas.",
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    setNotice(res.ok ? "Private contact request sent to the poster." : data.error ?? "Failed.");
  };

  const handleToggleFavorite = async () => {
    setNotice(null);
    if (item.isPreviewSample || item.id.startsWith("local-")) {
      setFavorited(!favorited);
      return;
    }
    const res = await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId: item.id }),
    });
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    if (res.ok) {
      const data = await res.json();
      setFavorited(Boolean(data.favorited));
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    if (item.isPreviewSample || item.id.startsWith("local-")) {
      setShowReport(false);
      setNotice("Preview report noted. In production, reports enter the moderation queue.");
      return;
    }
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        listingId: item.id,
        reasonCode: reportReason,
        details: reportDetails,
      }),
    });
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    if (res.ok) {
      setShowReport(false);
      setReportDetails("");
      setNotice("Report submitted for human moderation review.");
    } else {
      const data = await res.json().catch(() => ({}));
      setNotice(data.error ?? "Unable to submit report.");
    }
  };

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const amount = Number(quoteAmount);
    if (Number.isNaN(amount) || amount <= 0) {
      setNotice("Enter a valid quotation total.");
      return;
    }
    const res = await fetch("/api/quotations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        listingId: item.id,
        totalAmount: amount,
        timelineText: quoteTimeline,
        warrantyText: quoteWarranty || undefined,
        terms: quoteTerms || undefined,
        items: quoteScope
          ? [{ scopeItem: quoteScope, amount }]
          : [],
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    if (!res.ok) {
      setNotice(data.error ?? "Unable to submit quotation.");
      return;
    }
    setNotice("Private quotation submitted! Only the requirement owner can view & compare it.");
    setQuoteAmount("");
    setQuoteScope("");
  };

  const handleVisitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    if (item.isPreviewSample || item.id.startsWith("local-")) {
      setNotice(`Preview visit slot requested for ${visitDate} at ${visitTime}. Connect DB for live scheduling.`);
      return;
    }
    const start = new Date(`${visitDate}T${visitTime}:00`);
    const end = new Date(start.getTime() + 45 * 60 * 1000);
    const res = await fetch("/api/visits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        listingId: item.id,
        slotStart: start.toISOString(),
        slotEnd: end.toISOString(),
      }),
    });
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    const data = await res.json().catch(() => ({}));
    setNotice(
      res.ok
        ? "Visit slot requested! Track owner confirmation in your Dashboard."
        : data.error ?? "Unable to request visit slot."
    );
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link
        href="/explore"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--muted-foreground)] hover:text-[var(--terracotta)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Marketplace
      </Link>

      {notice && (
        <div className="mt-4 rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] px-4 py-3 text-xs font-medium text-[var(--foreground)] shadow-sm">
          {notice}
        </div>
      )}

      <div className="mt-4 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="overflow-hidden rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] shadow-sm">
            {item.coverImage && (
              <div className="relative h-64 w-full overflow-hidden bg-[var(--surface-muted)] sm:h-80">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.coverImage}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
              </div>
            )}
            <div className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-[var(--surface-muted)] px-3 py-1 text-xs font-semibold text-[var(--foreground)]">
                  {item.kind.replace("_", " ")} • {item.intent}
                </span>
                <span className="text-xs font-medium text-[var(--muted-foreground)]">
                  Posted by: {item.advertiserRole}
                </span>
              </div>

              <h1 className="font-editorial mt-3 text-3xl font-semibold text-[var(--espresso)] sm:text-4xl">
                {item.title}
              </h1>

            <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[var(--muted-foreground)]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[var(--terracotta)]" />
                {item.locality}, {item.cityName} (approximate area)
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {item.lastConfirmedAt}
              </span>
            </div>

            <div className="mt-5 rounded-2xl bg-[var(--background)] p-4">
              <div className="text-xl font-extrabold text-[var(--terracotta)]">
                {item.priceLabel}
              </div>
              <div className="mt-2 flex flex-wrap gap-3 text-xs text-[var(--muted-foreground)]">
                {item.depositLabel && <span>{item.depositLabel}</span>}
                {item.brokerageLabel && <span>{item.brokerageLabel}</span>}
                {item.areaLabel && <span>Area: {item.areaLabel}</span>}
                {item.bhk && <span>{item.bhk} BHK</span>}
                {item.furnishing && <span>{item.furnishing}</span>}
                {item.timeline && <span>Timeline: {item.timeline}</span>}
              </div>
            </div>

            <div className="mt-5">
              <h2 className="text-sm font-bold text-[var(--foreground)]">Description</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted-foreground)]">
                {item.description}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {item.verifications.map((v) => (
                <span
                  key={v}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-warm)] px-2.5 py-1 text-xs font-medium"
                >
                  <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
                  {v}
                </span>
              ))}
            </div>
            </div>
          </div>

          {/* Safety warning per Section 10 */}
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              <strong>Safety Notice:</strong> Never pay advance booking amounts without physical verification, and never share OTPs. Urban Nivas does not verify legal title, construction quality, or handle user-to-user payments.
            </p>
          </div>

          {/* Service Quotation Workflow (Section 9) */}
          {item.kind === "SERVICE_REQUIREMENT" && !item.isPreviewSample && (
            <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 shadow-sm">
              <div className="flex items-center gap-2 text-base font-bold text-[var(--foreground)]">
                <FileText className="h-5 w-5 text-[var(--terracotta)]" />
                {isOwner ? "Compare Private Quotations" : "Submit a Private Quotation"}
              </div>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                Competing providers cannot see each other&apos;s quotes. Selecting a preferred provider is not a platform-guaranteed contract.
              </p>

              {!isOwner ? (
                <form onSubmit={handleQuoteSubmit} className="mt-4 space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="number"
                      min={1}
                      value={quoteAmount}
                      onChange={(e) => setQuoteAmount(e.target.value)}
                      placeholder="Total Estimate (₹)"
                      className="rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2 text-sm"
                      required
                    />
                    <input
                      type="text"
                      value={quoteTimeline}
                      onChange={(e) => setQuoteTimeline(e.target.value)}
                      placeholder="Timeline (e.g., 30 days)"
                      className="rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2 text-sm"
                      required
                    />
                  </div>
                  <input
                    type="text"
                    value={quoteScope}
                    onChange={(e) => setQuoteScope(e.target.value)}
                    placeholder="Primary scope & material specification"
                    className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2 text-sm"
                  />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={quoteWarranty}
                      onChange={(e) => setQuoteWarranty(e.target.value)}
                      placeholder="Warranty offered (optional)"
                      className="rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      value={quoteTerms}
                      onChange={(e) => setQuoteTerms(e.target.value)}
                      placeholder="Payment / work terms (optional)"
                      className="rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-[var(--terracotta)] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Submit Private Quotation
                  </button>
                </form>
              ) : (
                <div className="mt-4 space-y-3">
                  {quotations.length === 0 ? (
                    <p className="text-xs text-[var(--muted-foreground)]">
                      No quotations submitted yet.
                    </p>
                  ) : (
                    quotations.map((q) => (
                      <div
                        key={q.id}
                        className="rounded-2xl border border-[var(--border-warm)] bg-[var(--background)] p-4 text-xs"
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span>{q.providerName}</span>
                          <span className="text-[var(--terracotta)]">
                            ₹{q.totalAmount.toLocaleString("en-IN")}
                          </span>
                        </div>
                        <div className="mt-1 text-[var(--muted-foreground)]">
                          Timeline: {q.timelineText}
                          {q.warrantyText ? ` • Warranty: ${q.warrantyText}` : ""}
                        </div>
                        {q.terms && <p className="mt-1">{q.terms}</p>}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {/* Deterministic Two-Way Matches */}
          <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 shadow-sm">
            <h2 className="inline-flex items-center gap-1.5 text-base font-bold text-[var(--foreground)]">
              <Sparkles className="h-4 w-4 text-[var(--terracotta)]" />
              Compatible Two-Way Matches ({matches.length})
            </h2>
            {matches.length === 0 ? (
              <p className="mt-2 text-xs text-[var(--muted-foreground)]">
                No active counterpart match found in this city & category yet.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {matches.map((m) => (
                  <Link
                    key={m.item.id}
                    href={`/listings/${m.item.id}`}
                    className="block rounded-2xl border border-[var(--border-warm)] bg-[var(--background)] p-4 hover:border-[var(--terracotta)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[var(--foreground)]">
                        {m.item.title}
                      </span>
                      <span className="text-xs font-bold text-[var(--terracotta)]">
                        {m.item.priceLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                      Why matched: {m.reasons.join(" • ")}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Action Sidebar */}
        <aside className="space-y-4">
          <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-5 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--muted-foreground)]">
              <Lock className="h-3.5 w-3.5 text-[var(--terracotta)]" />
              Privacy-First Direct Connection
            </div>

            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={handleContactRequest}
                className="w-full rounded-xl bg-[var(--terracotta)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--terracotta-dark)]"
              >
                Request Contact Details
              </button>

              <button
                type="button"
                onClick={handleStartChat}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-warm)] px-4 py-2.5 text-sm font-semibold text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
              >
                <MessageSquare className="h-4 w-4 text-[var(--terracotta)]" />
                In-App Chat
              </button>

              <button
                type="button"
                onClick={handleToggleFavorite}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-warm)] px-4 py-2 text-xs font-semibold text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
              >
                <Heart
                  className={`h-4 w-4 ${
                    favorited ? "fill-[var(--terracotta)] text-[var(--terracotta)]" : ""
                  }`}
                />
                {favorited ? "Saved to Favorites" : "Save Listing"}
              </button>

              <button
                type="button"
                onClick={() => setShowReport(!showReport)}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-medium text-[var(--muted-foreground)] hover:text-red-700"
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                Report Suspicious / Stale Listing
              </button>
            </div>

            {showReport && (
              <form onSubmit={handleReportSubmit} className="mt-4 space-y-2.5 border-t border-[var(--border-warm)] pt-4">
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2 text-xs"
                >
                  <option value="MISLEADING_PRICING">Misleading Pricing / Brokerage</option>
                  <option value="STALE_OR_UNAVAILABLE">Already Rented / Sold / Stale</option>
                  <option value="FAKE_OR_SCAM">Fake Listing / Advance Scam</option>
                  <option value="DUPLICATE">Duplicate Listing</option>
                  <option value="ABUSIVE_CONTENT">Abusive / Prohibited Content</option>
                </select>
                <textarea
                  rows={2}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Optional details for moderators..."
                  className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-red-700 px-3 py-2 text-xs font-semibold text-white"
                >
                  Submit Report
                </button>
              </form>
            )}
          </div>

          {item.kind === "PROPERTY_OFFER" && !isOwner && (
            <form
              onSubmit={handleVisitRequest}
              className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-5 shadow-sm"
            >
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--espresso)]">
                <CalendarClock className="h-4 w-4 text-[var(--terracotta)]" />
                Schedule a Visit Slot
              </div>
              <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">
                Coordinate directly with the owner. Urban Nivas supplies only the scheduling tool, not physical site visits.
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  className="rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-2.5 py-2 text-xs"
                  required
                />
                <input
                  type="time"
                  value={visitTime}
                  onChange={(e) => setVisitTime(e.target.value)}
                  className="rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-2.5 py-2 text-xs"
                  required
                />
              </div>
              <button
                type="submit"
                className="mt-3 w-full rounded-xl bg-[var(--espresso)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--terracotta)]"
              >
                Request 45-Min Visit Slot
              </button>
            </form>
          )}

          <QrCodeCard
            path={`/listings/${item.id}`}
            title={item.title}
            subtitle={`${item.locality}, ${item.cityName} • Scan listing`}
          />
        </aside>
      </div>
    </div>
  );
}

export default function ListingDetailPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl px-4 py-12 text-sm">Loading listing...</div>}>
      <ListingDetailContent />
    </Suspense>
  );
}

"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  ArrowLeft,
  Award,
  BadgeCheck,
  Building2,
  Check,
  Compass,
  FileText,
  Layers,
  Lock,
  MapPin,
  Share2,
  ShieldAlert,
  Star,
} from "lucide-react";
import { ProfessionalProfileView, SAMPLE_PROFESSIONALS } from "@/lib/professionals";
import { ListingCard } from "@/components/ListingCard";
import { QrCodeCard } from "@/components/QrCodeCard";
import { useMarketplace } from "@/components/MarketplaceContext";

const PALETTE_SWATCHES = {
  terracotta: "from-[#c2593f] via-[#a6462e] to-[#6b2d1f] text-white",
  espresso: "from-[#2d2621] via-[#1e1b18] to-[#12100e] text-[#faf7f2]",
  sand: "from-[#e6dac8] via-[#d8c6ad] to-[#c4ae8f] text-[#1e1b18]",
  sage: "from-[#526356] via-[#3f4e43] to-[#2c372f] text-white",
};

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

function ProfessionalProfileContent() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? "";
  const { items } = useMarketplace();

  const localFallback = SAMPLE_PROFESSIONALS.find((p) => p.slug === slug) ?? null;
  const [profile, setProfile] = useState<ProfessionalProfileView | null>(localFallback);
  const [loading, setLoading] = useState(!localFallback);
  const [copied, setCopied] = useState(false);
  const [reviews, setReviews] = useState<
    { id: string; rating: number; comment: string; isVerified: boolean; authorName: string }[]
  >([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewNotice, setReviewNotice] = useState<string | null>(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!profile?.id || profile.isPreviewSample) return;
    let active = true;
    fetch(`/api/reviews?targetId=${encodeURIComponent(profile.id)}`, {
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.reviews)) {
          setReviews(data.reviews);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [profile?.id, profile?.isPreviewSample]);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    fetch(`/api/professionals/${encodeURIComponent(slug)}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.profile) {
          setProfile(data.profile);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-sm text-[var(--muted-foreground)]">
        Loading professional portfolio...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <p className="text-sm text-[var(--muted-foreground)]">
          Professional portfolio not found.
        </p>
        <Link
          href="/professionals"
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--terracotta)]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Professionals Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-20">
      {/* Luxury Architectural Masthead */}
      <section className="border-b border-[var(--border-warm)] bg-gradient-to-b from-[#f3ebe0] to-[var(--background)]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/professionals"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted-foreground)] hover:text-[var(--terracotta)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Professionals Directory
            </Link>

            <button
              type="button"
              onClick={handleCopyShare}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-warm)] bg-white px-4 py-1.5 text-xs font-semibold text-[var(--foreground)] shadow-sm hover:border-[var(--terracotta)]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Profile Link Copied
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5 text-[var(--terracotta)]" />
                  Share Portfolio
                </>
              )}
            </button>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-3 lg:items-end">
            <div className="lg:col-span-2">
              <div className="flex items-start gap-5">
                <div className="font-editorial hidden h-20 w-20 shrink-0 items-center justify-center rounded-3xl border border-[#decbb1] bg-gradient-to-br from-[#faf5ed] to-[#e8d8c2] text-3xl font-bold text-[var(--espresso)] shadow-sm sm:flex">
                  {getInitials(profile.businessName)}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--espresso)] px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white">
                      Independent Studio
                    </span>
                    {profile.isPreviewSample && (
                      <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold text-amber-900">
                        Preview Sample Profile
                      </span>
                    )}
                  </div>

                  <h1 className="font-editorial mt-3 text-3xl font-semibold leading-tight text-[var(--espresso)] sm:text-5xl">
                    {profile.businessName}
                  </h1>
                  <p className="mt-2 text-base font-medium text-[var(--terracotta)]">
                    {profile.headline}
                  </p>
                </div>
              </div>

              <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[var(--muted-foreground)]">
                {profile.bio}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {profile.specialties.map((spec) => (
                  <span
                    key={spec}
                    className="rounded-full border border-[var(--border-warm)] bg-white px-3.5 py-1 text-xs font-medium text-[var(--foreground)]"
                  >
                    {spec}
                  </span>
                ))}
              </div>
            </div>

            {/* Key Credentials Box */}
            <div className="rounded-3xl border border-[#dfd2bf] bg-white p-6 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--brass)]">
                Practice Overview
              </div>

              <dl className="mt-4 space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-[var(--border-warm)] pb-2">
                  <dt className="inline-flex items-center gap-1.5 text-[var(--muted-foreground)]">
                    <MapPin className="h-3.5 w-3.5 text-[var(--terracotta)]" />
                    Primary City
                  </dt>
                  <dd className="font-semibold text-[var(--foreground)]">{profile.cityName}</dd>
                </div>
                <div className="flex items-center justify-between border-b border-[var(--border-warm)] pb-2">
                  <dt className="inline-flex items-center gap-1.5 text-[var(--muted-foreground)]">
                    <Compass className="h-3.5 w-3.5 text-[var(--terracotta)]" />
                    Service Radius
                  </dt>
                  <dd className="font-semibold text-[var(--foreground)]">
                    {profile.serviceRadiusKm} km
                  </dd>
                </div>
                <div className="flex items-center justify-between border-b border-[var(--border-warm)] pb-2">
                  <dt className="inline-flex items-center gap-1.5 text-[var(--muted-foreground)]">
                    <Award className="h-3.5 w-3.5 text-[var(--terracotta)]" />
                    Experience
                  </dt>
                  <dd className="font-semibold text-[var(--foreground)]">
                    {profile.experienceYears}+ Years
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="inline-flex items-center gap-1.5 text-[var(--muted-foreground)]">
                    <FileText className="h-3.5 w-3.5 text-[var(--terracotta)]" />
                    Indicative Pricing
                  </dt>
                  <dd className="font-bold text-[var(--terracotta)]">
                    {profile.indicativeRate}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 flex flex-col gap-2">
                <Link
                  href="/post?flow=SERVICE_REQUIREMENT"
                  className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[var(--terracotta)] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[var(--terracotta-dark)]"
                >
                  Request Private Quotation
                </Link>
                <div className="inline-flex items-center justify-center gap-1 text-[11px] text-[var(--muted-foreground)]">
                  <Lock className="h-3 w-3" />
                  Direct phone shared only with mutual consent
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Verification & Credentials Strip */}
      <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
        <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--foreground)]">
                Verification Status &amp; Credentials
              </h2>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                {profile.credentials}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {profile.verifications.map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800"
                >
                  <BadgeCheck className="h-3.5 w-3.5" />
                  {badge} Checked
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Curated Portfolio Showcase */}
      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
        <div className="flex items-end justify-between border-b border-[var(--border-warm)] pb-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--terracotta)]">
              Portfolio Archive
            </span>
            <h2 className="font-editorial mt-1 text-3xl font-semibold text-[var(--espresso)]">
              Selected Projects &amp; Case Studies
            </h2>
          </div>
          <span className="text-xs font-medium text-[var(--muted-foreground)]">
            {profile.portfolioItems.length} Showcase Item{profile.portfolioItems.length === 1 ? "" : "s"}
          </span>
        </div>

        {profile.portfolioItems.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-dashed border-[var(--border-warm)] bg-[var(--surface)] p-10 text-center text-sm text-[var(--muted-foreground)]">
            No portfolio case studies uploaded yet.
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {profile.portfolioItems.map((work, index) => (
              <article
                key={work.id}
                className="group overflow-hidden rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
              >
                {work.imageUrl ? (
                  <div className="relative h-56 overflow-hidden bg-[var(--surface-muted)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={work.imageUrl}
                      alt={work.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/10" />
                    <div className="absolute left-4 right-4 top-4 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.16em] text-white/90">
                      <span className="rounded-full bg-black/45 px-2.5 py-0.5 backdrop-blur">
                        {work.category}
                      </span>
                      <span className="rounded-full bg-black/45 px-2.5 py-0.5 backdrop-blur">
                        {work.year}
                      </span>
                    </div>
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-amber-200">
                        <Building2 className="h-3 w-3" />
                        Project 0{index + 1}
                      </div>
                      <h3 className="font-editorial mt-0.5 text-2xl font-semibold leading-snug">
                        {work.title}
                      </h3>
                    </div>
                  </div>
                ) : (
                  <div
                    className={`relative flex h-56 flex-col justify-between bg-gradient-to-br p-5 ${
                      PALETTE_SWATCHES[work.palette]
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em] opacity-85">
                      <span>{work.category}</span>
                      <span>{work.year}</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] opacity-80">
                        <Building2 className="h-3.5 w-3.5" />
                        Project 0{index + 1}
                      </div>
                      <h3 className="font-editorial mt-1 text-2xl font-semibold leading-snug">
                        {work.title}
                      </h3>
                    </div>
                  </div>
                )}
                <div className="p-5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--terracotta)]">
                    <MapPin className="h-3.5 w-3.5" />
                    {work.location}
                  </div>
                  <p className="mt-2.5 flex items-start gap-2 text-xs leading-relaxed text-[var(--muted-foreground)]">
                    <Layers className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brass)]" />
                    <span>{work.scopeNote || "Custom residential scope & execution."}</span>
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Active Marketplace Offerings by this Provider */}
      {profile.activeListings.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
          <h2 className="font-editorial text-3xl font-semibold text-[var(--espresso)]">
            Active Service Listings
          </h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {profile.activeListings.map((listing) => (
              <ListingCard key={listing.id} item={listing} allItems={items} />
            ))}
          </div>
        </section>
      )}

      {/* Interaction Feedback & Reviews (No Fabricated Ratings) */}
      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
        <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-editorial text-3xl font-semibold text-[var(--espresso)]">
                Client Interaction Feedback
              </h2>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                Only genuine submitted interaction feedback appears here — never fabricated ratings.
              </p>
            </div>
            <span className="rounded-full bg-[var(--surface-muted)] px-3 py-1 text-xs font-semibold text-[var(--foreground)]">
              {reviews.length} Review{reviews.length === 1 ? "" : "s"}
            </span>
          </div>

          {reviews.length === 0 ? (
            <p className="mt-4 text-xs text-[var(--muted-foreground)]">
              No client feedback submitted yet for this studio.
            </p>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-[var(--border-warm)] bg-[var(--background)] p-4 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[var(--foreground)]">{rev.authorName}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                      <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                      {rev.rating}/5
                    </span>
                  </div>
                  <p className="mt-1.5 text-[var(--muted-foreground)]">{rev.comment}</p>
                  <div className="mt-2 text-[10px] font-medium text-emerald-700">
                    {rev.isVerified ? "Verified Interaction" : "Interaction Feedback"}
                  </div>
                </div>
              ))}
            </div>
          )}

          {!profile.isPreviewSample && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (submittingReview) return;
                setReviewNotice(null);
                setSubmittingReview(true);
                try {
                  const res = await fetch("/api/reviews", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      targetId: profile.id,
                      rating: reviewRating,
                      comment: reviewComment,
                    }),
                  });
                  const data = await res.json().catch(() => ({}));
                  if (!res.ok) {
                    setReviewNotice(data.error ?? "Sign in with OTP to submit feedback.");
                    return;
                  }
                  setReviewComment("");
                  setReviewNotice("Feedback submitted.");
                } catch {
                  setReviewNotice("Network error submitting feedback.");
                } finally {
                  setSubmittingReview(false);
                }
              }}
              className="mt-5 flex flex-col gap-2.5 border-t border-[var(--border-warm)] pt-4 sm:flex-row"
            >
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2 text-xs font-semibold"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} Stars
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share feedback on responsiveness or quotation clarity..."
                className="flex-1 rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2 text-xs"
                required
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="rounded-xl bg-[var(--espresso)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--terracotta)] disabled:opacity-60"
              >
                {submittingReview ? "Posting..." : "Post Feedback"}
              </button>
            </form>
          )}
          {reviewNotice && (
            <p className="mt-2 text-xs font-medium text-[var(--terracotta)]">
              {reviewNotice}
            </p>
          )}
        </div>
      </section>

      {/* Shareable QR & Boundary Reminder */}
      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-3 lg:items-center">
          <div className="lg:col-span-2 flex items-start gap-3 rounded-3xl border border-[var(--border-warm)] bg-[var(--surface-muted)] p-6 text-xs leading-relaxed text-[var(--muted-foreground)]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--terracotta)]" />
            <div>
              <strong className="text-[var(--foreground)]">Independent Practice Policy:</strong>{" "}
              Urban Nivas connects homeowners with independent service providers. Always review itemized quotations, material grades, timelines, and payment milestones directly with the provider before contracting.
            </div>
          </div>

          <QrCodeCard
            path={`/professionals/${profile.slug}`}
            title={profile.businessName}
            subtitle={`${profile.cityName} • Scan to view portfolio`}
          />
        </div>
      </section>
    </div>
  );
}

export default function ProfessionalProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-16 text-sm text-[var(--muted-foreground)]">
          Loading portfolio...
        </div>
      }
    >
      <ProfessionalProfileContent />
    </Suspense>
  );
}

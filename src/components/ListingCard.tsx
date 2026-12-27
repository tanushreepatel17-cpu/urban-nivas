"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  BadgeCheck,
  Clock,
  Heart,
  Lock,
  MapPin,
  MessageSquare,
  Scale,
} from "lucide-react";
import {
  MarketplaceItem,
  findDeterministicMatches,
} from "@/lib/marketplace";
import { useMarketplace } from "./MarketplaceContext";

const KIND_LABELS: Record<MarketplaceItem["kind"], string> = {
  PROPERTY_OFFER: "Property",
  PROPERTY_REQUIREMENT: "Requirement",
  SERVICE_OFFER: "Studio",
  SERVICE_REQUIREMENT: "Service Need",
};

const ROLE_LABELS: Record<MarketplaceItem["advertiserRole"], string> = {
  OWNER: "Owner",
  BROKER: "Broker",
  BUILDER: "Builder",
  INDEPENDENT_PROVIDER: "Independent Pro",
  SEEKER: "Seeker",
};

function formatTimelineLabel(raw: string): string {
  const map: Record<string, string> = {
    IMMEDIATE: "Immediate",
    WITHIN_15_DAYS: "Within 15 days",
    WITHIN_30_DAYS: "Within 30 days",
    FLEXIBLE: "Flexible",
  };
  return map[raw] ?? raw.replaceAll("_", " ").toLowerCase();
}

export function ListingCard({
  item,
  allItems,
}: {
  item: MarketplaceItem;
  allItems: MarketplaceItem[];
}) {
  const { compareIds, toggleCompare, wishlistIds, toggleWishlist } = useMarketplace();
  const isComparing = compareIds.includes(item.id);
  const isWishlisted = wishlistIds.includes(item.id);
  const [contactRequested, setContactRequested] = useState(false);
  const [contactNotice, setContactNotice] = useState<string | null>(null);
  const [showMatches, setShowMatches] = useState(false);

  const matches = findDeterministicMatches(item, allItems);

  const handleConnect = async () => {
    setContactNotice(null);
    if (item.isPreviewSample) {
      setContactNotice(
        "Illustrative preview listing — connect PostgreSQL and sign in with OTP to send live contact requests."
      );
      return;
    }
    try {
      const res = await fetch("/api/contact-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: item.id,
          message: "Interested in connecting regarding this Urban Nivas listing.",
        }),
      });
      if (res.status === 401) {
        setContactNotice("Sign in with Mobile OTP (/login) to send a contact request.");
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setContactNotice(data.error ?? "Could not send request.");
        return;
      }
      setContactRequested(true);
    } catch {
      setContactNotice("Network error sending contact request.");
    }
  };

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] shadow-xs transition-all duration-200 hover:border-[#cbb89d] hover:shadow-md">
      <div>
        {item.coverImage ? (
          <div className="relative h-44 w-full overflow-hidden bg-[var(--surface-muted)]">
            <Link href={`/listings/${item.id}`} className="block h-full w-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.coverImage}
                alt={item.title}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/10" />
            </Link>
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
              <span className="rounded-md bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-[var(--espresso)] shadow-2xs">
                {KIND_LABELS[item.kind]} · {item.intent}
              </span>
              {item.isPreviewSample && (
                <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                  Sample
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => void toggleWishlist(item.id)}
              aria-label={isWishlisted ? "Remove from Wishlist" : "Save to Wishlist"}
              aria-pressed={isWishlisted}
              title={isWishlisted ? "Remove from Wishlist" : "Save to Wishlist"}
              className={`absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border shadow-xs transition-colors ${
                isWishlisted
                  ? "border-[var(--terracotta)] bg-[var(--terracotta)] text-white"
                  : "border-white/70 bg-white/95 text-[var(--espresso)] hover:border-[var(--terracotta)] hover:text-[var(--terracotta)]"
              }`}
            >
              <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
            </button>
            <span className="pointer-events-none absolute bottom-2.5 left-3 rounded-md bg-black/65 px-2 py-0.5 text-[11px] font-medium text-white">
              {ROLE_LABELS[item.advertiserRole]}
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border-warm)] bg-[#f7f2ea] px-4 py-2.5">
            <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-[var(--espresso)] border border-[var(--border-warm)]">
              {KIND_LABELS[item.kind]} · {item.intent}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-[var(--terracotta)]">
                {ROLE_LABELS[item.advertiserRole]}
              </span>
              <button
                type="button"
                onClick={() => void toggleWishlist(item.id)}
                aria-label={isWishlisted ? "Remove from Wishlist" : "Save to Wishlist"}
                aria-pressed={isWishlisted}
                title={isWishlisted ? "Remove from Wishlist" : "Save to Wishlist"}
                className={`inline-flex h-7 w-7 items-center justify-center rounded-full border transition-colors ${
                  isWishlisted
                    ? "border-[var(--terracotta)] bg-[var(--terracotta)] text-white"
                    : "border-[var(--border-warm)] bg-white text-[var(--espresso)] hover:border-[var(--terracotta)] hover:text-[var(--terracotta)]"
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${isWishlisted ? "fill-current" : ""}`} />
              </button>
            </div>
          </div>
        )}

        <div className="p-4">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-base font-bold tracking-tight text-[var(--terracotta)]">
              {item.priceLabel}
            </span>
            {item.verifications.length > 0 && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                <BadgeCheck className="h-3.5 w-3.5" />
                {item.verifications[0]}
                {item.verifications.length > 1 ? ` +${item.verifications.length - 1}` : ""}
              </span>
            )}
          </div>

          <h3 className="mt-1 text-base font-bold leading-snug text-[var(--espresso)]">
            <Link
              href={`/listings/${item.id}`}
              className="inline-flex items-start gap-1 hover:text-[var(--terracotta)] transition-colors"
            >
              <span>{item.title}</span>
              <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-40 group-hover:opacity-100 transition-opacity" />
            </Link>
          </h3>

          <div className="mt-1 flex items-center gap-1 text-xs text-[var(--muted-foreground)]">
            <MapPin className="h-3.5 w-3.5 text-[var(--terracotta)] shrink-0" />
            <span>
              {item.locality}, {item.cityName}
            </span>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-[var(--muted-foreground)] line-clamp-2">
            {item.description}
          </p>

          {(item.areaLabel || item.furnishing || item.brokerageLabel || item.depositLabel || item.timeline) && (
            <div className="mt-2.5 flex flex-wrap gap-x-2.5 gap-y-0.5 border-t border-[var(--border-warm)]/60 pt-2 text-[11px] text-[var(--muted-foreground)]">
              {item.areaLabel && <span>{item.areaLabel}</span>}
              {item.furnishing && <span>· {item.furnishing}</span>}
              {item.depositLabel && <span>· {item.depositLabel}</span>}
              {item.brokerageLabel && <span>· {item.brokerageLabel}</span>}
              {item.timeline && <span>· {formatTimelineLabel(item.timeline)}</span>}
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-[var(--border-warm)] bg-[#fcfaf7] px-4 py-3">
        <div className="flex items-center justify-between text-[11px] text-[var(--muted-foreground)]">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {item.lastConfirmedAt}
          </span>
          <span className="inline-flex items-center gap-1">
            <Lock className="h-3 w-3" />
            Private contact
          </span>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleConnect}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
              contactRequested
                ? "bg-emerald-700 text-white"
                : "bg-[var(--espresso)] text-white hover:bg-[var(--terracotta)]"
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            {contactRequested ? "Request Sent" : "Connect"}
          </button>

          <button
            type="button"
            onClick={() => setShowMatches(!showMatches)}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-warm)] bg-white px-3 py-2 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--terracotta)]"
          >
            Matches ({matches.length})
          </button>

          {item.kind === "PROPERTY_OFFER" && (
            <button
              type="button"
              onClick={() => toggleCompare(item.id)}
              title="Compare side-by-side"
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                isComparing
                  ? "border-[var(--espresso)] bg-[var(--espresso)] text-white"
                  : "border-[var(--border-warm)] bg-white text-[var(--foreground)] hover:border-[var(--terracotta)]"
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
              {isComparing ? "Added" : "Compare"}
            </button>
          )}
        </div>

        {contactNotice && (
          <p className="mt-2 text-[11px] font-medium text-[var(--terracotta)]">
            {contactNotice}
          </p>
        )}

        {showMatches && (
          <div className="mt-3 rounded-2xl border border-[var(--border-warm)] bg-white p-3 text-xs">
            <p className="font-semibold text-[var(--foreground)]">
              Deterministic Two-Way Matches:
            </p>
            {matches.length === 0 ? (
              <p className="mt-1 text-[var(--muted-foreground)]">
                No active counterpart match in this city/category yet.
              </p>
            ) : (
              <ul className="mt-2 space-y-2">
                {matches.map((m) => (
                  <li
                    key={m.item.id}
                    className="rounded-xl border border-[var(--border-warm)] bg-[var(--background)] p-2.5"
                  >
                    <Link
                      href={`/listings/${m.item.id}`}
                      className="font-semibold text-[var(--foreground)] hover:text-[var(--terracotta)]"
                    >
                      {m.item.title}
                    </Link>
                    <div className="text-[11px] text-[var(--terracotta)]">
                      {m.item.priceLabel} • {m.item.locality}
                    </div>
                    <div className="mt-1 text-[11px] text-[var(--muted-foreground)]">
                      Why matched: {m.reasons.join(" • ")}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

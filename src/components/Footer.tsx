"use client";

import Link from "next/link";
import { ArrowUpRight, Building2, ShieldCheck } from "lucide-react";
import { CITIES } from "@/lib/marketplace";
import { useMarketplace } from "./MarketplaceContext";

export function Footer() {
  const { t } = useMarketplace();

  return (
    <footer className="mt-auto border-t border-[#2d2621] bg-[#171412] text-[#ede6dc]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        {/* Top Row: Brand & Editorial Tagline */}
        <div className="grid gap-10 border-b border-white/10 pb-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--terracotta)] text-white shadow-sm">
                <Building2 className="h-5 w-5" />
              </span>
              <div>
                <span className="block text-lg font-bold tracking-tight text-white">
                  {t.brand}
                </span>
                <span className="block text-xs font-medium text-[#d6a972]">
                  {t.tagline}
                </span>
              </div>
            </Link>
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-stone-400">
              {t.positioning}. Connecting property owners, buyers, tenants, and independent home-service professionals transparently across local neighbourhoods.
            </p>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {CITIES.map((city) => (
                <Link
                  key={city.slug}
                  href={`/explore?city=${city.slug}`}
                  className="rounded-full border border-white/15 px-3 py-1 text-[11px] font-medium text-stone-300 transition-colors hover:border-[var(--terracotta)] hover:text-white"
                >
                  {city.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="md:col-span-2 md:col-start-6">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#d6a972]">
              Marketplace
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-stone-300">
              <li>
                <Link href="/explore?tab=buy" className="hover:text-white transition-colors">
                  Buy Property
                </Link>
              </li>
              <li>
                <Link href="/explore?tab=rent" className="hover:text-white transition-colors">
                  Rent Property
                </Link>
              </li>
              <li>
                <Link href="/explore?tab=services" className="hover:text-white transition-colors">
                  Home Services
                </Link>
              </li>
              <li>
                <Link href="/professionals" className="hover:text-white transition-colors">
                  Studios &amp; Portfolios
                </Link>
              </li>
              <li>
                <Link href="/explore?tab=requirements" className="hover:text-white transition-colors">
                  Requirements Feed
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#d6a972]">
              Post &amp; Manage
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-stone-300">
              <li>
                <Link href="/post?flow=PROPERTY_OFFER" className="hover:text-white transition-colors">
                  List a Property
                </Link>
              </li>
              <li>
                <Link href="/post?flow=PROPERTY_REQUIREMENT" className="hover:text-white transition-colors">
                  Post Property Need
                </Link>
              </li>
              <li>
                <Link href="/post?flow=SERVICE_OFFER" className="hover:text-white transition-colors">
                  Offer a Service
                </Link>
              </li>
              <li>
                <Link href="/post?flow=SERVICE_REQUIREMENT" className="hover:text-white transition-colors">
                  Request Quotations
                </Link>
              </li>
              <li>
                <Link href="/professionals/manage" className="inline-flex items-center gap-1 hover:text-white transition-colors">
                  Create Studio Profile <ArrowUpRight className="h-3 w-3" />
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-white transition-colors">
                  User Wishlist Dashboard
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-white transition-colors">
                  Publisher Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#d6a972]">
              Platform Boundary
            </h3>
            <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-[11px] leading-relaxed text-stone-300">
              <div className="mb-1.5 inline-flex items-center gap-1.5 font-semibold text-white">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                Neutral Discovery Bridge
              </div>
              <p>{t.boundaryNotice}</p>
              <div className="mt-3 flex flex-wrap gap-3 border-t border-white/10 pt-2.5 text-[11px] font-semibold text-[#e6b785]">
                <Link href="/safety" className="hover:underline">Safety Center</Link>
                <Link href="/about" className="hover:underline">About</Link>
                <Link href="/faq" className="hover:underline">FAQ</Link>
                <Link href="/pricing" className="hover:underline">Pricing</Link>
                <Link href="/insights" className="hover:underline">Locality Insights</Link>
                <Link href="/compare" className="hover:underline">Compare</Link>
                <Link href="/terms" className="hover:underline">Terms</Link>
                <Link href="/privacy" className="hover:underline">Privacy</Link>
                <Link href="/listing-rules" className="hover:underline">Listing Rules</Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal / Brand Strip */}
        <div className="mt-8 flex flex-col items-start justify-between gap-3 text-[11px] text-stone-400 sm:flex-row sm:items-center">
          <span>© 2026 Urban Nivas • {t.tagline}</span>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/wishlist" className="hover:text-white transition-colors">
              User Wishlist Dashboard
            </Link>
            <Link href="/dashboard" className="hover:text-white transition-colors">
              Publisher Dashboard
            </Link>
            <Link href="/admin" className="hover:text-white transition-colors">
              Admin Dashboard
            </Link>
            <Link href="/login" className="hover:text-white transition-colors">
              Mobile OTP Sign In
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

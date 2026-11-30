"use client";

import Link from "next/link";
import { ArrowLeft, BadgeCheck, Scale, X } from "lucide-react";
import { useMarketplace } from "@/components/MarketplaceContext";

export default function ComparePage() {
  const { compareIds, items, toggleCompare, clearCompare } = useMarketplace();
  const selected = items.filter((i) => compareIds.includes(i.id));

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)] hover:text-[var(--terracotta)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Explore
          </Link>
          <h1 className="font-editorial mt-2 text-3xl font-semibold text-[var(--espresso)] sm:text-4xl">
            Side-by-Side Property Comparison
          </h1>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            Compare rent, deposit, brokerage disclosure, area, and verification checks clearly.
          </p>
        </div>

        {selected.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {selected.length < 3 && (
              <Link
                href="/explore?tab=rent"
                className="rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--terracotta)]"
              >
                + Add Property
              </Link>
            )}
            <button
              type="button"
              onClick={clearCompare}
              className="rounded-xl border border-[var(--border-warm)] px-4 py-2 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--terracotta)]"
            >
              Clear All
            </button>
          </div>
        )}
      </div>

      {selected.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-[var(--border-warm)] bg-[var(--surface)] p-12 text-center">
          <Scale className="mx-auto h-10 w-10 text-[var(--terracotta)]" />
          <h2 className="font-editorial mt-3 text-2xl font-semibold text-[var(--espresso)]">
            No properties selected yet
          </h2>
          <p className="mt-1.5 text-xs text-[var(--muted-foreground)]">
            Click &ldquo;Compare&rdquo; on up to 3 property cards in Explore to compare them side by side.
          </p>
          <Link
            href="/explore"
            className="mt-5 inline-block rounded-xl bg-[var(--espresso)] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[var(--terracotta)]"
          >
            Browse Properties
          </Link>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] shadow-sm">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-warm)] bg-[#f7f2ea]">
                <th className="p-4 font-semibold uppercase tracking-wider text-[var(--muted-foreground)] w-44">
                  Attribute
                </th>
                {selected.map((item) => (
                  <th key={item.id} className="p-4 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/listings/${item.id}`}
                        className="font-editorial text-lg font-semibold text-[var(--espresso)] hover:text-[var(--terracotta)]"
                      >
                        {item.title}
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleCompare(item.id)}
                        aria-label={`Remove ${item.title}`}
                        className="rounded-full p-1 text-[var(--muted-foreground)] hover:bg-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-warm)]">
              <tr>
                <td className="p-4 font-semibold text-[var(--foreground)]">Price / Rent</td>
                {selected.map((item) => (
                  <td key={item.id} className="p-4 font-bold text-[var(--terracotta)]">
                    {item.priceLabel}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[var(--foreground)]">Security Deposit</td>
                {selected.map((item) => (
                  <td key={item.id} className="p-4 text-[var(--muted-foreground)]">
                    {item.depositLabel ?? "—"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[var(--foreground)]">Brokerage Disclosure</td>
                {selected.map((item) => (
                  <td key={item.id} className="p-4 text-[var(--foreground)]">
                    {item.brokerageLabel ?? item.advertiserRole}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[var(--foreground)]">Locality &amp; City</td>
                {selected.map((item) => (
                  <td key={item.id} className="p-4 text-[var(--muted-foreground)]">
                    {item.locality}, {item.cityName}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[var(--foreground)]">Area / BHK</td>
                {selected.map((item) => (
                  <td key={item.id} className="p-4 text-[var(--muted-foreground)]">
                    {[item.bhk ? `${item.bhk} BHK` : null, item.areaLabel]
                      .filter(Boolean)
                      .join(" • ") || "—"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[var(--foreground)]">Furnishing</td>
                {selected.map((item) => (
                  <td key={item.id} className="p-4 text-[var(--muted-foreground)]">
                    {item.furnishing ?? "—"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[var(--foreground)]">Verifications</td>
                {selected.map((item) => (
                  <td key={item.id} className="p-4">
                    <div className="flex flex-wrap gap-1">
                      {item.verifications.map((v) => (
                        <span
                          key={v}
                          className="inline-flex items-center gap-1 rounded-md border border-[var(--border-warm)] px-2 py-0.5 text-[10px] font-medium"
                        >
                          <BadgeCheck className="h-3 w-3 text-emerald-600" />
                          {v}
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[var(--foreground)]">Availability</td>
                {selected.map((item) => (
                  <td key={item.id} className="p-4 text-[var(--muted-foreground)]">
                    {item.lastConfirmedAt}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[var(--foreground)]">Details</td>
                {selected.map((item) => (
                  <td key={item.id} className="p-4">
                    <Link
                      href={`/listings/${item.id}`}
                      className="inline-flex rounded-xl bg-[var(--espresso)] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--terracotta)]"
                    >
                      View Listing
                    </Link>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

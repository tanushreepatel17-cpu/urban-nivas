"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertCircle, Compass, MapPin, TrendingUp } from "lucide-react";

const LOCALITY_BANDS = [
  {
    city: "Indore",
    locality: "Vijay Nagar",
    rent2Bhk: "₹13,000 – ₹18,500 / mo",
    plotSqft: "₹4,800 – ₹6,500 / sq.ft",
    notes: "High student & IT family rental demand near Scheme 54 and MR-10.",
  },
  {
    city: "Indore",
    locality: "Palasia",
    rent2Bhk: "₹15,000 – ₹22,000 / mo",
    plotSqft: "₹7,000 – ₹10,500 / sq.ft",
    notes: "Central residential & boutique interior renovation activity.",
  },
  {
    city: "Indore",
    locality: "Super Corridor",
    rent2Bhk: "₹9,500 – ₹14,000 / mo",
    plotSqft: "₹3,200 – ₹4,600 / sq.ft",
    notes: "Active residential plot purchases and new duplex construction.",
  },
  {
    city: "Indore",
    locality: "Bhawarkua",
    rent2Bhk: "₹10,500 – ₹15,000 / mo",
    plotSqft: "₹4,200 – ₹5,800 / sq.ft",
    notes: "Strong single-room, PG, and student rental turnover.",
  },
  {
    city: "Jabalpur",
    locality: "ITI / Adhartal",
    rent2Bhk: "₹6,500 – ₹11,500 / mo",
    plotSqft: "₹2,400 – ₹3,800 / sq.ft",
    notes: "Student rooms, PGs, and budget 1–2 BHK family rentals near ITI & Adhartal.",
  },
  {
    city: "Jabalpur",
    locality: "Civil Lines / Napier Town",
    rent2Bhk: "₹11,000 – ₹16,500 / mo",
    plotSqft: "₹3,800 – ₹5,600 / sq.ft",
    notes: "Established residential neighbourhoods with steady waterproofing & renovation demand.",
  },
  {
    city: "Bhopal",
    locality: "Arera Colony / MP Nagar",
    rent2Bhk: "₹13,500 – ₹20,000 / mo",
    plotSqft: "₹4,600 – ₹7,200 / sq.ft",
    notes: "Mixed family rentals, independent houses, and commercial offices.",
  },
];

export default function LocalityInsightsPage() {
  const [cityFilter, setCityFilter] = useState("All");
  const visible = LOCALITY_BANDS.filter(
    (b) => cityFilter === "All" || b.city === cityFilter
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-[var(--border-warm)] bg-gradient-to-b from-[#f3ebe0] to-[var(--surface)] p-7">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--terracotta)]">
          <TrendingUp className="h-4 w-4" />
          Illustrative Locality Guide
        </span>
        <h1 className="font-editorial mt-2 text-3xl font-semibold text-[var(--espresso)] sm:text-5xl">
          Locality Rent &amp; Plot Reference Bands
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[var(--muted-foreground)]">
          Broad illustrative local price bands across launch cities to orient your search before checking live confirmed listings.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {["All", "Indore", "Jabalpur", "Bhopal"].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCityFilter(c)}
              className={`rounded-xl px-4 py-1.5 text-xs font-semibold ${
                cityFilter === c
                  ? "bg-[var(--espresso)] text-white"
                  : "border border-[var(--border-warm)] bg-white text-[var(--foreground)]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((band) => (
          <div
            key={`${band.city}-${band.locality}`}
            className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-5 shadow-sm"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 font-semibold text-[var(--terracotta)]">
                <MapPin className="h-3.5 w-3.5" />
                {band.city}
              </span>
              <Compass className="h-4 w-4 text-[var(--brass)]" />
            </div>
            <h2 className="font-editorial mt-2 text-2xl font-semibold text-[var(--espresso)]">
              {band.locality}
            </h2>

            <dl className="mt-4 space-y-2 rounded-2xl border border-[var(--border-warm)] bg-[var(--background)] p-3.5 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-[var(--muted-foreground)]">2 BHK Rent Range</dt>
                <dd className="font-bold text-[var(--foreground)]">{band.rent2Bhk}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[var(--muted-foreground)]">Plot Reference</dt>
                <dd className="font-bold text-[var(--terracotta)]">{band.plotSqft}</dd>
              </div>
            </dl>

            <p className="mt-3 text-xs leading-relaxed text-[var(--muted-foreground)]">
              {band.notes}
            </p>
            <Link
              href={`/explore?city=${band.city.toLowerCase()}&q=${encodeURIComponent(band.locality)}`}
              className="mt-4 inline-block text-xs font-semibold text-[var(--espresso)] underline hover:text-[var(--terracotta)]"
            >
              Check Live Listings in {band.locality} →
            </Link>
          </div>
        ))}
      </div>

      {/* Explicit Assumptions & Uncertainty Notice (Spec Section 13) */}
      <div className="mt-10 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          <strong>Assumptions &amp; Uncertainty Disclaimer:</strong> These ranges are broad illustrative reference bands for planning only — not formal property appraisals or guaranteed transaction prices. Actual rents and plot prices vary significantly based on road width, facing, age, furnishing, legal title, and exact micro-location.
        </p>
      </div>
    </div>
  );
}

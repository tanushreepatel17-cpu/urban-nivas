"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Award,
  BadgeCheck,
  Compass,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
} from "lucide-react";
import { CITIES } from "@/lib/marketplace";
import { ProfessionalProfileView, SAMPLE_PROFESSIONALS } from "@/lib/professionals";
import { useMarketplace } from "@/components/MarketplaceContext";

const SPECIALTY_PILLS = [
  "All Specialties",
  "Interior Design",
  "Architecture",
  "Modular Kitchens",
  "Waterproofing",
  "Home Renovation",
  "Structural Engineering",
];

function formatProfessionalsError(message?: string) {
  return message ?? "Unable to load live professionals directory. Showing curated sample studios.";
}

export default function ProfessionalsDirectoryPage() {
  const { selectedCity } = useMarketplace();
  const [cityFilter, setCityFilter] = useState<string>(selectedCity || "all");
  const [specialtyFilter, setSpecialtyFilter] = useState<string>("All Specialties");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [profiles, setProfiles] = useState<ProfessionalProfileView[]>(SAMPLE_PROFESSIONALS);
  const [source, setSource] = useState<"postgresql" | "preview-fallback">("preview-fallback");
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (cityFilter !== "all") params.set("city", cityFilter);
    if (specialtyFilter !== "All Specialties") params.set("specialty", specialtyFilter);

    fetch(`/api/professionals?${params.toString()}`, { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          if (active) setLoadError(formatProfessionalsError(errData.error));
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (!active || !data) return;
        setLoadError(null);
        if (data.source === "postgresql" && Array.isArray(data.professionals)) {
          setSource("postgresql");
          setProfiles(data.professionals);
        } else if (Array.isArray(data.professionals)) {
          setSource("preview-fallback");
          setProfiles(data.professionals);
        }
      })
      .catch(() => {
        if (active) setLoadError(formatProfessionalsError());
      });

    return () => {
      active = false;
    };
  }, [cityFilter, specialtyFilter]);

  const visibleProfiles = profiles.filter((p) => {
    if (cityFilter !== "all" && p.citySlug !== cityFilter) return false;
    if (
      specialtyFilter !== "All Specialties" &&
      !p.specialties.some((s) => s.toLowerCase().includes(specialtyFilter.toLowerCase()))
    ) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay = `${p.businessName} ${p.headline} ${p.specialties.join(" ")} ${p.cityName}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="pb-20">
      {/* Masthead */}
      <section className="relative overflow-hidden border-b border-[var(--border-warm)] bg-gradient-to-b from-[#f4ede2] via-[#faf7f2] to-[#faf7f2]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-12">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-lg border border-[#d9cbb8] bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--brass)]">
                <Award className="h-3.5 w-3.5 text-[var(--terracotta)]" />
                Independent Studios &amp; Contractors
              </div>
              <h1 className="font-editorial mt-3 text-3xl font-semibold leading-tight tracking-tight text-[var(--espresso)] sm:text-5xl">
                Architects, Interior Designers &amp; Builders
              </h1>
              <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                Review specialties, service radius, and verification checks, then request private quotes directly.
              </p>
            </div>

            <div className="flex flex-col items-start gap-1.5 sm:items-end">
              <Link
                href="/professionals/manage"
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--espresso)] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-sm transition-colors hover:bg-[var(--terracotta)]"
              >
                <Plus className="h-4 w-4" />
                List Your Studio Profile
              </Link>
              <span className="text-[11px] text-[var(--muted-foreground)]">
                {source === "postgresql"
                  ? "Live directory • Independent providers"
                  : "Preview showcase • Connect DB for live portfolios"}
              </span>
            </div>
          </div>

          {/* Search & Specialty Filter Bar */}
          <div className="mt-7 rounded-2xl border border-[var(--border-warm)] bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search studio name, modular kitchen, builder..."
                  className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] py-2.5 pl-10 pr-4 text-sm text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--terracotta)]"
                />
              </div>

              <select
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-4 py-2.5 text-sm font-medium text-[var(--foreground)]"
              >
                <option value="all">All Cities</option>
                {CITIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-3.5 flex flex-wrap gap-2">
              {SPECIALTY_PILLS.map((pill) => (
                <button
                  key={pill}
                  type="button"
                  onClick={() => setSpecialtyFilter(pill)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                    specialtyFilter === pill
                      ? "bg-[var(--espresso)] text-white"
                      : "border border-[var(--border-warm)] bg-[var(--background)] text-[var(--muted-foreground)] hover:border-[var(--terracotta)] hover:text-[var(--foreground)]"
                  }`}
                >
                  {pill}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Essential Cards Grid */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        {loadError && (
          <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
            {loadError}
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleProfiles.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-[var(--border-warm)] bg-[var(--surface)] p-12 text-center text-sm text-[var(--muted-foreground)]">
              No professional portfolios match these filters yet.{" "}
              <Link
                href="/professionals/manage"
                className="font-semibold text-[var(--terracotta)] underline"
              >
                Publish the first studio profile
              </Link>
              .
            </div>
          ) : (
            visibleProfiles.map((pro) => (
              <article
                key={pro.id}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#cbb89d] hover:shadow-md"
              >
                <div>
                  <Link
                    href={`/professionals/${pro.slug}`}
                    className="relative block h-44 w-full overflow-hidden bg-[var(--surface-muted)]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={pro.coverImage ?? "/images/hero-residence.jpg"}
                      alt={pro.businessName}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />
                    <div className="absolute bottom-3 left-3.5 flex items-center gap-2 text-[11px] font-medium text-white">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-black/60 px-2.5 py-0.5">
                        <MapPin className="h-3 w-3 text-amber-300" />
                        {pro.cityName}
                      </span>
                      <span className="rounded-lg bg-black/60 px-2.5 py-0.5">
                        {pro.experienceYears}+ yrs exp
                      </span>
                    </div>
                  </Link>

                  <div className="p-5 pb-0">
                    <h2 className="font-editorial text-2xl font-semibold leading-tight text-[var(--espresso)] group-hover:text-[var(--terracotta)] transition-colors">
                      <Link href={`/professionals/${pro.slug}`}>{pro.businessName}</Link>
                    </h2>

                    <p className="mt-2 text-xs leading-relaxed text-[var(--muted-foreground)] line-clamp-2">
                      {pro.headline}
                    </p>

                    {/* Top Specialties */}
                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {pro.specialties.slice(0, 3).map((spec) => (
                        <span
                          key={spec}
                          className="rounded-md bg-[var(--surface-muted)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--foreground)]"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-5 border-t border-[var(--border-warm)] px-5 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[var(--terracotta)]">
                      {pro.indicativeRate}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-[var(--muted-foreground)]">
                      <Compass className="h-3.5 w-3.5" />
                      {pro.serviceRadiusKm} km radius
                    </span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {pro.verifications.map((v) => (
                      <span
                        key={v}
                        className="inline-flex items-center gap-1 rounded-md border border-[var(--border-warm)] px-2 py-0.5 text-[10px] font-medium text-[var(--foreground)]"
                      >
                        <BadgeCheck className="h-3 w-3 text-emerald-600" />
                        {v}
                      </span>
                    ))}
                    {pro.isPreviewSample && (
                      <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-800">
                        Preview Sample
                      </span>
                    )}
                  </div>

                  <Link
                    href={`/professionals/${pro.slug}`}
                    className="mt-3.5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--espresso)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--terracotta)]"
                  >
                    View Portfolio
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))
          )}
        </div>

        {/* Independent Practice Transparency Footer */}
        <div className="mt-10 flex items-start gap-3 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-4 text-xs leading-relaxed text-[var(--muted-foreground)]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--terracotta)]" />
          <p>
            <strong>Independent Professionals Notice:</strong> Studios listed here operate independently. Verification badges indicate only the specific checks completed (Mobile OTP, Identity, or Business Credentials) and do not constitute an endorsement, workmanship warranty, or project guarantee by Urban Nivas.
          </p>
        </div>
      </section>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  Hammer,
  Home,
  KeyRound,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
} from "lucide-react";
import { CATEGORIES, CITIES } from "@/lib/marketplace";
import { SAMPLE_PROFESSIONALS } from "@/lib/professionals";
import { useMarketplace } from "@/components/MarketplaceContext";
import { ListingCard } from "@/components/ListingCard";
import { HomeownerGuidesSection } from "@/components/HomeownerGuidesSection";

type HeroTab = "buy" | "rent" | "services" | "requirements";

const HERO_SHOWCASES = [
  {
    id: "residences",
    label: "01 Residences",
    image: "/images/hero-residence.jpg",
    insetImage: "/images/bespoke-woodwork.jpg",
    eyebrow: "Direct Owner Rentals & Sales",
    title: "Sunlit Homes Without Hidden Brokerage",
    matchBadge: "Two-Way Match: Offer ↔ Requirement",
    href: "/explore?tab=rent",
  },
  {
    id: "studios",
    label: "02 Studios",
    image: "/images/modular-kitchen.jpg",
    insetImage: "/images/hero-residence.jpg",
    eyebrow: "Independent Design Studios",
    title: "Bespoke Kitchens & Itemized Quotes",
    matchBadge: "Private Itemized Quotations",
    href: "/professionals",
  },
  {
    id: "architecture",
    label: "03 Plots & Build",
    image: "/images/duplex-elevation.jpg",
    insetImage: "/images/modular-kitchen.jpg",
    eyebrow: "Plots, Villas & Civil Engineers",
    title: "Plan Your Plot With Local Specialists",
    matchBadge: "Direct Owner & Studio Discovery",
    href: "/explore?tab=buy",
  },
] as const;

function getSmartPromptChips(citySlug: string) {
  if (citySlug === "jabalpur") {
    return [
      { label: "Room near ITI Jabalpur", tab: "rent" as HeroTab, q: "ITI" },
      { label: "2 BHK Civil Lines", tab: "rent" as HeroTab, q: "Civil Lines" },
      { label: "Need Room near ITI", tab: "requirements" as HeroTab, q: "ITI" },
      { label: "Renovation Jabalpur", tab: "services" as HeroTab, q: "Renovation" },
    ];
  }
  const activeCity = CITIES.find((c) => c.slug === citySlug) ?? CITIES[0];
  const loc1 = activeCity.localities[0] ?? "Vijay Nagar";
  const loc2 = activeCity.localities[1] ?? loc1;
  return [
    { label: `2 BHK in ${loc1}`, tab: "rent" as HeroTab, q: loc1 },
    { label: "Modular Kitchen Studio", tab: "services" as HeroTab, q: "Modular Kitchen" },
    { label: "East-Facing Plot", tab: "buy" as HeroTab, q: "Plot" },
    { label: `Need Flat in ${loc2}`, tab: "requirements" as HeroTab, q: loc2 },
  ];
}

export default function HomePage() {
  const router = useRouter();
  const { locale, t, selectedCity, setSelectedCity, items } = useMarketplace();
  const [heroTab, setHeroTab] = useState<HeroTab>("rent");
  const [query, setQuery] = useState("");
  const [activeSlide, setActiveSlide] = useState(0);

  const showcase = HERO_SHOWCASES[activeSlide];
  const activeCityObj = CITIES.find((c) => c.slug === selectedCity) ?? CITIES[0];
  const smartPromptChips = getSmartPromptChips(selectedCity);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({
      tab: heroTab,
      city: selectedCity,
    });
    if (query.trim()) params.set("q", query.trim());
    router.push(`/explore?${params.toString()}`);
  };

  const handleSmartChip = (chip: { label: string; tab: HeroTab; q: string }) => {
    const params = new URLSearchParams({
      tab: chip.tab,
      city: selectedCity,
      q: chip.q,
    });
    router.push(`/explore?${params.toString()}`);
  };

  const cityItems = items.filter((i) => i.citySlug === selectedCity);
  const propertyItems = cityItems.filter((i) => i.kind === "PROPERTY_OFFER");
  const requirementItems = cityItems.filter(
    (i) => i.kind === "PROPERTY_REQUIREMENT" || i.kind === "SERVICE_REQUIREMENT"
  );

  return (
    <div className="bg-[#faf7f2] pb-14 text-[#1e1b18]">
      {/* Hero & Search */}
      <section className="relative overflow-hidden border-b border-[var(--border-warm)] bg-[#f7f1e7]">
        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            {/* Left Search Column */}
            <div className="lg:col-span-6">
              {locale === "en" ? (
                <h1 className="font-editorial text-4xl font-semibold leading-[1.06] tracking-tight text-[var(--espresso)] sm:text-5xl">
                  Find your next{" "}
                  <span className="text-[var(--terracotta)]">home</span> or local{" "}
                  <span className="text-[var(--terracotta)]">service studio</span>
                </h1>
              ) : (
                <h1 className="font-editorial text-4xl font-semibold leading-[1.08] tracking-tight text-[var(--espresso)] sm:text-5xl">
                  {t.hero.title}
                </h1>
              )}

              <p className="mt-3 max-w-lg text-sm text-[var(--muted-foreground)] sm:text-base">
                Buy, rent, or connect directly with property owners and local professionals — zero platform brokerage.
              </p>

              {/* Search Card */}
              <div className="mt-5 rounded-2xl border border-[#dfd3c1] bg-white p-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-warm)] pb-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    {(["buy", "rent", "services", "requirements"] as HeroTab[]).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setHeroTab(tab)}
                        className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          heroTab === tab
                            ? "bg-[var(--espresso)] text-white"
                            : "text-[var(--muted-foreground)] hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
                        }`}
                      >
                        {t.hero.tabs[tab]}
                      </button>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleSearch} className="mt-3.5 flex flex-col gap-2 sm:flex-row">
                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2.5 text-sm font-semibold text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--terracotta)]"
                  >
                    {CITIES.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {locale === "hi" ? c.nameHi : c.name}
                      </option>
                    ))}
                  </select>

                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={t.hero.searchPlaceholder}
                      className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] py-2.5 pl-9 pr-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--terracotta)]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--terracotta)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--terracotta-dark)]"
                  >
                    <Search className="h-4 w-4" />
                    {t.hero.searchButton}
                  </button>
                </form>

                {/* Quick Search Chips */}
                <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="font-semibold text-[var(--muted-foreground)]">Popular:</span>
                  {smartPromptChips.map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => handleSmartChip(chip)}
                      className="rounded-md border border-[var(--border-warm)] bg-[var(--background)] px-2.5 py-1 font-medium text-[var(--foreground)] transition-colors hover:border-[var(--terracotta)] hover:text-[var(--terracotta)]"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>

                {/* 4-Flow Quick Links */}
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--border-warm)] pt-2.5 text-[11px] text-[var(--muted-foreground)]">
                  <span className="font-semibold">Post free:</span>
                  <Link
                    href="/post?flow=PROPERTY_OFFER"
                    className="font-semibold text-[var(--espresso)] hover:text-[var(--terracotta)]"
                  >
                    Property
                  </Link>
                  <span>·</span>
                  <Link
                    href="/post?flow=PROPERTY_REQUIREMENT"
                    className="font-semibold text-[var(--espresso)] hover:text-[var(--terracotta)]"
                  >
                    Property Need
                  </Link>
                  <span>·</span>
                  <Link
                    href="/post?flow=SERVICE_OFFER"
                    className="font-semibold text-[var(--espresso)] hover:text-[var(--terracotta)]"
                  >
                    Service
                  </Link>
                  <span>·</span>
                  <Link
                    href="/post?flow=SERVICE_REQUIREMENT"
                    className="font-semibold text-[var(--espresso)] hover:text-[var(--terracotta)]"
                  >
                    Request Quote
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Showcase */}
            <div className="lg:col-span-6">
              <div className="mx-auto max-w-xl">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {HERO_SHOWCASES.map((slide, idx) => (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                          activeSlide === idx
                            ? "bg-[var(--espresso)] text-white"
                            : "border border-[#dfd2bf] bg-white text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                        }`}
                      >
                        {slide.label}
                      </button>
                    ))}
                  </div>
                  <Link
                    href="/professionals"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--terracotta)] hover:underline"
                  >
                    All Studios <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="overflow-hidden rounded-2xl border border-[#dfd2bf] bg-white p-2 shadow-sm">
                  <div className="relative h-[320px] overflow-hidden rounded-xl sm:h-[360px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={showcase.image}
                      alt={showcase.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1a1613]/80 via-[#1a1613]/15 to-transparent" />

                    <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 text-white">
                      <div>
                        <div className="text-[11px] font-semibold text-[#e6b785]">
                          {showcase.eyebrow}
                        </div>
                        <div className="font-editorial mt-0.5 text-2xl font-semibold leading-tight">
                          {showcase.title}
                        </div>
                        <div className="mt-1 text-xs text-stone-200">
                          {activeCityObj.localities.slice(0, 3).join(" · ")} ({activeCityObj.name})
                        </div>
                      </div>
                      <Link
                        href={
                          showcase.href.includes("/explore")
                            ? `${showcase.href}&city=${selectedCity}`
                            : showcase.href
                        }
                        className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-[var(--espresso)] hover:bg-[var(--terracotta)] hover:text-white transition-colors"
                      >
                        View <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Key Guarantees */}
          <div className="mt-8 grid grid-cols-2 gap-3 border-t border-[#e1d5c3] pt-5 text-xs sm:grid-cols-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--terracotta)]" />
              <span className="font-medium text-[var(--foreground)]">7-Day Active Listings</span>
            </div>
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 shrink-0 text-[var(--terracotta)]" />
              <span className="font-medium text-[var(--foreground)]">Contact Consent Control</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--terracotta)]" />
              <span className="font-medium text-[var(--foreground)]">Mobile OTP Verified</span>
            </div>
            <div className="flex items-center gap-2">
              <ArrowRight className="h-4 w-4 shrink-0 text-[var(--terracotta)]" />
              <span className="font-medium text-[var(--foreground)]">Offer &amp; Requirement Match</span>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Shortcut Grid */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
        <div className="flex items-end justify-between">
          <h2 className="font-editorial text-2xl font-semibold text-[var(--espresso)] sm:text-3xl">
            {t.sections.categoriesTitle}
          </h2>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--terracotta)] hover:underline"
          >
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {CATEGORIES.map((cat) => {
            const tab =
              cat.group === "RENTAL"
                ? "rent"
                : cat.group === "SALE"
                ? "buy"
                : "services";
            return (
              <Link
                key={cat.slug}
                href={`/explore?tab=${tab}&category=${cat.slug}&city=${selectedCity}`}
                className="group flex items-center gap-3 rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] p-3.5 transition-colors hover:border-[var(--terracotta)]"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-muted)] text-[var(--terracotta)] group-hover:bg-[var(--espresso)] group-hover:text-white transition-colors">
                  {cat.group === "SERVICE" ? (
                    <Hammer className="h-4 w-4" />
                  ) : cat.group === "RENTAL" ? (
                    <KeyRound className="h-4 w-4" />
                  ) : (
                    <Home className="h-4 w-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-[var(--foreground)] sm:text-sm">
                    {locale === "hi" ? cat.nameHi : cat.name}
                  </div>
                  <div className="text-[10px] font-medium text-[var(--muted-foreground)]">
                    {cat.group}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Latest Properties */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
        <div className="flex items-end justify-between">
          <h2 className="font-editorial text-2xl font-semibold text-[var(--espresso)] sm:text-3xl">
            {t.sections.latestPropertiesTitle}
          </h2>
          <Link
            href={`/explore?tab=rent&city=${selectedCity}`}
            className="text-xs font-semibold text-[var(--terracotta)] hover:underline"
          >
            View all
          </Link>
        </div>
        <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {propertyItems.length === 0 ? (
            <div className="col-span-full rounded-xl border border-dashed border-[var(--border-warm)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted-foreground)]">
              No listings in this city yet.{" "}
              <Link href="/post" className="font-semibold text-[var(--terracotta)] underline">
                Post a listing
              </Link>
              .
            </div>
          ) : (
            propertyItems.map((item) => (
              <ListingCard key={item.id} item={item} allItems={items} />
            ))
          )}
        </div>
      </section>

      {/* Independent Studios */}
      <section className="mt-12 bg-[#1e1b18] py-12 text-[#faf7f2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <h2 className="font-editorial text-2xl font-semibold text-white sm:text-3xl">
              {t.sections.providersTitle}
            </h2>
            <Link
              href="/professionals"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#e6b785] hover:underline"
            >
              View All Studios <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {SAMPLE_PROFESSIONALS.map((pro) => (
              <Link
                key={pro.id}
                href={`/professionals/${pro.slug}`}
                className="group overflow-hidden rounded-xl border border-white/10 bg-[#27221e] transition-colors hover:border-[#d6a972]/50"
              >
                <div className="relative h-44 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={pro.coverImage ?? "/images/modular-kitchen.jpg"}
                    alt={pro.businessName}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1e1b18] via-black/20 to-transparent" />
                  <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-md bg-black/70 px-2 py-0.5 text-[11px] font-medium text-stone-100">
                    <MapPin className="h-3 w-3 text-[#d6a972]" />
                    {pro.cityName}
                  </span>
                  {pro.isPreviewSample && (
                    <span className="absolute right-3 top-3 rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                      Sample
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="text-base font-bold text-white group-hover:text-[#e6b785]">
                    {pro.businessName}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-stone-300 line-clamp-2">
                    {pro.headline}
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-xs">
                    <span className="font-semibold text-[#e6b785]">
                      {pro.indicativeRate}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-300">
                      <BadgeCheck className="h-3.5 w-3.5" />
                      {pro.verifications.length} Verified
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Active Requirements */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
        <div className="flex items-end justify-between">
          <h2 className="font-editorial text-2xl font-semibold text-[var(--espresso)] sm:text-3xl">
            {t.sections.requirementsTitle}
          </h2>
          <Link
            href={`/explore?tab=requirements&city=${selectedCity}`}
            className="text-xs font-semibold text-[var(--terracotta)] hover:underline"
          >
            All requirements
          </Link>
        </div>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {requirementItems.map((item) => (
            <ListingCard key={item.id} item={item} allItems={items} />
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-1 border-b border-[var(--border-warm)] pb-3 sm:flex-row sm:items-end">
          <h2 className="font-editorial text-2xl font-semibold text-[var(--espresso)] sm:text-3xl">
            {t.sections.howItWorksTitle}
          </h2>
          <span className="text-xs text-[var(--muted-foreground)]">
            Direct connection without hidden fees
          </span>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {t.howItWorks.map((step) => (
            <div
              key={step.step}
              className="rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] p-5"
            >
              <span className="text-xs font-bold text-[var(--terracotta)]">
                Step {step.step}
              </span>
              <h3 className="mt-1 text-base font-bold text-[var(--espresso)]">
                {step.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted-foreground)]">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Homeowner Guides & Estimator */}
      <HomeownerGuidesSection />

      {/* Bottom Post CTA */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
        <div className="rounded-2xl bg-[#2c221d] px-6 py-8 text-white sm:px-10">
          <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
            <div className="max-w-xl">
              <h2 className="font-editorial text-2xl font-semibold sm:text-3xl">
                {t.sections.ctaTitle}
              </h2>
              <p className="mt-1.5 text-xs text-stone-300 sm:text-sm">{t.sections.ctaSubtitle}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/post"
                className="rounded-lg bg-white px-5 py-2.5 text-xs font-bold text-[var(--espresso)] hover:bg-[#f4ede2]"
              >
                {t.nav.postFreeAd}
              </Link>
              <Link
                href="/professionals/manage"
                className="rounded-lg border border-white/30 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
              >
                List Studio
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

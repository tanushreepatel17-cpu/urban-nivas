"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  CheckCircle2,
  Hammer,
  Home,
  KeyRound,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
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
    <div className="bg-[#faf7f2] pb-20 text-[#1e1b18]">
      {/* Split Architectural Editorial Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border-warm)] bg-gradient-to-br from-[#f3e9db] via-[#faf7f2] to-[#f4ede2]">
        <div className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-60" />

        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left Editorial Column + Smart Search */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-lg border border-[#dcccb7] bg-white/95 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--espresso)] shadow-2xs">
                <span className="h-2 w-2 rounded-xs bg-emerald-600" />
                {t.positioning}
              </div>

              {locale === "en" ? (
                <h1 className="font-editorial mt-5 text-4xl font-semibold leading-[1.03] tracking-tight text-[var(--espresso)] sm:text-6xl">
                  Find your next{" "}
                  <span className="italic text-[var(--terracotta)]">home</span> or the right{" "}
                  <span className="italic text-[var(--terracotta)]">local studio</span>
                </h1>
              ) : (
                <h1 className="font-editorial mt-5 text-4xl font-semibold leading-[1.06] tracking-tight text-[var(--espresso)] sm:text-6xl">
                  {t.hero.title}
                </h1>
              )}

              <p className="mt-4 max-w-lg text-sm leading-relaxed text-[var(--muted-foreground)] sm:text-base">
                {t.hero.subtitle}
              </p>

              {/* Smart Search & Two-Way Discovery Card */}
              <div className="mt-7 rounded-2xl border border-[#dfd3c1] bg-white p-4 shadow-md sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-warm)] pb-3">
                  <div className="flex flex-wrap gap-1.5">
                    {(["buy", "rent", "services", "requirements"] as HeroTab[]).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setHeroTab(tab)}
                        className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                          heroTab === tab
                            ? "bg-[var(--espresso)] text-white shadow-sm"
                            : "text-[var(--muted-foreground)] hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
                        }`}
                      >
                        {t.hero.tabs[tab]}
                      </button>
                    ))}
                  </div>
                  <span className="hidden text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--brass)] sm:inline">
                    Zero Brokerage
                  </span>
                </div>

                <form onSubmit={handleSearch} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="rounded-2xl border border-[var(--border-warm)] bg-[var(--background)] px-3.5 py-3 text-sm font-semibold text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--terracotta)]"
                  >
                    {CITIES.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {locale === "hi" ? c.nameHi : c.name}
                      </option>
                    ))}
                  </select>

                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={t.hero.searchPlaceholder}
                      className="w-full rounded-2xl border border-[var(--border-warm)] bg-[var(--background)] py-3 pl-10 pr-4 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--terracotta)]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[var(--terracotta)] to-[#9c3e27] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:shadow-md"
                  >
                    <Search className="h-4 w-4" />
                    {t.hero.searchButton}
                  </button>
                </form>

                {/* Smart Natural Prompt Chips */}
                <div className="mt-3.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="font-semibold uppercase tracking-wide text-[var(--terracotta)]">
                    Quick Search:
                  </span>
                  {smartPromptChips.map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => handleSmartChip(chip)}
                      className="rounded-lg border border-[var(--border-warm)] bg-[var(--background)] px-2.5 py-1 font-medium text-[var(--foreground)] transition-colors hover:border-[var(--terracotta)] hover:text-[var(--terracotta)]"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>

                {/* 4-Flow Quick Links */}
                <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-[var(--border-warm)] pt-3 text-[11px] text-[var(--muted-foreground)]">
                  <span className="font-semibold uppercase tracking-wider">Post Free:</span>
                  <Link
                    href="/post?flow=PROPERTY_OFFER"
                    className="font-semibold text-[var(--espresso)] hover:text-[var(--terracotta)]"
                  >
                    + Property
                  </Link>
                  <span>•</span>
                  <Link
                    href="/post?flow=PROPERTY_REQUIREMENT"
                    className="font-semibold text-[var(--espresso)] hover:text-[var(--terracotta)]"
                  >
                    + Property Need
                  </Link>
                  <span>•</span>
                  <Link
                    href="/post?flow=SERVICE_OFFER"
                    className="font-semibold text-[var(--espresso)] hover:text-[var(--terracotta)]"
                  >
                    + Service
                  </Link>
                  <span>•</span>
                  <Link
                    href="/post?flow=SERVICE_REQUIREMENT"
                    className="font-semibold text-[var(--espresso)] hover:text-[var(--terracotta)]"
                  >
                    + Request Quote
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Interactive Architectural Showcase Collage */}
            <div className="lg:col-span-6">
              <div className="relative mx-auto max-w-xl">
                {/* Top Slide Switcher Pills */}
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {HERO_SHOWCASES.map((slide, idx) => (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        className={`rounded-full px-3.5 py-1 text-[11px] font-semibold transition-all ${
                          activeSlide === idx
                            ? "bg-[var(--espresso)] text-white shadow-sm"
                            : "border border-[#dfd2bf] bg-white/80 text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                        }`}
                      >
                        {slide.label}
                      </button>
                    ))}
                  </div>
                  <Link
                    href="/professionals"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--terracotta)] hover:underline"
                  >
                    All Studios <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {/* Main Framed Hero Image */}
                <div className="relative overflow-hidden rounded-2xl border border-[#dfd2bf] bg-white p-2.5 shadow-xl">
                  <div className="relative h-[360px] overflow-hidden rounded-xl sm:h-[420px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={showcase.image}
                      alt={showcase.title}
                      className="h-full w-full object-cover transition-all duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1a1613]/85 via-[#1a1613]/15 to-transparent" />

                    {/* Live Match Indicator Badge */}
                    <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-[var(--espresso)] shadow-md">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      {showcase.matchBadge}
                    </div>

                    {/* Overlapping Secondary Detail Inset Card (Desktop) */}
                    <Link
                      href={showcase.href}
                      className="group absolute right-4 top-4 hidden w-36 overflow-hidden rounded-2xl border-2 border-white/85 bg-white shadow-xl sm:block"
                    >
                      <div className="h-24 overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={showcase.insetImage}
                          alt="Curated architectural detail"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      </div>
                      <div className="px-2.5 py-1.5 text-[10px] font-bold text-[var(--espresso)] flex items-center justify-between">
                        <span>Explore</span>
                        <ArrowUpRight className="h-3 w-3 text-[var(--terracotta)]" />
                      </div>
                    </Link>

                    {/* Bottom Architectural Caption */}
                    <div className="absolute bottom-4 left-4 right-4 rounded-2xl border border-white/15 bg-black/50 p-4 text-white backdrop-blur-md">
                      <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#e6b785]">
                        {showcase.eyebrow}
                      </div>
                      <div className="font-editorial mt-1 text-2xl font-semibold leading-tight">
                        {showcase.title}
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[11px] text-stone-200">
                        <span>
                          {activeCityObj.localities.slice(0, 3).join(" • ")} ({activeCityObj.name})
                        </span>
                        <Link
                          href={
                            showcase.href.includes("/explore")
                              ? `${showcase.href}&city=${selectedCity}`
                              : showcase.href
                          }
                          className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 font-semibold text-white hover:bg-[var(--terracotta)] transition-colors"
                        >
                          Open <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Trust & Feature Ribbon */}
          <div className="mt-10 grid grid-cols-2 gap-3 border-t border-[#e1d5c3] pt-6 text-xs sm:grid-cols-4">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--terracotta)]" />
              <span className="font-medium text-[var(--foreground)]">7-Day Live Availability</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Lock className="h-4 w-4 shrink-0 text-[var(--terracotta)]" />
              <span className="font-medium text-[var(--foreground)]">Privacy-First Contact Consent</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--terracotta)]" />
              <span className="font-medium text-[var(--foreground)]">Distinct Verification Badges</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 shrink-0 text-[var(--terracotta)]" />
              <span className="font-medium text-[var(--foreground)]">Two-Way Offer &amp; Need Match</span>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Shortcut Grid */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--terracotta)]">
              Curated Categories
            </span>
            <h2 className="font-editorial mt-1 text-3xl font-semibold text-[var(--espresso)]">
              {t.sections.categoriesTitle}
            </h2>
          </div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[var(--terracotta)] hover:underline"
          >
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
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
                className="group rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--terracotta)] hover:shadow-md"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--surface-muted)] text-[var(--terracotta)] group-hover:bg-[var(--espresso)] group-hover:text-white transition-colors">
                  {cat.group === "SERVICE" ? (
                    <Hammer className="h-4 w-4" />
                  ) : cat.group === "RENTAL" ? (
                    <KeyRound className="h-4 w-4" />
                  ) : (
                    <Home className="h-4 w-4" />
                  )}
                </div>
                <div className="mt-3 text-sm font-semibold text-[var(--foreground)]">
                  {locale === "hi" ? cat.nameHi : cat.name}
                </div>
                <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
                  {cat.group}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Latest Properties */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--terracotta)]">
              Live Locality Feed
            </span>
            <h2 className="font-editorial mt-1 text-3xl font-semibold text-[var(--espresso)]">
              {t.sections.latestPropertiesTitle}
            </h2>
          </div>
          <Link
            href={`/explore?tab=rent&city=${selectedCity}`}
            className="text-xs font-semibold uppercase tracking-wider text-[var(--terracotta)] hover:underline"
          >
            Explore properties
          </Link>
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {propertyItems.length === 0 ? (
            <div className="col-span-full rounded-3xl border border-dashed border-[var(--border-warm)] bg-[var(--surface)] p-10 text-center text-sm text-[var(--muted-foreground)]">
              No listings in this city yet. Be the first to{" "}
              <Link href="/post" className="font-semibold text-[var(--terracotta)] underline">
                post a free listing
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

      {/* Full-Width Dark Espresso Architectural Band: Featured Independent Studios */}
      <section className="mt-20 bg-[#1e1b18] py-16 text-[#faf7f2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#d6a972]">
                <Award className="h-3.5 w-3.5 text-[var(--terracotta)]" />
                Independent Studios &amp; Master Craftsmen
              </span>
              <h2 className="font-editorial mt-1 text-3xl font-semibold text-white sm:text-5xl">
                {t.sections.providersTitle}
              </h2>
            </div>
            <Link
              href="/professionals"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur transition-colors hover:bg-[var(--terracotta)] hover:border-[var(--terracotta)]"
            >
              Explore All Studios <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-9 grid gap-6 md:grid-cols-3">
            {SAMPLE_PROFESSIONALS.map((pro) => (
              <Link
                key={pro.id}
                href={`/professionals/${pro.slug}`}
                className="group overflow-hidden rounded-3xl border border-white/10 bg-[#27221e] transition-all duration-300 hover:-translate-y-1 hover:border-[#d6a972]/50 hover:shadow-2xl"
              >
                <div className="relative h-48 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={pro.coverImage ?? "/images/modular-kitchen.jpg"}
                    alt={pro.businessName}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1e1b18] via-black/20 to-transparent" />
                  <span className="absolute bottom-3 left-4 inline-flex items-center gap-1 rounded-lg bg-black/70 px-2.5 py-1 text-[11px] font-medium text-stone-100">
                    <MapPin className="h-3 w-3 text-[#d6a972]" />
                    {pro.cityName}
                  </span>
                  {pro.isPreviewSample && (
                    <span className="absolute right-3 top-3 rounded-md bg-amber-100/95 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                      Illustrative Preview
                    </span>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="font-editorial text-2xl font-semibold text-white group-hover:text-[#e6b785]">
                    {pro.businessName}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-300 line-clamp-2">
                    {pro.headline}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                    <span className="font-semibold text-[#e6b785]">
                      {pro.indicativeRate}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-300">
                      <BadgeCheck className="h-3.5 w-3.5" />
                      {pro.verifications.length} Checks
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Active Two-Way Requirements */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--terracotta)]">
              Reverse Marketplace
            </span>
            <h2 className="font-editorial mt-1 text-3xl font-semibold text-[var(--espresso)]">
              {t.sections.requirementsTitle}
            </h2>
          </div>
          <Link
            href={`/explore?tab=requirements&city=${selectedCity}`}
            className="text-xs font-semibold uppercase tracking-wider text-[var(--terracotta)] hover:underline"
          >
            All requirements
          </Link>
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {requirementItems.map((item) => (
            <ListingCard key={item.id} item={item} allItems={items} />
          ))}
        </div>
      </section>

      {/* Editorial 3-Step Flow */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-2 border-b border-[var(--border-warm)] pb-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--terracotta)]">
              Simple Direct Workflow
            </span>
            <h2 className="font-editorial mt-1 text-3xl font-semibold text-[var(--espresso)] sm:text-4xl">
              {t.sections.howItWorksTitle}
            </h2>
          </div>
          <span className="text-xs text-[var(--muted-foreground)]">
            No brokers in the middle unless disclosed
          </span>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {t.howItWorks.map((step) => (
            <div
              key={step.step}
              className="relative rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 shadow-sm"
            >
              <span className="font-editorial text-4xl font-semibold text-[#dfd2bf]">
                {step.step}
              </span>
              <h3 className="font-editorial mt-2 text-2xl font-semibold text-[var(--espresso)]">
                {step.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[var(--muted-foreground)] sm:text-sm">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Neutral Educational Guides & Interactive Estimator */}
      <HomeownerGuidesSection />

      {/* Warm Terracotta-to-Espresso Editorial CTA */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-[#2c221d] via-[#3a2821] to-[#8a3a26] px-6 py-10 text-white shadow-xl sm:px-12 sm:py-12">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="max-w-xl">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-200">
                Free Basic Connections
              </span>
              <h2 className="font-editorial mt-1.5 text-3xl font-semibold sm:text-4xl">
                {t.sections.ctaTitle}
              </h2>
              <p className="mt-2 text-sm text-stone-200">{t.sections.ctaSubtitle}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/post"
                className="rounded-full bg-white px-7 py-3 text-xs font-bold uppercase tracking-wider text-[var(--espresso)] shadow-sm transition-colors hover:bg-[#f4ede2]"
              >
                {t.nav.postFreeAd}
              </Link>
              <Link
                href="/professionals/manage"
                className="rounded-full border border-white/30 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-white/10"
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

"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { BellPlus, Filter, MapPin, Search, Sparkles, X } from "lucide-react";
import { CATEGORIES, CITIES, MarketplaceItem } from "@/lib/marketplace";
import { parseNaturalLanguageSearch } from "@/lib/nl-search";
import { useMarketplace } from "@/components/MarketplaceContext";
import { ListingCard } from "@/components/ListingCard";

type ExploreTab = "all" | "buy" | "rent" | "services" | "requirements";

function ExploreInner({
  urlTab,
  urlCategory,
  urlQuery,
  urlCity,
}: {
  urlTab: ExploreTab;
  urlCategory: string;
  urlQuery: string;
  urlCity: string | null;
}) {
  const router = useRouter();
  const {
    locale,
    selectedCity,
    setSelectedCity,
    items,
    dataSource,
    listingsLoading,
    listingsError,
    refreshListings,
    currentUser,
  } = useMarketplace();
  const isModerator =
    currentUser?.roles.some((r) => r === "ADMIN" || r === "MODERATOR") ?? false;

  const initialCity =
    urlCity && (urlCity === "all" || CITIES.some((c) => c.slug === urlCity))
      ? urlCity
      : selectedCity;

  const [prevContextCity, setPrevContextCity] = useState(selectedCity);
  const [cityFilter, setCityFilter] = useState<string>(initialCity);
  const [tab, setTab] = useState<ExploreTab>(urlTab);
  const [category, setCategory] = useState<string>(urlCategory);
  const [query, setQuery] = useState<string>(urlQuery);
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [bhkFilter, setBhkFilter] = useState<number | null>(null);
  const [maxPriceFilter, setMaxPriceFilter] = useState<number | null>(null);
  const [furnishingFilter, setFurnishingFilter] = useState<string | null>(null);
  const [localityFilter, setLocalityFilter] = useState<string | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  if (selectedCity !== prevContextCity) {
    setPrevContextCity(selectedCity);
    setCityFilter(selectedCity);
    setLocalityFilter(null);
  }

  const activeCityObj = CITIES.find((c) => c.slug === cityFilter);
  const availableLocalities = activeCityObj?.localities ?? [];

  const extractedHints = useMemo(() => parseNaturalLanguageSearch(query), [query]);

  const applyExtractedFilters = () => {
    if (extractedHints.citySlug) {
      setCityFilter(extractedHints.citySlug);
      setSelectedCity(extractedHints.citySlug);
    }
    if (extractedHints.tab) setTab(extractedHints.tab);
    if (extractedHints.categorySlug) setCategory(extractedHints.categorySlug);
    if (extractedHints.bhk) setBhkFilter(extractedHints.bhk);
    if (extractedHints.maxPrice) setMaxPriceFilter(extractedHints.maxPrice);
    if (extractedHints.furnishing) setFurnishingFilter(extractedHints.furnishing);
    if (extractedHints.locality) setLocalityFilter(extractedHints.locality);
    if (extractedHints.ownerOnly) setRoleFilter("OWNER");
  };

  const handleCityChange = (nextCity: string) => {
    setCityFilter(nextCity);
    if (nextCity !== "all") setSelectedCity(nextCity);
    setLocalityFilter(null);
  };

  const resetAllFilters = () => {
    setTab("all");
    setCityFilter("all");
    setCategory("all");
    setQuery("");
    setRoleFilter("all");
    setBhkFilter(null);
    setMaxPriceFilter(null);
    setFurnishingFilter(null);
    setLocalityFilter(null);
  };

  const handleSaveSearch = async () => {
    setSaveNotice(null);
    if (!currentUser) {
      router.push("/login");
      return;
    }
    const labelParts = [
      tab !== "all" ? tab.toUpperCase() : "All",
      cityFilter !== "all" ? cityFilter : "All cities",
      localityFilter ?? null,
      bhkFilter ? `${bhkFilter} BHK` : null,
      maxPriceFilter ? `≤ ₹${maxPriceFilter.toLocaleString("en-IN")}` : null,
      query.trim() ? `"${query.trim()}"` : null,
    ].filter(Boolean);

    try {
      const res = await fetch("/api/saved-searches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: labelParts.join(" • "),
          filters: {
            tab,
            city: cityFilter,
            category,
            bhk: bhkFilter,
            maxPrice: maxPriceFilter,
            furnishing: furnishingFilter,
            locality: localityFilter,
            q: query,
          },
          alertOn: true,
        }),
      });
      if (res.ok) {
        setSaveNotice("Search alert saved! You will be notified on matching listings.");
      } else {
        const data = await res.json().catch(() => ({}));
        setSaveNotice(data.error ?? "Connect PostgreSQL to save search alerts.");
      }
    } catch {
      setSaveNotice("Network error saving search alert.");
    }
  };

  // If the user explicitly typed another city name in the search box, respect it immediately
  const effectiveCitySlug = extractedHints.citySlug ?? cityFilter;
  const effectiveCityObj = CITIES.find((c) => c.slug === effectiveCitySlug);

  const filtered = items.filter((item: MarketplaceItem) => {
    if (effectiveCitySlug !== "all" && item.citySlug !== effectiveCitySlug) return false;
    if (tab === "buy" && !(item.kind === "PROPERTY_OFFER" && item.intent === "SALE")) {
      return false;
    }
    if (tab === "rent" && !(item.kind === "PROPERTY_OFFER" && item.intent === "RENT")) {
      return false;
    }
    if (tab === "services" && item.kind !== "SERVICE_OFFER") {
      return false;
    }
    if (
      tab === "requirements" &&
      item.kind !== "PROPERTY_REQUIREMENT" &&
      item.kind !== "SERVICE_REQUIREMENT"
    ) {
      return false;
    }
    if (category !== "all" && item.categorySlug !== category) return false;
    if (roleFilter !== "all" && item.advertiserRole !== roleFilter) return false;
    if (bhkFilter && item.bhk !== bhkFilter) return false;
    if (maxPriceFilter && item.priceValue > maxPriceFilter) return false;
    if (furnishingFilter && item.furnishing !== furnishingFilter) return false;
    if (
      localityFilter &&
      !item.locality.toLowerCase().includes(localityFilter.toLowerCase())
    ) {
      return false;
    }

    if (query.trim()) {
      const q = query.toLowerCase();
      const hasExtracted =
        Boolean(extractedHints.bhk) ||
        Boolean(extractedHints.maxPrice) ||
        Boolean(extractedHints.citySlug) ||
        Boolean(extractedHints.furnishing) ||
        Boolean(extractedHints.locality);
      if (!hasExtracted) {
        const hay = `${item.title} ${item.description} ${item.locality} ${item.cityName} ${item.categoryLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      } else if (extractedHints.locality && !localityFilter) {
        const hay = `${item.title} ${item.description} ${item.locality}`.toLowerCase();
        if (!hay.includes(extractedHints.locality.toLowerCase())) return false;
      }
    }
    return true;
  });

  const hasDetectedHints =
    Boolean(extractedHints.cityName) ||
    Boolean(extractedHints.bhk) ||
    Boolean(extractedHints.maxPrice) ||
    Boolean(extractedHints.furnishing) ||
    Boolean(extractedHints.locality) ||
    Boolean(extractedHints.tab);

  const sampleLocalityHint = availableLocalities[0] ?? "Civil Lines";
  const activeCityName = activeCityObj?.name ?? "your city";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--terracotta)]">
            Hyperlocal Discovery • {effectiveCitySlug === "all" ? "All Cities" : effectiveCityObj?.name ?? effectiveCitySlug}
          </span>
          <h1 className="font-editorial mt-1 text-3xl font-semibold text-[var(--espresso)] sm:text-4xl">
            Explore Marketplace
          </h1>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Search in plain English or Hinglish (e.g. &ldquo;{activeCityName} {sampleLocalityHint} room under 10k&rdquo;) and adjust extracted filters anytime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["all", "buy", "rent", "services", "requirements"] as ExploreTab[]).map((tKey) => (
            <button
              key={tKey}
              type="button"
              onClick={() => setTab(tKey)}
              className={`rounded-full px-4 py-2 text-xs font-semibold capitalize transition-colors ${
                tab === tKey
                  ? "bg-[var(--espresso)] text-white"
                  : "border border-[var(--border-warm)] bg-[var(--surface)] text-[var(--foreground)] hover:border-[var(--terracotta)]"
              }`}
            >
              {tKey}
            </button>
          ))}
        </div>
      </div>

      {/* Filters bar */}
      <div className="mt-6 grid gap-3 rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${sampleLocalityHint}, room, 2 BHK...`}
            className="w-full rounded-2xl border border-[var(--border-warm)] bg-[var(--background)] py-2.5 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--terracotta)]"
          />
        </div>

        <select
          value={cityFilter}
          onChange={(e) => handleCityChange(e.target.value)}
          className="rounded-2xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2.5 text-sm"
        >
          <option value="all">All Cities</option>
          {CITIES.map((c) => (
            <option key={c.slug} value={c.slug}>
              {locale === "hi" ? c.nameHi : c.name}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-[var(--terracotta)] shrink-0" />
          <select
            value={localityFilter ?? "all"}
            onChange={(e) =>
              setLocalityFilter(e.target.value === "all" ? null : e.target.value)
            }
            className="w-full rounded-2xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2.5 text-sm"
          >
            <option value="all">All Localities</option>
            {availableLocalities.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-2xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2.5 text-sm"
        >
          <option value="all">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat.slug} value={cat.slug}>
              {locale === "hi" ? cat.nameHi : cat.name}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-[var(--terracotta)] shrink-0" />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-full rounded-2xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2.5 text-sm"
          >
            <option value="all">All Poster Types</option>
            <option value="OWNER">Owner Only</option>
            <option value="BROKER">Broker</option>
            <option value="INDEPENDENT_PROVIDER">Independent Service Pro</option>
            <option value="SEEKER">Seeker</option>
          </select>
        </div>
      </div>

      {/* Explainable Natural-Language Filter Extraction & Active Overrides */}
      {(hasDetectedHints || bhkFilter || maxPriceFilter || furnishingFilter || localityFilter) && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-warm)] bg-[#f7f2ea] px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 font-semibold text-[var(--terracotta)]">
              <Sparkles className="h-3.5 w-3.5" />
              Extracted Filters:
            </span>
            {extractedHints.cityName && (
              <span className="rounded-full bg-white px-2.5 py-0.5 border border-[var(--border-warm)]">
                City: {extractedHints.cityName}
              </span>
            )}
            {extractedHints.locality && (
              <span className="rounded-full bg-white px-2.5 py-0.5 border border-[var(--border-warm)]">
                Locality: {extractedHints.locality}
              </span>
            )}
            {extractedHints.bhk && (
              <span className="rounded-full bg-white px-2.5 py-0.5 border border-[var(--border-warm)]">
                {extractedHints.bhk} BHK
              </span>
            )}
            {extractedHints.maxPrice && (
              <span className="rounded-full bg-white px-2.5 py-0.5 border border-[var(--border-warm)]">
                Max ₹{extractedHints.maxPrice.toLocaleString("en-IN")}
              </span>
            )}
            {extractedHints.furnishing && (
              <span className="rounded-full bg-white px-2.5 py-0.5 border border-[var(--border-warm)]">
                {extractedHints.furnishing}
              </span>
            )}

            {bhkFilter && (
              <button
                type="button"
                onClick={() => setBhkFilter(null)}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--espresso)] px-2.5 py-0.5 text-white"
              >
                {bhkFilter} BHK <X className="h-3 w-3" />
              </button>
            )}
            {maxPriceFilter && (
              <button
                type="button"
                onClick={() => setMaxPriceFilter(null)}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--espresso)] px-2.5 py-0.5 text-white"
              >
                ≤ ₹{maxPriceFilter.toLocaleString("en-IN")} <X className="h-3 w-3" />
              </button>
            )}
            {furnishingFilter && (
              <button
                type="button"
                onClick={() => setFurnishingFilter(null)}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--espresso)] px-2.5 py-0.5 text-white"
              >
                {furnishingFilter} <X className="h-3 w-3" />
              </button>
            )}
            {localityFilter && (
              <button
                type="button"
                onClick={() => setLocalityFilter(null)}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--espresso)] px-2.5 py-0.5 text-white"
              >
                {localityFilter} <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {hasDetectedHints && (
            <button
              type="button"
              onClick={applyExtractedFilters}
              className="rounded-full bg-[var(--terracotta)] px-3.5 py-1 text-[11px] font-semibold text-white hover:bg-[var(--terracotta-dark)]"
            >
              Apply Extracted Filters
            </button>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[var(--muted-foreground)]">
        <span>
          Showing {filtered.length} active result{filtered.length === 1 ? "" : "s"}
        </span>
        <button
          type="button"
          onClick={handleSaveSearch}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-warm)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--terracotta)]"
        >
          <BellPlus className="h-3.5 w-3.5 text-[var(--terracotta)]" />
          Save Search Alert
        </button>
      </div>

      {listingsError && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800">
          <span>{listingsError}</span>
          <button
            type="button"
            onClick={refreshListings}
            className="rounded-lg border border-red-300 bg-white px-3 py-1 font-semibold text-red-800 hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      )}

      {saveNotice && (
        <div className="mt-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-800">
          {saveNotice}
        </div>
      )}

      <div className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {listingsLoading ? (
          <div className="col-span-full rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-10 text-center text-sm text-[var(--muted-foreground)]">
            Loading active listings...
          </div>
        ) : filtered.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-dashed border-[var(--border-warm)] bg-[var(--surface)] p-10 text-center">
            {dataSource === "postgresql" && items.length === 0 ? (
              <>
                <p className="text-sm font-semibold text-[var(--foreground)]">
                  No approved live listings published yet.
                </p>
                <p className="mt-1.5 text-xs text-[var(--muted-foreground)]">
                  Submitted listings enter Moderation Queue (PENDING_MODERATION) before appearing in public search.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                  {isModerator && (
                    <Link
                      href="/admin"
                      className="rounded-xl bg-[var(--espresso)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--terracotta)]"
                    >
                      Approve Pending in Admin Console
                    </Link>
                  )}
                  <Link
                    href="/post"
                    className="rounded-xl bg-[var(--terracotta)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--terracotta-dark)]"
                  >
                    Post Free Listing
                  </Link>
                  <Link
                    href="/dashboard"
                    className="rounded-xl border border-[var(--border-warm)] px-4 py-2 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--terracotta)]"
                  >
                    View My Dashboard
                  </Link>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm text-[var(--muted-foreground)]">
                  No matching listings or requirements found for these filters.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="mt-4 rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-4 py-2 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--terracotta)]"
                >
                  Reset All Filters
                </button>
              </>
            )}
          </div>
        ) : (
          filtered.map((item) => (
            <ListingCard key={item.id} item={item} allItems={items} />
          ))
        )}
      </div>
    </div>
  );
}

function ExploreContent() {
  const searchParams = useSearchParams();
  const urlTab = (searchParams.get("tab") as ExploreTab) || "all";
  const urlCategory = searchParams.get("category") || "all";
  const urlQuery = searchParams.get("q") || "";
  const urlCity = searchParams.get("city");

  return (
    <ExploreInner
      key={searchParams.toString()}
      urlTab={urlTab}
      urlCategory={urlCategory}
      urlQuery={urlQuery}
      urlCity={urlCity}
    />
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10 text-sm">Loading marketplace...</div>}>
      <ExploreContent />
    </Suspense>
  );
}

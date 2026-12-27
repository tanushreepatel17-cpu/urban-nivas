"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import {
  Bell,
  Clock,
  Heart,
  LogIn,
  MessageSquare,
  Scale,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { MarketplaceItem } from "@/lib/marketplace";
import { ListingCard } from "@/components/ListingCard";
import { useMarketplace } from "@/components/MarketplaceContext";

type UserTab = "wishlist" | "recent" | "compare" | "activity";
type WishlistFilter = "ALL" | "BUY" | "RENT" | "SERVICE" | "REQUIREMENTS";

interface OutgoingContact {
  id: string;
  status: "PENDING" | "ACCEPTED" | "DECLINED";
  message: string | null;
  listingId: string;
  listingTitle: string;
  ownerName: string;
  ownerPhone: string | null;
}

interface OutgoingVisit {
  id: string;
  slotStart: string;
  slotEnd: string;
  status: string;
  listing: { id: string; title: string };
}

interface SavedSearchItem {
  id: string;
  label: string;
  alertOn: boolean;
}

function WishlistDashboardContent() {
  const {
    items,
    currentUser,
    wishlistIds,
    recentIds,
    compareIds,
    toggleWishlist,
    clearWishlist,
    clearRecentViews,
    toggleCompare,
    clearCompare,
  } = useMarketplace();

  const [tab, setTab] = useState<UserTab>("wishlist");
  const [filter, setFilter] = useState<WishlistFilter>("ALL");
  const [query, setQuery] = useState("");
  const [serverFavorites, setServerFavorites] = useState<MarketplaceItem[]>([]);
  const [outgoingContacts, setOutgoingContacts] = useState<OutgoingContact[]>([]);
  const [outgoingVisits, setOutgoingVisits] = useState<OutgoingVisit[]>([]);
  const [savedSearches, setSavedSearches] = useState<SavedSearchItem[]>([]);
  const [loadingActivity, setLoadingActivity] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser) return;
    let active = true;

    Promise.resolve()
      .then(async () => {
        if (!active) return;
        setLoadingActivity(true);
        setErrorMsg(null);
        const [favRes, contactRes, visitRes, alertRes] = await Promise.all([
          fetch("/api/favorites", { cache: "no-store" }),
          fetch("/api/contact-requests", { cache: "no-store" }),
          fetch("/api/visits", { cache: "no-store" }),
          fetch("/api/saved-searches", { cache: "no-store" }),
        ]);
        const [favData, contactData, visitData, alertData] = await Promise.all([
          favRes.ok ? favRes.json() : null,
          contactRes.ok ? contactRes.json() : null,
          visitRes.ok ? visitRes.json() : null,
          alertRes.ok ? alertRes.json() : null,
        ]);

        if (!active) return;
        if (favData?.favorites) setServerFavorites(favData.favorites);
        if (contactData?.outgoing) setOutgoingContacts(contactData.outgoing);
        if (visitData?.outgoing) setOutgoingVisits(visitData.outgoing);
        if (alertData?.savedSearches) setSavedSearches(alertData.savedSearches);
      })
      .catch(() => {
        if (active) setErrorMsg("Unable to load synced account activity right now.");
      })
      .finally(() => {
        if (active) setLoadingActivity(false);
      });

    return () => {
      active = false;
    };
  }, [currentUser]);

  const catalogById = useMemo(() => {
    const map = new Map<string, MarketplaceItem>();
    for (const item of items) map.set(item.id, item);
    for (const fav of serverFavorites) map.set(fav.id, fav);
    return map;
  }, [items, serverFavorites]);

  const wishlistedItems = useMemo(
    () =>
      wishlistIds
        .map((id) => catalogById.get(id))
        .filter((item): item is MarketplaceItem => Boolean(item)),
    [wishlistIds, catalogById]
  );

  const filteredWishlist = useMemo(() => {
    const q = query.trim().toLowerCase();
    return wishlistedItems.filter((item) => {
      if (
        filter === "BUY" &&
        !(item.kind === "PROPERTY_OFFER" && (item.intent === "SALE" || item.intent === "BUY"))
      ) {
        return false;
      }
      if (filter === "RENT" && !(item.kind === "PROPERTY_OFFER" && item.intent === "RENT")) {
        return false;
      }
      if (filter === "SERVICE" && item.kind !== "SERVICE_OFFER") {
        return false;
      }
      if (
        filter === "REQUIREMENTS" &&
        item.kind !== "PROPERTY_REQUIREMENT" &&
        item.kind !== "SERVICE_REQUIREMENT"
      ) {
        return false;
      }
      if (q) {
        const hay = `${item.title} ${item.locality} ${item.cityName} ${item.categoryLabel} ${item.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [wishlistedItems, filter, query]);

  const recentItems = useMemo(
    () =>
      recentIds
        .map((id) => catalogById.get(id))
        .filter((item): item is MarketplaceItem => Boolean(item)),
    [recentIds, catalogById]
  );

  const compareItems = useMemo(
    () =>
      compareIds
        .map((id) => catalogById.get(id))
        .filter((item): item is MarketplaceItem => Boolean(item)),
    [compareIds, catalogById]
  );

  const isAdminOrMod =
    currentUser?.roles.some((r) => r === "ADMIN" || r === "MODERATOR") ?? false;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--terracotta)]">
            <Heart className="h-4 w-4 fill-[var(--terracotta)] text-[var(--terracotta)]" />
            User &amp; Visitor Dashboard
          </span>
          <h1 className="font-editorial mt-1 text-3xl font-semibold text-[var(--espresso)]">
            {currentUser ? `${currentUser.name}'s Wishlist & Activity` : "My Wishlist & Browsing"}
          </h1>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            Browse properties &amp; studios across cities, shortlist favourites, track recently viewed listings, and compare options side by side.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/explore"
            className="rounded-xl bg-[var(--terracotta)] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[var(--terracotta-dark)]"
          >
            Browse Marketplace
          </Link>
          <Link
            href="/dashboard"
            className="rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--terracotta)]"
          >
            Publisher Dashboard →
          </Link>
          {isAdminOrMod && (
            <Link
              href="/admin"
              className="rounded-xl bg-[var(--espresso)] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[var(--terracotta)]"
            >
              Admin Dashboard →
            </Link>
          )}
        </div>
      </div>

      {/* Sync / Account Banner */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] px-4 py-3 text-xs">
        {currentUser ? (
          <div className="flex items-center gap-2 text-[var(--foreground)]">
            <Sparkles className="h-4 w-4 text-emerald-600" />
            <span>
              Signed in as <strong>{currentUser.name}</strong> ({currentUser.phone}) — database wishlist and private inquiries are active.
            </span>
          </div>
        ) : (
          <>
            <div className="text-[var(--muted-foreground)]">
              <strong className="text-[var(--foreground)]">Visitor Wishlist Mode:</strong> Items you heart anywhere on Urban Nivas are saved automatically in this browser. Sign in with Mobile OTP to sync across devices and message owners.
            </div>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-warm)] bg-white px-3.5 py-1.5 font-semibold text-[var(--espresso)] hover:border-[var(--terracotta)]"
            >
              <LogIn className="h-3.5 w-3.5 text-[var(--terracotta)]" />
              Sign In
            </Link>
          </>
        )}
      </div>

      {errorMsg && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {errorMsg}
        </div>
      )}

      {/* 4 Overview Stats */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-4">
          <div className="text-[11px] text-[var(--muted-foreground)]">Wishlisted Items</div>
          <div className="mt-1 text-xl font-extrabold text-[var(--espresso)]">
            {wishlistedItems.length}
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-4">
          <div className="text-[11px] text-[var(--muted-foreground)]">Recently Viewed</div>
          <div className="mt-1 text-xl font-extrabold text-[var(--espresso)]">
            {recentItems.length}
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-4">
          <div className="text-[11px] text-[var(--muted-foreground)]">Compare Queue</div>
          <div className="mt-1 text-xl font-extrabold text-[var(--espresso)]">
            {compareItems.length} / 3
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-4">
          <div className="text-[11px] text-[var(--muted-foreground)]">Inquiries &amp; Alerts</div>
          <div className="mt-1 text-xl font-extrabold text-[var(--espresso)]">
            {currentUser
              ? outgoingContacts.length + outgoingVisits.length + savedSearches.length
              : "Guest"}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {(
          [
            { id: "wishlist", label: `Wishlist (${wishlistedItems.length})` },
            { id: "recent", label: `Recently Viewed (${recentItems.length})` },
            { id: "compare", label: `Compare Queue (${compareItems.length})` },
            {
              id: "activity",
              label: `Inquiries & Alerts (${outgoingContacts.length + outgoingVisits.length + savedSearches.length})`,
            },
          ] as { id: UserTab; label: string }[]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
              tab === item.id
                ? "bg-[var(--terracotta)] text-white"
                : "border border-[var(--border-warm)] bg-[var(--surface)] text-[var(--foreground)] hover:border-[var(--terracotta)]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: WISHLIST */}
      {tab === "wishlist" && (
        <div className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-4">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "ALL", label: "All" },
                  { id: "BUY", label: "Buy" },
                  { id: "RENT", label: "Rent" },
                  { id: "SERVICE", label: "Services" },
                  { id: "REQUIREMENTS", label: "Requirements" },
                ] as { id: WishlistFilter; label: string }[]
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setFilter(pill.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    filter === pill.id
                      ? "bg-[var(--espresso)] text-white"
                      : "border border-[var(--border-warm)] bg-white text-[var(--foreground)]"
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted-foreground)]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter saved items..."
                  className="rounded-xl border border-[var(--border-warm)] bg-[var(--background)] py-1.5 pl-8 pr-3 text-xs focus:border-[var(--terracotta)] focus:outline-none"
                />
              </div>
              {wishlistedItems.length > 0 && (
                <button
                  type="button"
                  onClick={clearWishlist}
                  className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-warm)] bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear Wishlist
                </button>
              )}
            </div>
          </div>

          {filteredWishlist.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-10 text-center">
              <Heart className="mx-auto h-9 w-9 text-[var(--terracotta)]/70" />
              <h2 className="font-editorial mt-3 text-2xl font-semibold text-[var(--espresso)]">
                {wishlistedItems.length === 0
                  ? "Your Wishlist is empty"
                  : "No saved items match this filter"}
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-xs text-[var(--muted-foreground)]">
                {wishlistedItems.length === 0
                  ? "Tap the Heart icon on any property, room, service studio, or requirement card while browsing to save it here."
                  : "Try clearing your search text or switching the category pill above."}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <Link
                  href="/explore"
                  className="rounded-xl bg-[var(--terracotta)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--terracotta-dark)]"
                >
                  Explore Listings
                </Link>
                {wishlistedItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setFilter("ALL");
                      setQuery("");
                    }}
                    className="rounded-xl border border-[var(--border-warm)] bg-white px-5 py-2 text-xs font-semibold text-[var(--foreground)]"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredWishlist.map((item) => (
                <ListingCard key={item.id} item={item} allItems={items} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: RECENTLY VIEWED */}
      {tab === "recent" && (
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--espresso)]">
              <Clock className="h-4 w-4 text-[var(--terracotta)]" />
              Recently Viewed Listings
            </h2>
            {recentItems.length > 0 && (
              <button
                type="button"
                onClick={clearRecentViews}
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--terracotta)]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear History
              </button>
            )}
          </div>

          {recentItems.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-8 text-center text-xs text-[var(--muted-foreground)]">
              You haven&apos;t opened any listing detail pages yet. Visit{" "}
              <Link href="/explore" className="font-semibold text-[var(--terracotta)] underline">
                Explore Marketplace
              </Link>{" "}
              to inspect properties and studios.
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {recentItems.map((item) => (
                <ListingCard key={item.id} item={item} allItems={items} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: COMPARE QUEUE */}
      {tab === "compare" && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-4">
            <div className="flex items-center gap-2 text-xs text-[var(--foreground)]">
              <Scale className="h-4 w-4 text-[var(--terracotta)]" />
              <span>
                Compare up to 3 properties side-by-side (rent/price, deposit, brokerage, area, and verification).
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {compareItems.length > 0 && (
                <>
                  <Link
                    href="/compare"
                    className="rounded-xl bg-[var(--espresso)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--terracotta)]"
                  >
                    Open Side-by-Side Compare →
                  </Link>
                  <button
                    type="button"
                    onClick={clearCompare}
                    className="rounded-xl border border-[var(--border-warm)] bg-white px-3 py-2 text-xs font-semibold text-[var(--foreground)]"
                  >
                    Clear Queue
                  </button>
                </>
              )}
            </div>
          </div>

          {compareItems.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-8 text-center text-xs text-[var(--muted-foreground)]">
              No properties queued for comparison yet. Click <strong>Compare</strong> on up to 3 property cards in{" "}
              <Link href="/explore" className="font-semibold text-[var(--terracotta)] underline">
                Explore
              </Link>
              .
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-3">
              {compareItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-4"
                >
                  <div className="text-xs font-bold text-[var(--terracotta)]">
                    {item.priceLabel}
                  </div>
                  <Link
                    href={`/listings/${item.id}`}
                    className="mt-1 block text-sm font-bold text-[var(--espresso)] hover:text-[var(--terracotta)]"
                  >
                    {item.title}
                  </Link>
                  <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">
                    {item.locality}, {item.cityName}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => void toggleWishlist(item.id)}
                      className="rounded-lg border border-[var(--border-warm)] px-2.5 py-1 text-[11px] font-semibold"
                    >
                      {wishlistIds.includes(item.id) ? "Wishlisted" : "+ Wishlist"}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleCompare(item.id)}
                      className="rounded-lg border border-[var(--border-warm)] px-2.5 py-1 text-[11px] text-red-700"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: INQUIRIES & ALERTS */}
      {tab === "activity" && (
        <div className="mt-6">
          {!currentUser ? (
            <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-8 text-center">
              <Bell className="mx-auto h-8 w-8 text-[var(--terracotta)]" />
              <h2 className="font-editorial mt-2 text-xl font-semibold text-[var(--espresso)]">
                Sign in to view Inquiries, Visits &amp; Alerts
              </h2>
              <p className="mx-auto mt-1 max-w-md text-xs text-[var(--muted-foreground)]">
                Wishlisting and browsing work without an account, while private contact requests, visit slots, and saved search alerts require Mobile OTP verification.
              </p>
              <Link
                href="/login"
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[var(--terracotta)] px-5 py-2 text-xs font-semibold text-white"
              >
                <LogIn className="h-3.5 w-3.5" />
                Login with Mobile OTP
              </Link>
            </div>
          ) : loadingActivity ? (
            <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 text-xs text-[var(--muted-foreground)]">
              Loading your inquiries, visit requests, and saved alerts...
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-5">
                <h2 className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--espresso)]">
                  <MessageSquare className="h-4 w-4 text-[var(--terracotta)]" />
                  Sent Contact Requests ({outgoingContacts.length})
                </h2>
                {outgoingContacts.length === 0 ? (
                  <p className="mt-2 text-xs text-[var(--muted-foreground)]">
                    No outgoing contact requests yet.
                  </p>
                ) : (
                  <div className="mt-3 space-y-2.5">
                    {outgoingContacts.map((c) => (
                      <div
                        key={c.id}
                        className="rounded-xl border border-[var(--border-warm)] bg-[var(--background)] p-3 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Link
                            href={`/listings/${c.listingId}`}
                            className="font-semibold text-[var(--espresso)] hover:text-[var(--terracotta)]"
                          >
                            {c.listingTitle}
                          </Link>
                          <span className="rounded bg-white px-2 py-0.5 text-[10px] font-bold">
                            {c.status}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">
                          Poster: {c.ownerName}
                          {c.ownerPhone ? ` • ${c.ownerPhone}` : " • Phone unlocked after acceptance"}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-5">
                <h2 className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--espresso)]">
                  <Bell className="h-4 w-4 text-[var(--terracotta)]" />
                  Saved Alerts ({savedSearches.length}) &amp; Visits ({outgoingVisits.length})
                </h2>
                {savedSearches.length === 0 && outgoingVisits.length === 0 ? (
                  <p className="mt-2 text-xs text-[var(--muted-foreground)]">
                    No saved search alerts or visit requests yet.
                  </p>
                ) : (
                  <div className="mt-3 space-y-2.5 text-xs">
                    {savedSearches.map((s) => (
                      <div
                        key={s.id}
                        className="flex items-center justify-between rounded-xl border border-[var(--border-warm)] bg-[var(--background)] p-3"
                      >
                        <span className="font-medium text-[var(--foreground)]">{s.label}</span>
                        <span className="text-[10px] font-semibold text-emerald-700">
                          {s.alertOn ? "Alert Active" : "Paused"}
                        </span>
                      </div>
                    ))}
                    {outgoingVisits.map((v) => (
                      <div
                        key={v.id}
                        className="rounded-xl border border-[var(--border-warm)] bg-[var(--background)] p-3"
                      >
                        <Link
                          href={`/listings/${v.listing.id}`}
                          className="font-semibold text-[var(--espresso)] hover:text-[var(--terracotta)]"
                        >
                          {v.listing.title}
                        </Link>
                        <div className="mt-1 text-[11px] text-[var(--muted-foreground)]">
                          Visit Status: <strong>{v.status}</strong> •{" "}
                          {new Date(v.slotStart).toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function WishlistDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10 text-xs text-[var(--muted-foreground)]">
          Loading User Wishlist Dashboard...
        </div>
      }
    >
      <WishlistDashboardContent />
    </Suspense>
  );
}

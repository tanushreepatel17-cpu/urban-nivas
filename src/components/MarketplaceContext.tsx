"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Locale, dictionary } from "@/lib/i18n";
import { MarketplaceItem, SAMPLE_MARKETPLACE_ITEMS } from "@/lib/marketplace";

export interface ClientAuthUser {
  id: string;
  name: string;
  phone: string;
  mobileVerified: boolean;
  roles: string[];
}

interface MarketplaceContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (typeof dictionary)["en"] | (typeof dictionary)["hi"];
  selectedCity: string;
  setSelectedCity: (slug: string) => void;
  items: MarketplaceItem[];
  dataSource: "postgresql" | "preview-fallback";
  listingsLoading: boolean;
  listingsError: string | null;
  addLocalItem: (item: MarketplaceItem) => void;
  currentUser: ClientAuthUser | null;
  compareIds: string[];
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
  wishlistIds: string[];
  recentIds: string[];
  toggleWishlist: (id: string) => Promise<boolean>;
  clearWishlist: () => void;
  recordRecentView: (id: string) => void;
  clearRecentViews: () => void;
  refreshAuth: () => Promise<void>;
  refreshListings: () => Promise<void>;
  logout: () => Promise<void>;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

const WISHLIST_STORAGE_KEY = "urban-nivas-wishlist";
const RECENT_STORAGE_KEY = "urban-nivas-recent";

export function MarketplaceProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>("en");
  const [selectedCity, setSelectedCity] = useState<string>("indore");
  const [items, setItems] = useState<MarketplaceItem[]>(SAMPLE_MARKETPLACE_ITEMS);
  const [dataSource, setDataSource] = useState<"postgresql" | "preview-fallback">(
    "preview-fallback"
  );
  const [listingsLoading, setListingsLoading] = useState<boolean>(false);
  const [listingsError, setListingsError] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<ClientAuthUser | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);

  const persistCompare = (ids: string[]) => {
    try {
      window.sessionStorage.setItem("urban-nivas-compare", JSON.stringify(ids));
    } catch {
      // Ignore storage failures
    }
  };

  const persistWishlist = (ids: string[]) => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // Ignore storage failures
    }
  };

  const persistRecent = (ids: string[]) => {
    try {
      window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // Ignore storage failures
    }
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : prev.length >= 3
        ? [...prev.slice(1), id]
        : [...prev, id];
      persistCompare(next);
      return next;
    });
  };

  const clearCompare = () => {
    setCompareIds([]);
    persistCompare([]);
  };

  const toggleWishlist = useCallback(
    async (id: string): Promise<boolean> => {
      const currentlySaved = wishlistIds.includes(id);
      const nextSaved = !currentlySaved;

      setWishlistIds((prev) => {
        const next = currentlySaved
          ? prev.filter((itemId) => itemId !== id)
          : [id, ...prev.filter((itemId) => itemId !== id)];
        persistWishlist(next);
        return next;
      });

      const targetItem = items.find((entry) => entry.id === id);
      const canSyncToServer =
        Boolean(currentUser) &&
        !targetItem?.isPreviewSample &&
        !id.startsWith("local-");

      if (canSyncToServer) {
        try {
          const res = await fetch("/api/favorites", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ listingId: id }),
          });
          if (res.ok) {
            const data = await res.json();
            return Boolean(data.favorited);
          }
        } catch {
          // Keep optimistic localStorage wishlist state if offline
        }
      }
      return nextSaved;
    },
    [wishlistIds, items, currentUser]
  );

  const clearWishlist = useCallback(() => {
    setWishlistIds([]);
    persistWishlist([]);
  }, []);

  const recordRecentView = useCallback((id: string) => {
    if (!id) return;
    setRecentIds((prev) => {
      if (prev[0] === id) return prev;
      const next = [id, ...prev.filter((itemId) => itemId !== id)].slice(0, 10);
      persistRecent(next);
      return next;
    });
  }, []);

  const clearRecentViews = useCallback(() => {
    setRecentIds([]);
    persistRecent([]);
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user ?? null);
      }
    } catch {
      // Ignore network errors during initial hydration
    }
  }, []);

  const refreshListings = useCallback(async () => {
    setListingsLoading(true);
    setListingsError(null);
    try {
      const res = await fetch("/api/listings", { cache: "no-store" });
      if (!res.ok) {
        setListingsError("Unable to load live listings from server.");
        return;
      }
      const data = await res.json();
      if (data.source === "postgresql" && Array.isArray(data.listings)) {
        setDataSource("postgresql");
        setItems(data.listings);
      } else if (Array.isArray(data.listings)) {
        setDataSource("preview-fallback");
      }
    } catch {
      setListingsError("Network error while fetching listings.");
    } finally {
      setListingsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setCurrentUser(null);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const stored = window.sessionStorage.getItem("urban-nivas-compare");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            setCompareIds(parsed.filter((x): x is string => typeof x === "string").slice(0, 3));
          }
        }
        const storedWish = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
        if (storedWish) {
          const parsedWish = JSON.parse(storedWish);
          if (Array.isArray(parsedWish)) {
            setWishlistIds(parsedWish.filter((x): x is string => typeof x === "string"));
          }
        }
        const storedRecent = window.localStorage.getItem(RECENT_STORAGE_KEY);
        if (storedRecent) {
          const parsedRecent = JSON.parse(storedRecent);
          if (Array.isArray(parsedRecent)) {
            setRecentIds(
              parsedRecent.filter((x): x is string => typeof x === "string").slice(0, 10)
            );
          }
        }
      } catch {
        // Ignore malformed storage
      }
    });

    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) setCurrentUser(data.user ?? null);
      })
      .catch(() => {});

    fetch("/api/listings", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) {
          if (active) setListingsError("Unable to load live listings from server.");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (!active || !data) return;
        setListingsError(null);
        if (data.source === "postgresql" && Array.isArray(data.listings)) {
          setDataSource("postgresql");
          setItems(data.listings);
        } else if (Array.isArray(data.listings)) {
          setDataSource("preview-fallback");
        }
      })
      .catch(() => {
        if (active) setListingsError("Network error while fetching listings.");
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    let active = true;
    fetch("/api/favorites", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !Array.isArray(data?.favorites)) return;
        const dbIds = data.favorites
          .map((f: MarketplaceItem) => f.id)
          .filter((id: unknown): id is string => typeof id === "string");
        if (dbIds.length > 0) {
          setWishlistIds((prev) => {
            const merged = Array.from(new Set([...dbIds, ...prev]));
            persistWishlist(merged);
            return merged;
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [currentUser]);

  const addLocalItem = (item: MarketplaceItem) => {
    setItems((prev) => [item, ...prev]);
  };

  return (
    <MarketplaceContext.Provider
      value={{
        locale,
        setLocale,
        t: dictionary[locale],
        selectedCity,
        setSelectedCity,
        items,
        dataSource,
        listingsLoading,
        listingsError,
        addLocalItem,
        currentUser,
        compareIds,
        toggleCompare,
        clearCompare,
        wishlistIds,
        recentIds,
        toggleWishlist,
        clearWishlist,
        recordRecentView,
        clearRecentViews,
        refreshAuth,
        refreshListings,
        logout,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error("useMarketplace must be used inside MarketplaceProvider");
  }
  return ctx;
}

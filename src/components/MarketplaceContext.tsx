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
  refreshAuth: () => Promise<void>;
  refreshListings: () => Promise<void>;
  logout: () => Promise<void>;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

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

  const persistCompare = (ids: string[]) => {
    try {
      window.sessionStorage.setItem("urban-nivas-compare", JSON.stringify(ids));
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

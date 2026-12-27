"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Building2,
  Heart,
  Languages,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  PlusCircle,
  ShieldCheck,
  UserCheck,
  X,
} from "lucide-react";
import { CITIES } from "@/lib/marketplace";
import { useMarketplace } from "./MarketplaceContext";

export function Navbar() {
  const {
    locale,
    setLocale,
    t,
    selectedCity,
    setSelectedCity,
    currentUser,
    wishlistIds,
    logout,
  } = useMarketplace();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isAdminOrMod =
    currentUser?.roles.some((r) => r === "ADMIN" || r === "MODERATOR") ?? false;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-warm)]/80 bg-[#faf7f2]/88 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--terracotta)] to-[#8a3a26] text-white shadow-sm">
            <Building2 className="h-5 w-5" />
          </span>
          <div>
            <span className="font-editorial block text-xl font-bold leading-none tracking-tight text-[var(--espresso)]">
              {t.brand}
            </span>
            <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--brass)]">
              {t.tagline}
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-[13px] font-medium text-[var(--foreground)] lg:flex">
          <Link href="/" className="hover:text-[var(--terracotta)] transition-colors">
            {t.nav.home}
          </Link>
          <Link href="/explore?tab=buy" className="hover:text-[var(--terracotta)] transition-colors">
            {t.nav.buy}
          </Link>
          <Link href="/explore?tab=rent" className="hover:text-[var(--terracotta)] transition-colors">
            {t.nav.rent}
          </Link>
          <Link href="/explore?tab=services" className="hover:text-[var(--terracotta)] transition-colors">
            {t.nav.services}
          </Link>
          <Link href="/professionals" className="hover:text-[var(--terracotta)] transition-colors">
            Studios
          </Link>
          <Link href="/explore?tab=requirements" className="hover:text-[var(--terracotta)] transition-colors">
            {t.nav.requirements}
          </Link>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <div className="flex items-center gap-1.5 rounded-full border border-[var(--border-warm)] bg-white px-3 py-1.5 text-xs shadow-2xs">
            <MapPin className="h-3.5 w-3.5 text-[var(--terracotta)]" />
            <select
              aria-label={t.nav.selectCity}
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="bg-transparent font-semibold text-[var(--foreground)] focus:outline-none"
            >
              {CITIES.map((city) => (
                <option key={city.slug} value={city.slug}>
                  {locale === "hi" ? city.nameHi : city.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setLocale(locale === "en" ? "hi" : "en")}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--border-warm)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--terracotta)] transition-colors"
            title="Switch Language"
          >
            <Languages className="h-3.5 w-3.5 text-[var(--terracotta)]" />
            {locale === "en" ? "हिंदी" : "EN"}
          </button>

          <Link
            href="/wishlist"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-warm)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--terracotta)] transition-colors"
            title="User & Visitor Wishlist Dashboard"
          >
            <Heart
              className={`h-3.5 w-3.5 ${
                wishlistIds.length > 0
                  ? "fill-[var(--terracotta)] text-[var(--terracotta)]"
                  : "text-[var(--terracotta)]"
              }`}
            />
            <span>Wishlist</span>
            {wishlistIds.length > 0 && (
              <span className="rounded-full bg-[var(--terracotta)] px-1.5 py-0.5 text-[10px] leading-none text-white">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          {currentUser ? (
            <>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-warm)] bg-white px-3 py-1.5 text-xs font-semibold">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 hover:text-[var(--terracotta)]"
                  title="Publisher Dashboard"
                >
                  <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="max-w-[90px] truncate">{currentUser.name}</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  title="Logout"
                  className="ml-1 text-[var(--muted-foreground)] hover:text-[var(--terracotta)]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
              {isAdminOrMod && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border-warm)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--espresso)] hover:border-[var(--terracotta)] hover:text-[var(--terracotta)] transition-colors"
                  title="Admin Dashboard"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[var(--terracotta)]" />
                  Admin
                </Link>
              )}
            </>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-warm)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--terracotta)] transition-colors"
            >
              <LogIn className="h-3.5 w-3.5 text-[var(--terracotta)]" />
              Login
            </Link>
          )}

          <Link
            href="/post"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--espresso)] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[var(--terracotta)] transition-colors"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            {t.nav.postFreeAd}
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/post"
            className="inline-flex items-center gap-1 rounded-lg bg-[var(--terracotta)] px-3 py-1.5 text-xs font-semibold text-white"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            {t.nav.postFreeAd}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
            className="rounded-lg border border-[var(--border-warm)] p-1.5 text-[var(--foreground)]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[var(--border-warm)] bg-[var(--surface)] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium">
            <Link href="/" onClick={() => setMobileOpen(false)}>
              {t.nav.home}
            </Link>
            <Link href="/explore?tab=buy" onClick={() => setMobileOpen(false)}>
              {t.nav.buy}
            </Link>
            <Link href="/explore?tab=rent" onClick={() => setMobileOpen(false)}>
              {t.nav.rent}
            </Link>
            <Link href="/explore?tab=services" onClick={() => setMobileOpen(false)}>
              {t.nav.services}
            </Link>
            <Link href="/professionals" onClick={() => setMobileOpen(false)}>
              Professionals &amp; Portfolios
            </Link>
            <Link href="/explore?tab=requirements" onClick={() => setMobileOpen(false)}>
              {t.nav.requirements}
            </Link>
            <Link href="/wishlist" onClick={() => setMobileOpen(false)}>
              User Wishlist Dashboard ({wishlistIds.length})
            </Link>
            {isAdminOrMod && (
              <Link href="/admin" onClick={() => setMobileOpen(false)}>
                Admin Dashboard
              </Link>
            )}
            {currentUser ? (
              <>
                <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                  Publisher Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="text-left text-[var(--terracotta)]"
                >
                  Logout ({currentUser.name})
                </button>
              </>
            ) : (
              <Link href="/login" onClick={() => setMobileOpen(false)}>
                Login with Mobile OTP
              </Link>
            )}
            <div className="flex items-center justify-between pt-2 border-t border-[var(--border-warm)]">
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="rounded-lg border border-[var(--border-warm)] bg-[var(--background)] px-2.5 py-1.5 text-sm"
              >
                {CITIES.map((city) => (
                  <option key={city.slug} value={city.slug}>
                    {locale === "hi" ? city.nameHi : city.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setLocale(locale === "en" ? "hi" : "en")}
                className="rounded-lg border border-[var(--border-warm)] px-3 py-1.5 text-xs font-semibold"
              >
                {locale === "en" ? "हिंदी में देखें" : "Switch to English"}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

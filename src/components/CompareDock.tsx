"use client";

import Link from "next/link";
import { ArrowRight, Scale, X } from "lucide-react";
import { useMarketplace } from "./MarketplaceContext";

export function CompareDock() {
  const { compareIds, items, clearCompare } = useMarketplace();

  if (compareIds.length === 0) return null;

  const selected = items.filter((i) => compareIds.includes(i.id));

  return (
    <div className="fixed bottom-4 left-1/2 z-50 w-[92%] max-w-2xl -translate-x-1/2 rounded-full border border-[#3d352e] bg-[#1e1b18]/95 px-4 py-2.5 text-white shadow-2xl backdrop-blur-md">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs">
          <Scale className="h-4 w-4 text-[#d6a972]" />
          <span className="font-semibold">
            {selected.length} / 3 selected for comparison
          </span>
          <span className="hidden truncate text-stone-300 sm:inline max-w-[240px]">
            ({selected.map((s) => s.locality).join(" vs ")})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/compare"
            className="inline-flex items-center gap-1 rounded-full bg-[var(--terracotta)] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[var(--terracotta-dark)]"
          >
            Compare <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={clearCompare}
            aria-label="Clear comparison"
            className="rounded-full p-1 text-stone-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

import { CITIES, CATEGORIES } from "./marketplace";

export interface ExtractedSearchFilters {
  citySlug?: string;
  cityName?: string;
  locality?: string;
  tab?: "buy" | "rent" | "services" | "requirements";
  categorySlug?: string;
  categoryLabel?: string;
  bhk?: number;
  maxPrice?: number;
  furnishing?: "Furnished" | "Semi-Furnished" | "Unfurnished";
  ownerOnly?: boolean;
  residualKeywords: string[];
}

/**
 * Deterministic Hindi/Hinglish/English natural-language query parser (Spec Section 8).
 * Extracts explainable, user-correctable filters without inventing any listing facts.
 */
export function parseNaturalLanguageSearch(rawQuery: string): ExtractedSearchFilters {
  const input = rawQuery.trim();
  const lower = input.toLowerCase();
  const result: ExtractedSearchFilters = { residualKeywords: [] };

  if (!input) return result;

  // 1. Explicit city extraction first (EN + HI) so shared locality names resolve accurately
  for (const city of CITIES) {
    if (lower.includes(city.name.toLowerCase()) || input.includes(city.nameHi)) {
      result.citySlug = city.slug;
      result.cityName = city.name;
      break;
    }
  }

  // 2. Locality extraction (preferring matched city if specified, word-boundary for short names like ITI)
  const citiesToSearch = result.citySlug
    ? CITIES.filter((c) => c.slug === result.citySlug)
    : CITIES;

  for (const city of citiesToSearch) {
    for (const loc of city.localities) {
      const locLower = loc.toLowerCase();
      const matched =
        locLower.length <= 4
          ? new RegExp(`\\b${locLower}\\b`, "i").test(input)
          : lower.includes(locLower);
      if (matched) {
        result.locality = loc;
        if (!result.citySlug) {
          result.citySlug = city.slug;
          result.cityName = city.name;
        }
        break;
      }
    }
    if (result.locality) break;
  }

  // 2. BHK extraction ("2 bhk", "2bhk", "3 बीएचके")
  const bhkMatch = lower.match(/\b([1-4])\s*(?:bhk|बीएचके)\b/i);
  if (bhkMatch) {
    result.bhk = Number(bhkMatch[1]);
  }

  // 3. Budget extraction ("under 15000", "below 16k", "15000 ke andar", "45 lakh", "45L")
  const lakhMatch = lower.match(/(?:under|below|upto|up to|max|के अंदर|से कम)?\s*(\d+(?:\.\d+)?)\s*(?:lakh|lac|l)\b/i);
  const kMatch = lower.match(/(?:under|below|upto|up to|max|के अंदर|से कम)?\s*(\d+(?:\.\d+)?)\s*k\b/i);
  const plainNumMatch = lower.match(/(?:under|below|upto|up to|less than|के अंदर|से कम|₹)\s*(\d{4,8})\b/i);

  if (lakhMatch) {
    result.maxPrice = Math.round(Number(lakhMatch[1]) * 100000);
  } else if (kMatch) {
    result.maxPrice = Math.round(Number(kMatch[1]) * 1000);
  } else if (plainNumMatch) {
    result.maxPrice = Number(plainNumMatch[1]);
  }

  // 4. Furnishing
  if (lower.includes("semi-furnished") || lower.includes("semi furnished")) {
    result.furnishing = "Semi-Furnished";
  } else if (lower.includes("unfurnished")) {
    result.furnishing = "Unfurnished";
  } else if (lower.includes("furnished") || input.includes("फर्निश्ड")) {
    result.furnishing = "Furnished";
  }

  // 5. Owner-only intent
  if (lower.includes("owner") || lower.includes("no broker") || lower.includes("nobroker")) {
    result.ownerOnly = true;
  }

  // 6. Intent / Tab detection
  if (
    lower.includes("need") ||
    lower.includes("chahiye") ||
    lower.includes("looking for") ||
    lower.includes("requirement") ||
    input.includes("चाहिए")
  ) {
    result.tab = "requirements";
  } else if (
    lower.includes("kitchen") ||
    lower.includes("interior") ||
    lower.includes("renovation") ||
    lower.includes("waterproof") ||
    lower.includes("builder") ||
    lower.includes("plumb") ||
    lower.includes("paint") ||
    lower.includes("architect") ||
    lower.includes("contractor") ||
    lower.includes("mistri")
  ) {
    result.tab = "services";
  } else if (
    lower.includes("buy") ||
    lower.includes("sale") ||
    lower.includes("plot") ||
    lower.includes("land") ||
    lower.includes("kharid")
  ) {
    result.tab = "buy";
  } else if (
    lower.includes("rent") ||
    lower.includes("room") ||
    lower.includes("pg") ||
    lower.includes("hostel") ||
    lower.includes("kiraya") ||
    input.includes("किराया") ||
    input.includes("कमरा")
  ) {
    result.tab = "rent";
  }

  // 7. Category hint
  for (const cat of CATEGORIES) {
    const slugTokens = cat.slug.split("-");
    if (slugTokens.some((tok) => tok.length > 3 && lower.includes(tok))) {
      result.categorySlug = cat.slug;
      result.categoryLabel = cat.name;
      break;
    }
  }

  return result;
}

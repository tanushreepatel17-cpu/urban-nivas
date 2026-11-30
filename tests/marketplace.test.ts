import assert from "node:assert/strict";
import test from "node:test";
import {
  SAMPLE_MARKETPLACE_ITEMS,
  findDeterministicMatches,
  sanitizeMediaUrls,
} from "../src/lib/marketplace";
import { parseNaturalLanguageSearch } from "../src/lib/nl-search";
import {
  detectListingSignals,
  maskExposedPhones,
} from "../src/lib/moderation";

test("findDeterministicMatches pairs compatible offer and requirement with explainable reasons", () => {
  const offer = SAMPLE_MARKETPLACE_ITEMS.find((i) => i.id === "preview-prop-1");
  assert.ok(offer, "Expected sample property offer");

  const matches = findDeterministicMatches(offer, SAMPLE_MARKETPLACE_ITEMS);
  assert.equal(matches.length, 1);
  assert.equal(matches[0].item.id, "preview-req-1");
  assert.ok(matches[0].reasons.some((r) => r.includes("Same city")));
  assert.ok(matches[0].reasons.some((r) => r.includes("2 BHK match")));
});

test("findDeterministicMatches pairs service offer and service requirement in same category", () => {
  const serviceOffer = SAMPLE_MARKETPLACE_ITEMS.find((i) => i.id === "preview-srv-1");
  assert.ok(serviceOffer);

  const matches = findDeterministicMatches(serviceOffer, SAMPLE_MARKETPLACE_ITEMS);
  assert.equal(matches.length, 1);
  assert.equal(matches[0].item.id, "preview-srv-req-1");
});

test("parseNaturalLanguageSearch extracts city, BHK, budget, and furnishing from Hinglish query", () => {
  const parsed = parseNaturalLanguageSearch("Indore me 2 BHK semi-furnished under 16k");
  assert.equal(parsed.citySlug, "indore");
  assert.equal(parsed.bhk, 2);
  assert.equal(parsed.maxPrice, 16000);
  assert.equal(parsed.furnishing, "Semi-Furnished");
});

test("parseNaturalLanguageSearch resolves Jabalpur ITI room query accurately", () => {
  const parsed = parseNaturalLanguageSearch("Jabalpur ITI room under 6500");
  assert.equal(parsed.citySlug, "jabalpur");
  assert.equal(parsed.locality, "ITI");
  assert.equal(parsed.maxPrice, 6500);
  assert.equal(parsed.tab, "rent");
});

test("maskExposedPhones strips 10-digit Indian phone numbers from public text", () => {
  const { maskedText, hadExposedPhone } = maskExposedPhones(
    "Call me on 9876543210 for flat visit"
  );
  assert.equal(hadExposedPhone, true);
  assert.equal(maskedText.includes("9876543210"), false);
  assert.ok(maskedText.includes("Connect Privately"));
});

test("detectListingSignals flags duplicate similarity and exposed phone PII", () => {
  const signals = detectListingSignals({
    title: "2 BHK Semi-Furnished Flat near Scheme 54",
    description:
      "Direct owner listing with modular kitchen balcony two-wheeler parking and 24x7 water call 9876543210",
    priceValue: 14500,
    intent: "RENT",
    existingTitles: [
      "2 BHK Semi-Furnished Flat near Scheme 54 Direct owner listing with modular kitchen, balcony, two-wheeler parking, and 24x7 water.",
    ],
  });

  const codes = signals.map((s) => s.code);
  assert.ok(codes.includes("EXPOSED_PHONE_PII"));
  assert.ok(codes.includes("DUPLICATE_SIMILARITY"));
});

test("sanitizeMediaUrls allows safe images up to 4 items and rejects unsafe protocols", () => {
  const result = sanitizeMediaUrls([
    "/images/hero-residence.jpg",
    "https://example.com/flat-living.jpg",
    "data:image/jpeg;base64,/9j/4AAQ",
    "javascript:alert(1)",
    "http://insecure.example.com/room.jpg",
    "data:image/svg+xml;base64,PHN2Zz4=",
    "/images/../secret.txt",
    "/images/hero-residence.jpg",
    "https://example.com/bedroom.webp",
    "https://example.com/extra-5th.png",
  ]);

  assert.deepEqual(result, [
    "/images/hero-residence.jpg",
    "https://example.com/flat-living.jpg",
    "data:image/jpeg;base64,/9j/4AAQ",
    "https://example.com/bedroom.webp",
  ]);
});

export type ListingKind =
  | "PROPERTY_OFFER"
  | "PROPERTY_REQUIREMENT"
  | "SERVICE_OFFER"
  | "SERVICE_REQUIREMENT";

export type ListingIntent = "RENT" | "SALE" | "BUY" | "SERVICE";

export type AdvertiserRole =
  | "OWNER"
  | "BROKER"
  | "BUILDER"
  | "INDEPENDENT_PROVIDER"
  | "SEEKER";

export type CategoryGroup = "RENTAL" | "SALE" | "SERVICE";

export interface CityOption {
  slug: string;
  name: string;
  nameHi: string;
  state: string;
  localities: string[];
}

export interface CategoryOption {
  slug: string;
  name: string;
  nameHi: string;
  group: CategoryGroup;
  supportsBhk: boolean;
}

export interface MarketplaceItem {
  id: string;
  kind: ListingKind;
  intent: ListingIntent;
  advertiserRole: AdvertiserRole;
  categorySlug: string;
  categoryLabel: string;
  citySlug: string;
  cityName: string;
  locality: string;
  title: string;
  description: string;
  priceLabel: string;
  priceValue: number;
  depositLabel?: string;
  brokerageLabel?: string;
  bhk?: number;
  areaLabel?: string;
  furnishing?: "Furnished" | "Semi-Furnished" | "Unfurnished";
  timeline?: string;
  verifications: ("Mobile OTP" | "Identity" | "Ownership" | "Business")[];
  lastConfirmedAt: string;
  status: "ACTIVE" | "PENDING_MODERATION" | "EXPIRED";
  coverImage?: string;
  mediaUrls?: string[];
  isPreviewSample: boolean;
}

export const CITIES: CityOption[] = [
  {
    slug: "indore",
    name: "Indore",
    nameHi: "इंदौर",
    state: "Madhya Pradesh",
    localities: [
      "Vijay Nagar",
      "Palasia",
      "Bhawarkua",
      "Rau",
      "Super Corridor",
      "Nipania",
      "Rajendra Nagar",
      "Annapurna",
    ],
  },
  {
    slug: "jabalpur",
    name: "Jabalpur",
    nameHi: "जबलपुर",
    state: "Madhya Pradesh",
    localities: [
      "ITI",
      "Adhartal",
      "Ranjhi",
      "Civil Lines",
      "Napier Town",
      "Wright Town",
      "Vijay Nagar",
      "Garha",
      "Madan Mahal",
      "Gorakhpur",
      "Sadar",
      "Gwarighat",
      "Tilhari",
      "Bilhari",
      "Karmeta",
    ],
  },
  {
    slug: "sagar",
    name: "Sagar",
    nameHi: "सागर",
    state: "Madhya Pradesh",
    localities: ["Makronia", "Civil Lines", "Gopal Ganj", "Tili Road", "Bada Bazar"],
  },
  {
    slug: "damoh",
    name: "Damoh",
    nameHi: "दमोह",
    state: "Madhya Pradesh",
    localities: ["Civil Ward", "Station Road", "Jabalpur Naka", "Killai Naka"],
  },
  {
    slug: "bhopal",
    name: "Bhopal",
    nameHi: "भोपाल",
    state: "Madhya Pradesh",
    localities: [
      "MP Nagar",
      "Arera Colony",
      "Kolar Road",
      "Hoshangabad Road",
      "Indrapuri",
      "Bairagarh",
    ],
  },
];

export const CATEGORIES: CategoryOption[] = [
  { slug: "flat-apartment", name: "Flat / Apartment", nameHi: "फ्लैट / अपार्टमेंट", group: "RENTAL", supportsBhk: true },
  { slug: "room-pg", name: "Room / PG / Hostel", nameHi: "कमरा / पीजी / हॉस्टल", group: "RENTAL", supportsBhk: false },
  { slug: "independent-house", name: "Independent House / Villa", nameHi: "स्वतंत्र मकान / विला", group: "RENTAL", supportsBhk: true },
  { slug: "commercial-rental", name: "Shop / Office / Warehouse", nameHi: "दुकान / ऑफिस / गोदाम", group: "RENTAL", supportsBhk: false },
  { slug: "residential-plot", name: "Residential Plot / Land", nameHi: "रेजिडेंशियल प्लॉट / जमीन", group: "SALE", supportsBhk: false },
  { slug: "sale-home", name: "House / Flat for Sale", nameHi: "बिक्री के लिए घर / फ्लैट", group: "SALE", supportsBhk: true },
  { slug: "construction-builder", name: "Construction & Builders", nameHi: "कंस्ट्रक्शन और बिल्डर", group: "SERVICE", supportsBhk: false },
  { slug: "renovation", name: "Home Renovation", nameHi: "होम रेनोवेशन", group: "SERVICE", supportsBhk: false },
  { slug: "interior-design", name: "Interior & Modular Kitchen", nameHi: "इंटीरियर और मॉड्यूलर किचन", group: "SERVICE", supportsBhk: false },
  { slug: "plumbing-electrical", name: "Plumbing, Electrical & Painting", nameHi: "प्लंबिंग, इलेक्ट्रिकल और पेंटिंग", group: "SERVICE", supportsBhk: false },
];

/**
 * Sample preview data for UI development and staging only.
 * Per spec Section 2 & 15, sample records must never be presented as genuine live inventory.
 */
export const SAMPLE_MARKETPLACE_ITEMS: MarketplaceItem[] = [
  {
    id: "preview-prop-1",
    kind: "PROPERTY_OFFER",
    intent: "RENT",
    advertiserRole: "OWNER",
    categorySlug: "flat-apartment",
    categoryLabel: "Flat / Apartment",
    citySlug: "indore",
    cityName: "Indore",
    locality: "Vijay Nagar",
    title: "2 BHK Semi-Furnished Flat near Scheme 54",
    description: "Direct owner listing with modular kitchen, balcony, two-wheeler parking, and 24x7 water.",
    priceLabel: "₹14,500 / month",
    priceValue: 14500,
    depositLabel: "₹29,000 security deposit",
    brokerageLabel: "Zero brokerage (Owner)",
    bhk: 2,
    areaLabel: "1,050 sq.ft",
    furnishing: "Semi-Furnished",
    verifications: ["Mobile OTP", "Ownership"],
    lastConfirmedAt: "Confirmed 2 days ago",
    status: "ACTIVE",
    coverImage: "/images/hero-residence.jpg",
    isPreviewSample: true,
  },
  {
    id: "preview-prop-2",
    kind: "PROPERTY_OFFER",
    intent: "RENT",
    advertiserRole: "OWNER",
    categorySlug: "room-pg",
    categoryLabel: "Room / PG / Hostel",
    citySlug: "indore",
    cityName: "Indore",
    locality: "Bhawarkua",
    title: "Furnished Single Room for Student / Working Professional",
    description: "Attached washroom, study table, Wi-Fi ready, walkable from main coaching & BRTS stop.",
    priceLabel: "₹6,000 / month",
    priceValue: 6000,
    depositLabel: "₹6,000 deposit",
    brokerageLabel: "Zero brokerage (Owner)",
    areaLabel: "180 sq.ft",
    furnishing: "Furnished",
    verifications: ["Mobile OTP"],
    lastConfirmedAt: "Confirmed today",
    status: "ACTIVE",
    coverImage: "/images/bespoke-woodwork.jpg",
    isPreviewSample: true,
  },
  {
    id: "preview-prop-3",
    kind: "PROPERTY_OFFER",
    intent: "SALE",
    advertiserRole: "OWNER",
    categorySlug: "residential-plot",
    categoryLabel: "Residential Plot / Land",
    citySlug: "indore",
    cityName: "Indore",
    locality: "Super Corridor",
    title: "1,200 sq.ft East-Facing Residential Plot",
    description: "Diverted residential plot on 30 ft road, clear boundary demarcation, peaceful colony.",
    priceLabel: "₹42,00,000",
    priceValue: 4200000,
    brokerageLabel: "Direct Owner Sale",
    areaLabel: "1,200 sq.ft",
    verifications: ["Mobile OTP", "Identity", "Ownership"],
    lastConfirmedAt: "Confirmed 1 day ago",
    status: "ACTIVE",
    coverImage: "/images/duplex-elevation.jpg",
    isPreviewSample: true,
  },
  {
    id: "preview-req-1",
    kind: "PROPERTY_REQUIREMENT",
    intent: "RENT",
    advertiserRole: "SEEKER",
    categorySlug: "flat-apartment",
    categoryLabel: "Flat / Apartment",
    citySlug: "indore",
    cityName: "Indore",
    locality: "Vijay Nagar",
    title: "Need 2 BHK Flat in Vijay Nagar / Nipania",
    description: "Small family looking for semi-furnished 2 BHK with lift and covered parking. Move-in next month.",
    priceLabel: "Budget up to ₹16,000/mo",
    priceValue: 16000,
    bhk: 2,
    timeline: "Within 30 days",
    verifications: ["Mobile OTP"],
    lastConfirmedAt: "Posted 1 day ago",
    status: "ACTIVE",
    isPreviewSample: true,
  },
  {
    id: "preview-srv-1",
    kind: "SERVICE_OFFER",
    intent: "SERVICE",
    advertiserRole: "INDEPENDENT_PROVIDER",
    categorySlug: "interior-design",
    categoryLabel: "Interior & Modular Kitchen",
    citySlug: "indore",
    cityName: "Indore",
    locality: "Palasia",
    title: "Independent Modular Kitchen & Wardrobe Designer",
    description: "8+ years experience in HDHMR & BWP ply kitchens, 3D layout planning, transparent item-wise quotes.",
    priceLabel: "From ₹1,350 / sq.ft (indicative)",
    priceValue: 1350,
    verifications: ["Mobile OTP", "Identity", "Business"],
    lastConfirmedAt: "Confirmed 3 days ago",
    status: "ACTIVE",
    coverImage: "/images/modular-kitchen.jpg",
    isPreviewSample: true,
  },
  {
    id: "preview-srv-req-1",
    kind: "SERVICE_REQUIREMENT",
    intent: "SERVICE",
    advertiserRole: "SEEKER",
    categorySlug: "interior-design",
    categoryLabel: "Interior & Modular Kitchen",
    citySlug: "indore",
    cityName: "Indore",
    locality: "Palasia",
    title: "Need Modular Kitchen + Wardrobe Work for 2 BHK",
    description: "Looking for 2–3 itemized quotations with material warranty and 45-day completion timeline.",
    priceLabel: "Est. budget ₹1.5L – ₹2.2L",
    priceValue: 220000,
    timeline: "Within 30 days",
    verifications: ["Mobile OTP"],
    lastConfirmedAt: "Posted today",
    status: "ACTIVE",
    isPreviewSample: true,
  },
  {
    id: "preview-jbp-1",
    kind: "PROPERTY_OFFER",
    intent: "RENT",
    advertiserRole: "OWNER",
    categorySlug: "room-pg",
    categoryLabel: "Room / PG / Hostel",
    citySlug: "jabalpur",
    cityName: "Jabalpur",
    locality: "ITI",
    title: "Furnished Single / 1 BHK Room near ITI, Jabalpur",
    description: "Clean independent room near ITI Madhotal / Adhartal road with attached bath, RO water, and bike parking.",
    priceLabel: "₹5,500 / month",
    priceValue: 5500,
    depositLabel: "₹5,500 deposit",
    brokerageLabel: "Zero brokerage (Owner)",
    areaLabel: "220 sq.ft",
    furnishing: "Furnished",
    verifications: ["Mobile OTP", "Ownership"],
    lastConfirmedAt: "Confirmed today",
    status: "ACTIVE",
    coverImage: "/images/bespoke-woodwork.jpg",
    isPreviewSample: true,
  },
  {
    id: "preview-jbp-2",
    kind: "PROPERTY_OFFER",
    intent: "RENT",
    advertiserRole: "OWNER",
    categorySlug: "flat-apartment",
    categoryLabel: "Flat / Apartment",
    citySlug: "jabalpur",
    cityName: "Jabalpur",
    locality: "Civil Lines",
    title: "2 BHK Family Flat in Civil Lines, Jabalpur",
    description: "Well-ventilated 2 BHK flat with balcony, modular kitchen, covered parking, and peaceful residential lane.",
    priceLabel: "₹12,500 / month",
    priceValue: 12500,
    depositLabel: "₹25,000 security deposit",
    brokerageLabel: "Zero brokerage (Owner)",
    bhk: 2,
    areaLabel: "1,020 sq.ft",
    furnishing: "Semi-Furnished",
    verifications: ["Mobile OTP", "Identity"],
    lastConfirmedAt: "Confirmed 1 day ago",
    status: "ACTIVE",
    coverImage: "/images/hero-residence.jpg",
    isPreviewSample: true,
  },
  {
    id: "preview-jbp-req-1",
    kind: "PROPERTY_REQUIREMENT",
    intent: "RENT",
    advertiserRole: "SEEKER",
    categorySlug: "room-pg",
    categoryLabel: "Room / PG / Hostel",
    citySlug: "jabalpur",
    cityName: "Jabalpur",
    locality: "ITI",
    title: "Need Room / 1 BHK near ITI or Adhartal, Jabalpur",
    description: "Student / trainee looking for a clean furnished room near ITI Chungi / Adhartal within walking distance of main road.",
    priceLabel: "Budget up to ₹6,500/mo",
    priceValue: 6500,
    timeline: "Immediate",
    verifications: ["Mobile OTP"],
    lastConfirmedAt: "Posted today",
    status: "ACTIVE",
    isPreviewSample: true,
  },
  {
    id: "preview-jbp-srv-1",
    kind: "SERVICE_OFFER",
    intent: "SERVICE",
    advertiserRole: "INDEPENDENT_PROVIDER",
    categorySlug: "renovation",
    categoryLabel: "Home Renovation",
    citySlug: "jabalpur",
    cityName: "Jabalpur",
    locality: "Wright Town",
    title: "Terrace Waterproofing & Home Renovation Specialist",
    description: "Serving Jabalpur (Civil Lines, ITI, Wright Town, Garha) with itemized scope and material quotes.",
    priceLabel: "From ₹48 / sq.ft (indicative)",
    priceValue: 48,
    verifications: ["Mobile OTP", "Identity"],
    lastConfirmedAt: "Confirmed 2 days ago",
    status: "ACTIVE",
    coverImage: "/images/duplex-elevation.jpg",
    isPreviewSample: true,
  },
];

export interface MatchResult {
  item: MarketplaceItem;
  reasons: string[];
}

/**
 * Deterministic MVP two-way matching (Spec Section 8).
 * Matches offers <-> requirements using city, category, intent, and budget overlap.
 */
export function findDeterministicMatches(
  target: MarketplaceItem,
  pool: MarketplaceItem[]
): MatchResult[] {
  const counterpartKind: Record<ListingKind, ListingKind> = {
    PROPERTY_OFFER: "PROPERTY_REQUIREMENT",
    PROPERTY_REQUIREMENT: "PROPERTY_OFFER",
    SERVICE_OFFER: "SERVICE_REQUIREMENT",
    SERVICE_REQUIREMENT: "SERVICE_OFFER",
  };

  const neededKind = counterpartKind[target.kind];

  return pool
    .filter((candidate) => {
      if (candidate.id === target.id) return false;
      if (candidate.kind !== neededKind) return false;
      if (candidate.status !== "ACTIVE") return false;
      if (candidate.citySlug !== target.citySlug) return false;
      if (candidate.categorySlug !== target.categorySlug) return false;

      if (target.kind === "PROPERTY_OFFER" && candidate.kind === "PROPERTY_REQUIREMENT") {
        const intentCompatible =
          (target.intent === "RENT" && candidate.intent === "RENT") ||
          (target.intent === "SALE" && (candidate.intent === "BUY" || candidate.intent === "SALE"));
        if (!intentCompatible) return false;
        if (target.priceValue > candidate.priceValue * 1.15) return false;
      }

      if (target.kind === "PROPERTY_REQUIREMENT" && candidate.kind === "PROPERTY_OFFER") {
        const intentCompatible =
          (target.intent === "RENT" && candidate.intent === "RENT") ||
          ((target.intent === "BUY" || target.intent === "SALE") && candidate.intent === "SALE");
        if (!intentCompatible) return false;
        if (candidate.priceValue > target.priceValue * 1.15) return false;
      }

      return true;
    })
    .map((candidate) => {
      const reasons: string[] = [
        `Same city (${candidate.cityName})`,
        `Matching category (${candidate.categoryLabel})`,
      ];
      if (candidate.locality.toLowerCase() === target.locality.toLowerCase()) {
        reasons.push(`Same locality (${candidate.locality})`);
      }
      if (target.bhk && candidate.bhk && target.bhk === candidate.bhk) {
        reasons.push(`${target.bhk} BHK match`);
      }
      if (target.kind.startsWith("PROPERTY")) {
        reasons.push("Within budget range");
      }
      return { item: candidate, reasons };
    });
}

const SAFE_DATA_IMAGE_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i;
const MAX_MEDIA_ITEMS = 4;
const MAX_DATA_URL_LENGTH = 2_800_000;

/**
 * Validates and deduplicates listing image URLs/data URIs for safe storage and rendering.
 * Blocks SVG scripts, insecure protocols, and oversized payloads.
 */
export function sanitizeMediaUrls(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const valid: string[] = [];

  for (const raw of input) {
    if (typeof raw !== "string") continue;
    const candidate = raw.trim();
    if (!candidate || seen.has(candidate)) continue;

    const isSafeLocal = candidate.startsWith("/images/") && !candidate.includes("..");
    const isSafeHttps =
      candidate.startsWith("https://") &&
      candidate.length <= 1000 &&
      !/[\s"'<>]/.test(candidate);
    const isSafeDataImage =
      candidate.length <= MAX_DATA_URL_LENGTH && SAFE_DATA_IMAGE_RE.test(candidate);

    if (isSafeLocal || isSafeHttps || isSafeDataImage) {
      seen.add(candidate);
      valid.push(candidate);
    }
    if (valid.length >= MAX_MEDIA_ITEMS) break;
  }

  return valid;
}

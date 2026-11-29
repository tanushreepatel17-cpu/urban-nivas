import { MarketplaceItem } from "./marketplace";

export interface PortfolioWorkItem {
  id: string;
  title: string;
  category: string;
  location: string;
  year: string;
  scopeNote: string;
  imageUrl?: string;
  palette: "terracotta" | "espresso" | "sand" | "sage";
}

export interface ProfessionalProfileView {
  id: string;
  slug: string;
  businessName: string;
  headline: string;
  bio: string;
  citySlug: string;
  cityName: string;
  coverImage?: string;
  specialties: string[];
  experienceYears: number;
  serviceRadiusKm: number;
  indicativeRate: string;
  credentials: string;
  verifications: ("Mobile OTP" | "Identity" | "Business Credentials")[];
  portfolioItems: PortfolioWorkItem[];
  activeListings: MarketplaceItem[];
  isPreviewSample: boolean;
}

/**
 * Preview showcase profiles for UI development & staging.
 * Never represented as genuine live endorsements or Urban Nivas in-house teams.
 */
export const SAMPLE_PROFESSIONALS: ProfessionalProfileView[] = [
  {
    id: "pro-preview-1",
    slug: "aarav-interiors-atelier-indore",
    businessName: "Aarav Interiors & Bespoke Woodwork",
    headline: "Architectural Interior Planning, Modular Kitchens & Custom Cabinetry",
    bio: "Independent interior design practice serving residential homeowners across Indore. Focused on breathable natural materials, BWP/HDHMR modular joinery, and itemized material-transparent quotations.",
    citySlug: "indore",
    cityName: "Indore",
    coverImage: "/images/hero-residence.jpg",
    specialties: ["Interior Design", "Modular Kitchens", "Custom Carpentry"],
    experienceYears: 9,
    serviceRadiusKm: 25,
    indicativeRate: "From ₹1,350 / sq.ft",
    credentials: "Diploma in Interior Architecture • GST Registered Independent Practice",
    verifications: ["Mobile OTP", "Identity", "Business Credentials"],
    isPreviewSample: true,
    portfolioItems: [
      {
        id: "pf-1",
        title: "Warm Teak & Lime-Wash Residence",
        category: "Full Home Interior",
        location: "Vijay Nagar, Indore",
        year: "2026",
        scopeNote: "1,650 sq.ft 3 BHK • Fluted oak paneling, quartz island kitchen, concealed lighting",
        imageUrl: "/images/hero-residence.jpg",
        palette: "terracotta",
      },
      {
        id: "pf-2",
        title: "Compact Matte-Olive Modular Kitchen",
        category: "Modular Kitchen",
        location: "Palasia, Indore",
        year: "2025",
        scopeNote: "L-shaped BWP ply carcass, soft-close hardware, tall pantry pull-out unit",
        imageUrl: "/images/modular-kitchen.jpg",
        palette: "sage",
      },
      {
        id: "pf-3",
        title: "Minimal Wardrobe & Study Suite",
        category: "Custom Carpentry",
        location: "Nipania, Indore",
        year: "2025",
        scopeNote: "Floor-to-ceiling cane-inlay wardrobes and acoustic work nook",
        imageUrl: "/images/bespoke-woodwork.jpg",
        palette: "sand",
      },
    ],
    activeListings: [],
  },
  {
    id: "pro-preview-2",
    slug: "malwa-structural-civil-studio",
    businessName: "Malwa Structural & Civil Studio",
    headline: "Residential Architecture, Elevation Design & Turnkey Supervision",
    bio: "Independent civil engineering and architectural consultancy helping plot owners plan Vastu-aligned layouts, structural drawings, and stage-wise construction supervision.",
    citySlug: "indore",
    cityName: "Indore",
    coverImage: "/images/duplex-elevation.jpg",
    specialties: ["Architecture", "Structural Engineering", "Exterior Elevation"],
    experienceYears: 12,
    serviceRadiusKm: 35,
    indicativeRate: "From ₹45 / sq.ft (Design)",
    credentials: "B.E. Civil • Structural Consultant Registration",
    verifications: ["Mobile OTP", "Identity", "Business Credentials"],
    isPreviewSample: true,
    portfolioItems: [
      {
        id: "pf-4",
        title: "30×50 Courtyard Duplex Elevation",
        category: "Architecture & Elevation",
        location: "Super Corridor, Indore",
        year: "2026",
        scopeNote: "Brick-jaali passive cooling facade with double-height living court",
        imageUrl: "/images/duplex-elevation.jpg",
        palette: "espresso",
      },
      {
        id: "pf-5",
        title: "G+2 Corner Plot Structural Plan",
        category: "Structural Engineering",
        location: "Rau, Indore",
        year: "2025",
        scopeNote: "Soil-tested footing design, reinforcement schedules, and bar-bending BOQ",
        palette: "sand",
      },
    ],
    activeListings: [],
  },
  {
    id: "pro-preview-3",
    slug: "narmada-renovation-waterproofing",
    businessName: "Narmada Waterproofing & Home Restoration",
    headline: "Terrace Waterproofing, Damp Treatment & Exterior Repainting",
    bio: "Specialized independent contractor team handling monsoon seepage diagnostics, elastomeric terrace coatings, bathroom tile-grout sealing, and exterior weather-coat restoration.",
    citySlug: "jabalpur",
    cityName: "Jabalpur",
    coverImage: "/images/modular-kitchen.jpg",
    specialties: ["Waterproofing", "Home Renovation", "Painting"],
    experienceYears: 7,
    serviceRadiusKm: 20,
    indicativeRate: "From ₹48 / sq.ft",
    credentials: "Certified Polymer Coating Applicator",
    verifications: ["Mobile OTP", "Identity"],
    isPreviewSample: true,
    portfolioItems: [
      {
        id: "pf-6",
        title: "2,200 sq.ft Heritage Terrace Sealing",
        category: "Waterproofing",
        location: "Civil Lines, Jabalpur",
        year: "2026",
        scopeNote: "Crack-bridging fiber mesh with 3-coat elastomeric membrane & slope screed",
        palette: "terracotta",
      },
    ],
    activeListings: [],
  },
];

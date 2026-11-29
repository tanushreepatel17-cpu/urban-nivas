export interface PricingPlan {
  code: string;
  name: string;
  priceLabel: string;
  amountInr: number | null;
  cadence: string;
  audience: string;
  highlights: string[];
  isProposed: true;
}

export const PROPOSED_LAUNCH_PLANS: PricingPlan[] = [
  {
    code: "FREE_CORE",
    name: "Basic Marketplace Access",
    priceLabel: "₹0 (Free)",
    amountInr: 0,
    cadence: "Always free (fair-use limits)",
    audience: "Owners, Tenants, Buyers, Seekers & Providers",
    highlights: [
      "Post properties & requirements",
      "Search, filters & two-way deterministic matching",
      "Privacy-first in-app chat & direct connections",
      "Zero platform brokerage",
    ],
    isProposed: true,
  },
  {
    code: "FEATURED_LISTING",
    name: "Featured Listing",
    priceLabel: "₹49 – ₹199",
    amountInr: 99,
    cadence: "Per listing campaign",
    audience: "Property Owners & Brokers",
    highlights: [
      "Highlighted placement labeled clearly as Sponsored",
      "City & locality feed visibility boost",
      "Does NOT alter or bypass verification badges",
    ],
    isProposed: true,
  },
  {
    code: "WEEKLY_BOOST",
    name: "Weekly Visibility Boost",
    priceLabel: "₹99",
    amountInr: 99,
    cadence: "7 days",
    audience: "Active Rentals & Urgent Sales",
    highlights: [
      "7-day sponsored spotlight in local results",
      "View impression counter in dashboard",
      "Pairs with 7-day live availability confirmation",
    ],
    isProposed: true,
  },
  {
    code: "PRO_PROFILE",
    name: "Professional Premium Profile",
    priceLabel: "₹299 / month",
    amountInr: 299,
    cadence: "Monthly subscription",
    audience: "Designers, Architects & Contractors",
    highlights: [
      "Expanded studio portfolio showcase",
      "Highlighted Sponsored placement in Studios directory",
      "Quotation & enquiry analytics",
    ],
    isProposed: true,
  },
  {
    code: "BROKER_MONTHLY",
    name: "Broker Business Plan",
    priceLabel: "₹499 / month",
    amountInr: 499,
    cadence: "Monthly subscription",
    audience: "Disclosed Local Real Estate Brokers",
    highlights: [
      "Multi-listing management tools",
      "Clear Broker identity & fee disclosure",
      "Fair-use quota expansion",
    ],
    isProposed: true,
  },
  {
    code: "BUILDER_MONTHLY",
    name: "Builder & Developer Plan",
    priceLabel: "₹999 / month+",
    amountInr: 999,
    cadence: "Monthly subscription",
    audience: "Builders & Local Developments",
    highlights: [
      "Project & RERA details showcase",
      "Custom sponsored local campaign slots",
      "Dedicated inventory insights",
    ],
    isProposed: true,
  },
];

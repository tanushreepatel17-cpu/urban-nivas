import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const now = new Date();
  const in7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const [indore, jabalpur, bhopal] = await Promise.all([
    prisma.city.findUniqueOrThrow({ where: { slug: "indore" }, include: { localities: true } }),
    prisma.city.findUniqueOrThrow({ where: { slug: "jabalpur" }, include: { localities: true } }),
    prisma.city.findUniqueOrThrow({ where: { slug: "bhopal" }, include: { localities: true } }),
  ]);

  const categories = await prisma.category.findMany();
  const catBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));

  const locId = (city, name) =>
    city.localities.find((l) => l.name.toLowerCase() === name.toLowerCase())?.id ?? null;

  // 1. Demo Publisher & Demo Seeker accounts
  const publisher = await prisma.user.upsert({
    where: { phone: "+919000011111" },
    update: { name: "Aarav Homes (Demo Publisher)", mobileVerified: true },
    create: {
      id: "demo-user-publisher",
      name: "Aarav Homes (Demo Publisher)",
      phone: "+919000011111",
      mobileVerified: true,
    },
  });

  await prisma.userRole.upsert({
    where: { userId_role: { userId: publisher.id, role: "USER" } },
    update: {},
    create: { userId: publisher.id, role: "USER" },
  });

  const seeker = await prisma.user.upsert({
    where: { phone: "+919000022222" },
    update: { name: "Riya Verma (Demo Seeker)", mobileVerified: true },
    create: {
      id: "demo-user-seeker",
      name: "Riya Verma (Demo Seeker)",
      phone: "+919000022222",
      mobileVerified: true,
    },
  });

  await prisma.userRole.upsert({
    where: { userId_role: { userId: seeker.id, role: "USER" } },
    update: {},
    create: { userId: seeker.id, role: "USER" },
  });

  // Verification badges & pending admin verification item
  await prisma.verificationRequest.upsert({
    where: { id: "demo-verif-approved-id" },
    update: { status: "APPROVED" },
    create: {
      id: "demo-verif-approved-id",
      userId: publisher.id,
      type: "IDENTITY",
      status: "APPROVED",
      evidenceRef: "Demo Verified Identity",
      reviewedAt: now,
    },
  });

  await prisma.verificationRequest.upsert({
    where: { id: "demo-verif-pending-biz" },
    update: {},
    create: {
      id: "demo-verif-pending-biz",
      userId: publisher.id,
      type: "BUSINESS_CREDENTIALS",
      status: "PENDING",
      evidenceRef: "MP-UDYAM-DEMO-2026 (Demo Review Item)",
      notes: "Sample business verification awaiting review in Admin Dashboard.",
    },
  });

  // 2. Demo Active + Pending Listings
  const demoListings = [
    {
      id: "demo-list-indore-2bhk",
      ownerId: publisher.id,
      kind: "PROPERTY_OFFER",
      intent: "RENT",
      advertiserRole: "OWNER",
      categoryId: catBySlug["flat-apartment"].id,
      cityId: indore.id,
      localityId: locId(indore, "Vijay Nagar"),
      title: "2 BHK Semi-Furnished Flat near Scheme 54 (Demo)",
      description:
        "Bright corner 2 BHK flat with modular kitchen, balcony, covered two-wheeler parking, and 24x7 water supply. Zero brokerage.",
      status: "ACTIVE",
      mediaUrl: "/images/hero-residence.jpg",
      propertyDetail: {
        priceMinor: BigInt(14500),
        pricePeriod: "MONTHLY",
        depositAmount: BigInt(29000),
        brokerageTerms: "Zero brokerage (Owner)",
        areaValue: 1050,
        areaUnit: "sqft",
        bhk: 2,
        furnishing: "SEMI_FURNISHED",
        amenities: ["Balcony", "Covered Parking", "24x7 Water"],
      },
    },
    {
      id: "demo-list-indore-room",
      ownerId: publisher.id,
      kind: "PROPERTY_OFFER",
      intent: "RENT",
      advertiserRole: "OWNER",
      categoryId: catBySlug["room-pg"].id,
      cityId: indore.id,
      localityId: locId(indore, "Bhawarkua"),
      title: "Furnished Single Room near Bhawarkua (Demo)",
      description:
        "Quiet ventilated room with wardrobe, study desk, attached washroom, and RO water. Ideal for students and professionals.",
      status: "ACTIVE",
      mediaUrl: "/images/bespoke-woodwork.jpg",
      propertyDetail: {
        priceMinor: BigInt(6200),
        pricePeriod: "MONTHLY",
        depositAmount: BigInt(6200),
        brokerageTerms: "Zero brokerage (Owner)",
        areaValue: 185,
        areaUnit: "sqft",
        furnishing: "FURNISHED",
        amenities: ["Study Desk", "RO Water"],
      },
    },
    {
      id: "demo-list-jabalpur-iti",
      ownerId: publisher.id,
      kind: "PROPERTY_OFFER",
      intent: "RENT",
      advertiserRole: "OWNER",
      categoryId: catBySlug["room-pg"].id,
      cityId: jabalpur.id,
      localityId: locId(jabalpur, "ITI"),
      title: "Clean Single Room near ITI Gate, Jabalpur (Demo)",
      description:
        "Well-lit private room walking distance from ITI Jabalpur with 24x7 water supply, study table, and bike parking.",
      status: "ACTIVE",
      mediaUrl: "/images/bespoke-woodwork.jpg",
      propertyDetail: {
        priceMinor: BigInt(5500),
        pricePeriod: "MONTHLY",
        depositAmount: BigInt(5500),
        brokerageTerms: "Zero brokerage (Owner)",
        areaValue: 165,
        areaUnit: "sqft",
        furnishing: "SEMI_FURNISHED",
        amenities: ["Bike Parking", "24x7 Water"],
      },
    },
    {
      id: "demo-list-jabalpur-duplex",
      ownerId: publisher.id,
      kind: "PROPERTY_OFFER",
      intent: "SALE",
      advertiserRole: "BUILDER",
      categoryId: catBySlug["sale-home"].id,
      cityId: jabalpur.id,
      localityId: locId(jabalpur, "Vijay Nagar"),
      title: "3 BHK Courtyard Duplex in Vijay Nagar, Jabalpur (Demo)",
      description:
        "Newly built independent 3 BHK duplex with teak woodwork, terrace utility, and gated street access.",
      status: "ACTIVE",
      mediaUrl: "/images/duplex-elevation.jpg",
      propertyDetail: {
        priceMinor: BigInt(6800000),
        pricePeriod: "TOTAL",
        brokerageTerms: "Direct builder sale",
        areaValue: 1450,
        areaUnit: "sqft",
        bhk: 3,
        furnishing: "SEMI_FURNISHED",
        amenities: ["Car Parking", "Terrace"],
      },
    },
    {
      id: "demo-list-indore-req",
      ownerId: seeker.id,
      kind: "PROPERTY_REQUIREMENT",
      intent: "RENT",
      advertiserRole: "SEEKER",
      categoryId: catBySlug["flat-apartment"].id,
      cityId: indore.id,
      localityId: locId(indore, "Vijay Nagar"),
      title: "Need 2 BHK Flat in Vijay Nagar / Nipania (Demo)",
      description:
        "Small family looking for semi-furnished 2 BHK with lift and covered parking. Ready to shift within 30 days.",
      status: "ACTIVE",
      requirementDetail: {
        budgetMax: BigInt(16000),
        preferredBhk: 2,
        preferredAreaMin: 900,
        areaUnit: "sqft",
        timeline: "WITHIN_30_DAYS",
      },
    },
    {
      id: "demo-list-service-kitchen",
      ownerId: publisher.id,
      kind: "SERVICE_OFFER",
      intent: "SERVICE",
      advertiserRole: "INDEPENDENT_PROVIDER",
      categoryId: catBySlug["interior-design"].id,
      cityId: indore.id,
      localityId: locId(indore, "Palasia"),
      title: "Modular Kitchen & Wardrobe Studio (Demo)",
      description:
        "Custom BWP marine-ply modular kitchens and cane-teak wardrobes with transparent material-wise quotations.",
      status: "ACTIVE",
      mediaUrl: "/images/modular-kitchen.jpg",
      serviceDetail: {
        indicativePrice: BigInt(1250),
        pricingUnit: "PER_SQFT",
        serviceRadiusKm: 25,
        experienceYears: 9,
      },
    },
    {
      id: "demo-list-service-req",
      ownerId: seeker.id,
      kind: "SERVICE_REQUIREMENT",
      intent: "SERVICE",
      advertiserRole: "SEEKER",
      categoryId: catBySlug["interior-design"].id,
      cityId: indore.id,
      localityId: locId(indore, "Palasia"),
      title: "Need Modular Kitchen Work for 2 BHK (Demo)",
      description:
        "Looking for 2-3 itemized quotations with ply/hardware brand breakdown and 45-day completion timeline.",
      status: "ACTIVE",
      requirementDetail: {
        budgetMax: BigInt(185000),
        timeline: "WITHIN_30_DAYS",
      },
    },
    {
      id: "demo-mod-jabalpur-iti",
      ownerId: publisher.id,
      kind: "PROPERTY_OFFER",
      intent: "RENT",
      advertiserRole: "OWNER",
      categoryId: catBySlug["flat-apartment"].id,
      cityId: jabalpur.id,
      localityId: locId(jabalpur, "ITI"),
      title: "1 BHK Independent Portion near ITI Chowk (Pending Demo)",
      description:
        "Ground-floor 1 BHK portion near ITI Chowk, Jabalpur awaiting moderator approval.",
      status: "PENDING_MODERATION",
      mediaUrl: "/images/hero-residence.jpg",
      propertyDetail: {
        priceMinor: BigInt(7500),
        pricePeriod: "MONTHLY",
        depositAmount: BigInt(7500),
        areaValue: 550,
        areaUnit: "sqft",
        bhk: 1,
        furnishing: "UNFURNISHED",
        amenities: ["Ground Floor", "24x7 Water"],
      },
    },
    {
      id: "demo-mod-bhopal-flat",
      ownerId: publisher.id,
      kind: "PROPERTY_OFFER",
      intent: "RENT",
      advertiserRole: "BROKER",
      categoryId: catBySlug["flat-apartment"].id,
      cityId: bhopal.id,
      localityId: locId(bhopal, "MP Nagar"),
      title: "2 BHK Family Apartment in MP Nagar (Pending Demo)",
      description:
        "Well-maintained 2 BHK near DB Mall, MP Nagar. Brokerage terms: half month rent on confirmation.",
      status: "PENDING_MODERATION",
      mediaUrl: "/images/duplex-elevation.jpg",
      propertyDetail: {
        priceMinor: BigInt(16500),
        pricePeriod: "MONTHLY",
        depositAmount: BigInt(33000),
        brokerageTerms: "Half month brokerage disclosed",
        areaValue: 1120,
        areaUnit: "sqft",
        bhk: 2,
        furnishing: "FURNISHED",
        amenities: ["Lift", "Security"],
      },
    },
  ];

  for (const item of demoListings) {
    await prisma.listing.upsert({
      where: { id: item.id },
      update: {
        title: item.title,
        description: item.description,
        status: item.status,
        lastConfirmedAt: now,
        expiresAt: in7Days,
      },
      create: {
        id: item.id,
        ownerId: item.ownerId,
        kind: item.kind,
        intent: item.intent,
        advertiserRole: item.advertiserRole,
        categoryId: item.categoryId,
        cityId: item.cityId,
        localityId: item.localityId,
        title: item.title,
        description: item.description,
        status: item.status,
        lastConfirmedAt: now,
        expiresAt: in7Days,
        ...(item.mediaUrl
          ? {
              media: {
                create: [{ url: item.mediaUrl, mediaType: "IMAGE", sortOrder: 0 }],
              },
            }
          : {}),
        ...(item.propertyDetail ? { propertyDetail: { create: item.propertyDetail } } : {}),
        ...(item.serviceDetail ? { serviceDetail: { create: item.serviceDetail } } : {}),
        ...(item.requirementDetail
          ? { requirementDetail: { create: item.requirementDetail } }
          : {}),
      },
    });
  }

  // 3. Demo Studio Profile for /professionals
  const profile = await prisma.professionalProfile.upsert({
    where: { slug: "aarav-interiors-atelier-indore-demo" },
    update: {
      businessName: "Aarav Interiors & Atelier (Demo)",
      headline: "Warm residential architecture, modular kitchens & custom teak woodwork",
      primaryCityId: indore.id,
      isVerifiedBiz: true,
    },
    create: {
      id: "demo-pro-profile-1",
      userId: publisher.id,
      businessName: "Aarav Interiors & Atelier (Demo)",
      slug: "aarav-interiors-atelier-indore-demo",
      headline: "Warm residential architecture, modular kitchens & custom teak woodwork",
      bio: "Independent residential design and execution practice serving Indore and nearby MP cities with itemized BOQs.",
      specialties: ["Interior Design", "Modular Kitchens", "Home Renovation"],
      indicativeRate: "From ₹1,250 / sq.ft",
      credentials: "Registered Independent Interior Practice",
      experienceYears: 9,
      serviceRadiusKm: 25,
      primaryCityId: indore.id,
      isVerifiedBiz: true,
    },
  });

  await prisma.providerPortfolioItem.upsert({
    where: { id: "demo-portfolio-item-1" },
    update: {},
    create: {
      id: "demo-portfolio-item-1",
      profileId: profile.id,
      title: "Warm Teak & Cane 3 BHK Residence",
      category: "Full Home Interior",
      location: "Vijay Nagar, Indore",
      year: "2026",
      scopeNote: "1,450 sq.ft living, modular kitchen & fluted wardrobe work in 55 days.",
      imageUrl: "/images/hero-residence.jpg",
    },
  });

  // 4. Demo Abuse Report for Admin Dashboard -> Abuse Reports tab
  await prisma.report.upsert({
    where: { id: "demo-report-1" },
    update: {},
    create: {
      id: "demo-report-1",
      listingId: "demo-list-indore-2bhk",
      reporterId: seeker.id,
      reasonCode: "MISLEADING_PRICING",
      details: "Sample flagged report to test Resolve / Dismiss workflow in Admin Dashboard.",
      status: "OPEN",
    },
  });

  // 5. If a real user exists (e.g. logged-in admin), attach a sample incoming contact & visit on their latest listing (or publisher listing) so Publisher Dashboard has items too
  const realAdmin = await prisma.user.findFirst({
    where: { id: { notIn: [publisher.id, seeker.id] } },
    orderBy: { createdAt: "desc" },
  });

  const targetListingForInbox = realAdmin
    ? await prisma.listing.findFirst({
        where: { ownerId: realAdmin.id },
        orderBy: { createdAt: "desc" },
      })
    : null;

  const inboxListingId = targetListingForInbox?.id ?? "demo-list-indore-2bhk";

  await prisma.contactRequest.upsert({
    where: {
      listingId_requesterId: {
        listingId: inboxListingId,
        requesterId: seeker.id,
      },
    },
    update: {},
    create: {
      id: "demo-contact-req-1",
      listingId: inboxListingId,
      requesterId: seeker.id,
      status: "PENDING",
      message: "Hi, is this available for inspection this weekend? (Demo inquiry)",
    },
  });

  const slotStart = new Date(now.getTime() + 48 * 60 * 60 * 1000);
  const slotEnd = new Date(slotStart.getTime() + 45 * 60 * 1000);

  await prisma.visitRequest.upsert({
    where: { id: "demo-visit-req-1" },
    update: {},
    create: {
      id: "demo-visit-req-1",
      listingId: inboxListingId,
      seekerId: seeker.id,
      slotStart,
      slotEnd,
      status: "REQUESTED",
    },
  });

  console.log("Seeded Urban Nivas demo content across listings, studio profiles, moderation, reports, verifications, and inbox.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

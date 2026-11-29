import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const CITIES = [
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

const CATEGORIES = [
  { slug: "flat-apartment", name: "Flat / Apartment", nameHi: "फ्लैट / अपार्टमेंट", group: "RENTAL" },
  { slug: "room-pg", name: "Room / PG / Hostel", nameHi: "कमरा / पीजी / हॉस्टल", group: "RENTAL" },
  { slug: "independent-house", name: "Independent House / Villa", nameHi: "स्वतंत्र मकान / विला", group: "RENTAL" },
  { slug: "commercial-rental", name: "Shop / Office / Warehouse", nameHi: "दुकान / ऑफिस / गोदाम", group: "RENTAL" },
  { slug: "residential-plot", name: "Residential Plot / Land", nameHi: "रेजिडेंशियल प्लॉट / जमीन", group: "SALE" },
  { slug: "sale-home", name: "House / Flat for Sale", nameHi: "बिक्री के लिए घर / फ्लैट", group: "SALE" },
  { slug: "construction-builder", name: "Construction & Builders", nameHi: "कंस्ट्रक्शन और बिल्डर", group: "SERVICE" },
  { slug: "renovation", name: "Home Renovation", nameHi: "होम रेनोवेशन", group: "SERVICE" },
  { slug: "interior-design", name: "Interior & Modular Kitchen", nameHi: "इंटीरियर और मॉड्यूलर किचन", group: "SERVICE" },
  { slug: "plumbing-electrical", name: "Plumbing, Electrical & Painting", nameHi: "प्लंबिंग, इलेक्ट्रिकल और पेंटिंग", group: "SERVICE" },
];

async function main() {
  for (const city of CITIES) {
    const savedCity = await prisma.city.upsert({
      where: { slug: city.slug },
      update: { name: city.name, nameHi: city.nameHi, state: city.state, isActive: true },
      create: { slug: city.slug, name: city.name, nameHi: city.nameHi, state: city.state, isActive: true },
    });

    for (const locName of city.localities) {
      const locSlug = locName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      await prisma.locality.upsert({
        where: { cityId_slug: { cityId: savedCity.id, slug: locSlug } },
        update: { name: locName },
        create: { cityId: savedCity.id, name: locName, slug: locSlug },
      });
    }
  }

  for (const cat of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, nameHi: cat.nameHi, group: cat.group, isActive: true },
      create: { slug: cat.slug, name: cat.name, nameHi: cat.nameHi, group: cat.group, isActive: true },
    });
  }

  console.log("Seeded Urban Nivas cities, localities, and categories (no fake listings inserted).");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

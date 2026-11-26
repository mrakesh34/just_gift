import type { CollectionDefinition } from "./types";

export const COLLECTIONS: CollectionDefinition[] = [
  {
    slug: "executive-gifting",
    title: "Executive Gifting",
    eyebrow: "Curated Presentation Sets",
    description:
      "Multi-piece presentation boxes crafted for leadership transitions, board appointments, and thoughtful personal milestones.",
    editorialIntro:
      "Every curated kit arrives inside a rigid matte-olive presentation box with custom foam-free moulded paper inserts and an optional hand-lettered linen card.",
    image: "/images/collections/executive-gifting.png",
    imageAlt:
      "Rigid forest-olive executive gift box presenting a leather journal, brass pen, and walnut valet tray",
    filter: {
      productType: "gift_kit",
    },
  },
  {
    slug: "gifts-for-him",
    title: "Gifts for Him",
    eyebrow: "Considered Masculine Objects",
    description:
      "Architectural watches, full-grain bifold wallets, travel watch rolls, and brass instruments designed to age with quiet character.",
    editorialIntro:
      "Objects selected for daily utility across boardrooms, flights, and private studies—free of loud logos and fleeting gimmicks.",
    image: "/images/collections/gifts-for-him.png",
    imageAlt:
      "Curated flatlay of a chronograph wristwatch, espresso leather bifold wallet, and brass pen on linen",
    filter: {
      recipient: "him",
    },
  },
  {
    slug: "gifts-for-her",
    title: "Gifts for Her",
    eyebrow: "Refined Everyday Editions",
    description:
      "Slim dress timepieces, archival stationery, structured totes, and warm desk accents tailored for women who lead with clarity.",
    editorialIntro:
      "Balanced proportions, supple pebbled hides, and muted neutral palettes designed to elevate daily work and travel rituals.",
    image: "/images/collections/gifts-for-her.png",
    imageAlt:
      "Minimalist dress watch with ivory dial beside a cognac leather cardholder and linen archival journal",
    filter: {
      recipient: "her",
    },
  },
  {
    slug: "corporate-gifting",
    title: "Corporate Gifting",
    eyebrow: "Onboarding & Client Suites",
    description:
      "Cohesive employee welcome kits, leadership milestone hampers, and client appreciation sets scalable for Indian teams.",
    editorialIntro:
      "Whether welcoming a founding hire in Bengaluru or sending festive gratitude across 200 partner offices, our corporate edits prioritise durable daily utility over disposable swag.",
    image: "/images/collections/corporate-gifting.png",
    imageAlt:
      "Neatly aligned corporate welcome gift boxes with woven ribbon and understated desk essentials",
    filter: {
      recipient: "corporate",
    },
  },
  {
    slug: "premium-accessories",
    title: "Premium Accessories",
    eyebrow: "Watches, Leather & Deskware",
    description:
      "Individual collector-worthy objects—timepieces, full-grain wallets, walnut desk trays, and solid brass stationery.",
    editorialIntro:
      "Purchase any piece individually for personal use or pair items together with our signature gift box sleeve at checkout.",
    image: "/images/collections/premium-accessories.png",
    imageAlt:
      "Studio arrangement of brass desk accessories, leather padfolio, and fine timepiece on warm travertine",
    filter: {
      categories: [
        "Watches",
        "Leather Wallets",
        "Premium Office Accessories",
        "Desk Essentials",
        "Stationery",
        "Personal Accessories",
      ],
    },
  },
  {
    slug: "travel-essentials",
    title: "Travel Essentials",
    eyebrow: "In-Transit Companions",
    description:
      "Weekender duffels, structured laptop backpacks, passport folios, and watch rolls built for domestic and international departures.",
    editorialIntro:
      "Cabin-proportioned silhouettes with discreet padded compartments, solid brass zips, and weather-resistant full-grain trims.",
    image: "/images/collections/travel-essentials.png",
    imageAlt:
      "Cognac leather weekender bag, passport wallet, and travel watch roll staged on warm sand surface",
    filter: {
      categories: ["Bags and Backpacks", "Travel Accessories"],
    },
  },
];

export function getCollectionBySlug(slug: string): CollectionDefinition | undefined {
  return COLLECTIONS.find((c) => c.slug === slug);
}

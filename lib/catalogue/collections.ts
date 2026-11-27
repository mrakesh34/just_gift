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
    image: "/images/products/vcube-executive-desk-set-of-6-1.jpg",
    imageAlt:
      "V-CUBE DESIGNS 6-piece executive tan vegan leather desk gift set arranged on a walnut desk",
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
    image: "/images/products/tommy-hilfiger-skeletal-dial-leather-b0f1mvj9sp-1.jpg",
    imageAlt:
      "Tommy Hilfiger rose gold skeletal dial watch with textured brown leather strap",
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
    image: "/images/products/lavie-luxe-wella-laptop-tote-women-1.jpg",
    imageAlt:
      "Lavie Luxe structured monogrammed work tote handbag for women",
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
    image: "/images/categories/corporate-gifts.jpg",
    imageAlt:
      "Neatly aligned corporate welcome gift boxes with woven linen bands",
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
    image: "/images/products/dailyobjects-bar-desk-organizer-1.jpg",
    imageAlt:
      "DailyObjects Bar Modular Aluminium Desk Organizer Set in Slate",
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
    image: "/images/products/spigen-rfid-passport-travel-wallet-1.jpg",
    imageAlt:
      "Spigen military green vegan leather RFID passport holder and travel wallet",
    filter: {
      categories: ["Bags and Backpacks", "Travel Accessories"],
    },
  },
];

export function getCollectionBySlug(slug: string): CollectionDefinition | undefined {
  return COLLECTIONS.find((c) => c.slug === slug);
}

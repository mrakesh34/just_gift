import type { Product } from "./types";

/**
 * ILLUSTRATIVE SAMPLE CATALOGUE
 * -----------------------------
 * This centralized catalogue contains illustrative sample products across all 10 categories
 * for development, storefront architecture, and sandbox testing.
 * Before launching live commercial sales, replace all sample descriptions, prices (in paise),
 * materials, dimensions, and SKUs with verified sourced inventory data.
 */
export const SAMPLE_CATALOGUE: Product[] = [
  // =========================================================================
  // 1. EXECUTIVE GIFT SETS (4 Gift Kits)
  // =========================================================================
  {
    id: "prod_kit_founders_desk",
    slug: "the-founders-desk-ensemble",
    name: "The Founder's Desk Ensemble",
    shortDescription:
      "Four-piece executive gift box pairing a walnut valet tray, brass rollerball, leather A5 folio, and matte insulated tumbler.",
    fullDescription:
      "Curated for milestone promotions, board appointments, and thoughtful personal celebrations. Every element inside The Founder's Desk Ensemble is chosen for quiet permanence on a working desk—uniting warm walnut grain, weighted brushed brass, and supple leather in a single rigid presentation box.",
    productType: "gift_kit",
    category: "Executive Gift Sets",
    subcategory: "Curated Desk Gift Box",
    recipient: ["him", "her", "unisex", "corporate"],
    occasions: [
      "Executive Welcome",
      "Milestone Celebration",
      "Client Appreciation",
      "Diwali & Festive",
    ],
    tags: ["executive kit", "desk set", "walnut", "brass pen", "gift box", "founder"],
    sku: "TGE-KIT-01-OLV",
    pricePaise: 649000,
    images: [
      {
        src: "/images/products/the-founders-desk-ensemble.png",
        alt: "The Founder's Desk Ensemble presented inside a matte olive rigid gift box",
      },
      {
        src: "/images/products/brushed-brass-walnut-valet-tray.png",
        alt: "Included walnut and brushed brass desk valet tray detail",
      },
      {
        src: "/images/products/machined-brass-rollerball-pen.png",
        alt: "Included machined brass rollerball pen detail",
      },
    ],
    highlights: [
      "Rigid matte-olive magnetic presentation box with custom paper-pulp cradle",
      "Includes solid walnut & brass valet tray, weighted brass pen, A5 leather notebook cover, and 350ml matte tumbler",
      "Complimentary linen gift card with custom message printed at dispatch",
      "Zero loud exterior branding—discreet blind-debossed monogram corner",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative sample kit configuration" },
      { label: "Box Dimensions", value: "34 cm × 26 cm × 9.5 cm (approx.)" },
      { label: "Presentation Weight", value: "1.65 kg packaged" },
      { label: "Packaging", value: "Rigid recyclable board with olive linen wrap" },
    ],
    variants: [
      {
        sku: "TGE-KIT-01-OLV",
        label: "Forest Olive Box / Espresso Leather",
        colorName: "Forest Olive",
        colorHex: "#243B31",
        seedStock: 14,
      },
      {
        sku: "TGE-KIT-01-CHR",
        label: "Charcoal Box / Chestnut Leather",
        colorName: "Charcoal",
        colorHex: "#2B2927",
        seedStock: 9,
      },
    ],
    kitDetails: {
      packaging:
        "Presented in a rigid linen-wrapped keepsake box sealed with a woven cotton band and optional hand-written gift card.",
      includedItems: [
        {
          name: "Walnut & Brass Desk Valet Tray",
          detail: "21 cm × 12 cm catchall for keys, timepiece, and daily carry",
          quantity: 1,
          image: "/images/products/brushed-brass-walnut-valet-tray.png",
        },
        {
          name: "Machined Brass Rollerball Pen",
          detail: "Balanced 42g body with smooth black ceramic refill",
          quantity: 1,
          image: "/images/products/machined-brass-rollerball-pen.png",
        },
        {
          name: "Full-Grain A5 Journal Cover & Notebook",
          detail: "Refillable 120gsm ivory dot-grid archival paper",
          quantity: 1,
          image: "/images/products/archival-ivory-leather-journal-set.png",
        },
        {
          name: "Double-Wall Matte Desk Tumbler (350ml)",
          detail: "Powder-coated stainless steel vessel for studio coffee or tea",
          quantity: 1,
        },
      ],
      personalisationNote:
        "Add a complimentary recipient gift message during checkout. Bulk corporate sleeve customisation available on request.",
      giftMessageSupported: true,
    },
    published: true,
    featured: true,
    createdAt: "2026-10-01T09:00:00Z",
    isSampleCatalogueItem: true,
  },
  {
    id: "prod_kit_boardroom_welcome",
    slug: "the-boardroom-welcome-kit",
    name: "The Boardroom Welcome Kit",
    shortDescription:
      "Refined four-piece onboarding kit with a 15-inch structured laptop sleeve, vacuum carafe, hardcover journal, and cord wrap.",
    fullDescription:
      "Designed to make a senior hire's first morning genuinely memorable. The Boardroom Welcome Kit replaces disposable conference merchandise with cohesive, understated tools meant for hybrid work and daily transit.",
    productType: "gift_kit",
    category: "Executive Gift Sets",
    subcategory: "Executive Onboarding Set",
    recipient: ["unisex", "corporate", "him", "her"],
    occasions: ["Executive Welcome", "Work Anniversary", "Client Appreciation"],
    tags: ["welcome kit", "onboarding", "laptop sleeve", "journal", "gift box"],
    sku: "TGE-KIT-02-OLV",
    pricePaise: 489000,
    images: [
      {
        src: "/images/products/the-boardroom-welcome-kit.png",
        alt: "The Boardroom Welcome Kit arranged with laptop sleeve, bottle, and journal",
      },
    ],
    highlights: [
      "Padded 15-inch structured sleeve with microsuede interior lining",
      "500ml matte-finish insulated steel flask for cold or hot beverages",
      "Hardcover 192-page thread-bound notebook with brass bookmark clip",
      "Two snap-closure leather cable organisers",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative sample kit configuration" },
      { label: "Sleeve Fit", value: "Up to 15-inch / 16-inch slim laptops" },
      { label: "Box Dimensions", value: "39 cm × 29 cm × 9 cm" },
    ],
    variants: [
      {
        sku: "TGE-KIT-02-OLV",
        label: "Moss Olive Edition",
        colorName: "Moss Olive",
        colorHex: "#3E5649",
        seedStock: 18,
      },
      {
        sku: "TGE-KIT-02-SLV",
        label: "Warm Slate Edition",
        colorName: "Warm Slate",
        colorHex: "#4D4B47",
        seedStock: 12,
      },
    ],
    kitDetails: {
      packaging:
        "Delivered inside a heavy matte archival board box with protective corrugated outer shipper so the gift box arrives pristine.",
      includedItems: [
        {
          name: "Structured 15\" Laptop Sleeve",
          detail: "Water-resistant canvas and leather trim with hidden magnetic flap",
          quantity: 1,
        },
        {
          name: "Matte Insulated Carafe (500ml)",
          detail: "304-grade stainless steel interior with leak-proof brushed cap",
          quantity: 1,
        },
        {
          name: "Archival Hardcover Journal",
          detail: "Lay-flat binding with numbered ivory pages",
          quantity: 1,
        },
        {
          name: "Leather Cable Organiser Pair",
          detail: "Brass snap fasteners for charger and audio cables",
          quantity: 2,
        },
      ],
      personalisationNote:
        "Includes complimentary gift note card. Corporate co-branding via paper belly-band available for 15+ units via Contact Us.",
      giftMessageSupported: true,
    },
    published: true,
    featured: true,
    createdAt: "2026-10-04T09:00:00Z",
    isSampleCatalogueItem: true,
  },
  {
    id: "prod_kit_meridian_travel",
    slug: "the-meridian-travel-gift-box",
    name: "The Meridian Travel Gift Box",
    shortDescription:
      "Long-haul executive travel hamper with RFID bifold wallet, passport folio, luggage tag, and cedar watch pod.",
    fullDescription:
      "Built for frequent flyers between Mumbai, Delhi, Bengaluru, and international hubs. Every piece inside The Meridian Travel Gift Box keeps travel documents, cards, and a spare timepiece protected in cohesive full-grain leather.",
    productType: "gift_kit",
    category: "Executive Gift Sets",
    subcategory: "Luxury Travel Gift Set",
    recipient: ["him", "her", "unisex"],
    occasions: ["Milestone Celebration", "Birthday", "Work Anniversary", "Client Appreciation"],
    tags: ["travel gift", "passport folio", "wallet", "watch pod", "gift kit"],
    sku: "TGE-KIT-03-TAN",
    pricePaise: 799000,
    images: [
      {
        src: "/images/products/the-meridian-travel-gift-box.png",
        alt: "The Meridian Travel Gift Box displaying cognac leather travel accessories",
      },
      {
        src: "/images/products/monogram-passport-luggage-tag-duo.png",
        alt: "Passport folio and luggage tag close-up",
      },
    ],
    highlights: [
      "Full-grain vegetable-tanned leather travel suite in cognac or obsidian",
      "Includes passport wallet, privacy luggage tag, RFID bifold, and single watch pod",
      "Presented in velvet-lined rigid keepsake box",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative sample kit configuration" },
      { label: "Box Dimensions", value: "32 cm × 24 cm × 9 cm" },
      { label: "Materials", value: "Full-grain leather, brass hardware (sample spec)" },
    ],
    variants: [
      {
        sku: "TGE-KIT-03-TAN",
        label: "Cognac Tan",
        colorName: "Cognac Tan",
        colorHex: "#8C583A",
        seedStock: 10,
      },
      {
        sku: "TGE-KIT-03-BLK",
        label: "Obsidian Black",
        colorName: "Obsidian Black",
        colorHex: "#1E1D1B",
        seedStock: 8,
      },
    ],
    kitDetails: {
      packaging:
        "Rigid keepsake box with stitched tray compartments and ribbon pull.",
      includedItems: [
        {
          name: "Boarding & Passport Folio",
          detail: "Holds 2 passports, boarding passes, SIM pin, and travel pen",
          quantity: 1,
        },
        {
          name: "Atelier Slim RFID Bifold",
          detail: "6 card slots + full-length INR currency pocket",
          quantity: 1,
        },
        {
          name: "Privacy Luggage Tag",
          detail: "Buckle strap with concealed contact card window",
          quantity: 1,
        },
        {
          name: "Single Watch Travel Pod",
          detail: "Crush-resistant suede-lined case for up to 44mm watches",
          quantity: 1,
        },
      ],
      personalisationNote: "Supports bespoke gift card message at checkout.",
      giftMessageSupported: true,
    },
    published: true,
    featured: true,
    createdAt: "2026-10-08T09:00:00Z",
    isSampleCatalogueItem: true,
  },
  {
    id: "prod_kit_minimalist_monograph",
    slug: "the-minimalist-monograph-set",
    name: "The Minimalist Monograph Set",
    shortDescription:
      "Linen-bound notebook, anodized pen, and honed slate coaster pair curated for thoughtful everyday gifting.",
    fullDescription:
      "A refined gesture for birthdays, festive exchanges, and client thank-you notes. Clean tactile paper meets solid anodized aluminum and natural dark stone.",
    productType: "gift_kit",
    category: "Executive Gift Sets",
    subcategory: "Stationery Gift Box",
    recipient: ["her", "him", "unisex", "corporate"],
    occasions: ["Birthday", "Diwali & Festive", "Client Appreciation", "Work Anniversary"],
    tags: ["stationery set", "monograph", "coasters", "festive gift", "minimalist"],
    sku: "TGE-KIT-04-IVR",
    pricePaise: 349000,
    compareAtPricePaise: 399000,
    images: [
      {
        src: "/images/products/the-minimalist-monograph-set.png",
        alt: "The Minimalist Monograph Set in warm ivory linen packaging",
      },
    ],
    highlights: [
      "Linen-cloth hardcover notebook with 120gsm fountain-pen friendly ivory paper",
      "Precision click pen in anodized satin olive finish",
      "Pair of cork-backed natural dark slate desk coasters",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative sample kit configuration" },
      { label: "Box Dimensions", value: "27 cm × 21 cm × 4.5 cm" },
    ],
    variants: [
      {
        sku: "TGE-KIT-04-IVR",
        label: "Warm Linen & Olive",
        colorName: "Warm Linen",
        colorHex: "#D8D0C2",
        seedStock: 22,
      },
    ],
    kitDetails: {
      packaging: "Slim linen presentation sleeve box with embossed wax-seal card.",
      includedItems: [
        {
          name: "Linen Cloth Hardcover Notebook (A5)",
          detail: "Ruled & dot-grid archival sections",
          quantity: 1,
        },
        {
          name: "Anodized Click Pen",
          detail: "Matte satin olive barrel with steel clip",
          quantity: 1,
        },
        {
          name: "Honed Slate Coasters",
          detail: "Set of 2 square 10cm coasters with natural cork base",
          quantity: 2,
        },
      ],
      personalisationNote: "Complimentary gift message card included.",
      giftMessageSupported: true,
    },
    published: true,
    featured: false,
    createdAt: "2026-10-12T09:00:00Z",
    isSampleCatalogueItem: true,
  },

  // =========================================================================
  // 2. WATCHES (3 Individual Watches)
  // =========================================================================
  {
    id: "prod_watch_chronograph_40",
    slug: "chronograph-heritage-40mm",
    name: "Chronograph Heritage 40mm",
    shortDescription:
      "Classic 40mm twin-register chronograph with brushed steel case, domed crystal, and Italian-style leather strap.",
    fullDescription:
      "Proportions drawn from mid-century timing instruments. The 40mm case sits flat beneath a tailored cuff, anchored by applied baton indices and a quick-release leather strap.",
    productType: "single_product",
    category: "Watches",
    subcategory: "Chronograph Wristwatch",
    recipient: ["him", "unisex"],
    occasions: ["Milestone Celebration", "Birthday", "Work Anniversary"],
    tags: ["watch", "chronograph", "40mm", "leather strap", "timepiece"],
    sku: "TGE-WCH-01-OLV",
    pricePaise: 1299000,
    images: [
      {
        src: "/images/products/chronograph-heritage-40mm.png",
        alt: "Chronograph Heritage 40mm watch with olive dial and espresso leather strap",
      },
    ],
    highlights: [
      "40mm 316L brushed stainless steel case (9.8mm slim profile)",
      "Twin sub-dial chronograph layout with subtle date window",
      "Tool-free quick-release 20mm stitched leather strap",
      "Ships in cedar-accented presentation watch box",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative specs—confirm movement & warranty prior to launch" },
      { label: "Case Diameter", value: "40 mm" },
      { label: "Lug Width", value: "20 mm" },
      { label: "Movement (Sample)", value: "Japanese quartz chronograph (illustrative)" },
      { label: "Strap", value: "Vegetable-tanned leather with brushed steel buckle" },
    ],
    variants: [
      {
        sku: "TGE-WCH-01-OLV",
        label: "Moss Olive Dial / Espresso Strap",
        colorName: "Moss Olive",
        colorHex: "#31463A",
        seedStock: 7,
      },
      {
        sku: "TGE-WCH-01-IVR",
        label: "Warm Ivory Dial / Saddle Strap",
        colorName: "Warm Ivory",
        colorHex: "#E8DFCE",
        seedStock: 5,
      },
    ],
    published: true,
    featured: true,
    createdAt: "2026-10-14T09:00:00Z",
    isSampleCatalogueItem: true,
  },
  {
    id: "prod_watch_sovereign_38",
    slug: "sovereign-dress-automatic-38mm",
    name: "Sovereign Dress Edition 38mm",
    shortDescription:
      "Understated 38mm three-hand dress timepiece with recessed seconds sub-dial and champagne or slate dial.",
    fullDescription:
      "Created for understated formal wear and milestone gifting. The 38mm diameter wears effortlessly across wrist sizes, pairing warm champagne or cool slate sunray dials with a slim curved bezel.",
    productType: "single_product",
    category: "Watches",
    subcategory: "Dress Watch",
    recipient: ["her", "him", "unisex"],
    occasions: ["Milestone Celebration", "Work Anniversary", "Birthday"],
    tags: ["dress watch", "38mm", "minimalist watch", "gift for her", "gift for him"],
    sku: "TGE-WCH-02-BLK",
    pricePaise: 1850000,
    images: [
      {
        src: "/images/products/sovereign-dress-automatic-38mm.png",
        alt: "Sovereign Dress Edition 38mm watch on dark textured strap",
      },
    ],
    highlights: [
      "Balanced 38mm unisex dress diameter",
      "Small-seconds sub-dial at 6 o'clock with diamond-cut hands",
      "Supple calfskin-style strap with deployant clasp",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative specs—confirm movement & warranty prior to launch" },
      { label: "Case Diameter", value: "38 mm" },
      { label: "Case Thickness", value: "9.2 mm" },
      { label: "Movement (Sample)", value: "Mechanical automatic (illustrative sample)" },
    ],
    variants: [
      {
        sku: "TGE-WCH-02-BLK",
        label: "Champagne Dial / Black Strap",
        colorName: "Champagne",
        colorHex: "#D2B88C",
        seedStock: 4,
      },
      {
        sku: "TGE-WCH-02-TAN",
        label: "Slate Dial / Cognac Strap",
        colorName: "Slate",
        colorHex: "#4E5154",
        seedStock: 6,
      },
    ],
    published: true,
    featured: true,
    createdAt: "2026-10-16T09:00:00Z",
    isSampleCatalogueItem: true,
  },
  {
    id: "prod_watch_field_gmt_39",
    slug: "field-atelier-gmt-39mm",
    name: "Field Atelier GMT 39mm",
    shortDescription:
      "Dual-time traveller watch featuring a matte-textured dial, brass-tipped GMT hand, and rugged saddle leather strap.",
    fullDescription:
      "Engineered around the needs of cross-time-zone professionals. Track home time in IST alongside a destination city using the clean 24-hour inner chapter ring.",
    productType: "single_product",
    category: "Watches",
    subcategory: "Travel GMT Watch",
    recipient: ["him", "unisex"],
    occasions: ["Birthday", "Everyday Carry", "Milestone Celebration"],
    tags: ["gmt watch", "travel watch", "39mm", "timepiece"],
    sku: "TGE-WCH-03-FOR",
    pricePaise: 1420000,
    compareAtPricePaise: 1580000,
    images: [
      {
        src: "/images/products/field-atelier-gmt-39mm.png",
        alt: "Field Atelier GMT 39mm wristwatch with deep forest dial",
      },
    ],
    highlights: [
      "Independent 24-hour GMT pointer hand for international travel",
      "Screw-down crown and recessed chapter scale",
      "Quick-release oiled leather field strap",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative specs—confirm movement & warranty prior to launch" },
      { label: "Case Diameter", value: "39 mm" },
      { label: "Strap Width", value: "20 mm" },
      { label: "Movement (Sample)", value: "Dual-time quartz GMT (illustrative)" },
    ],
    variants: [
      {
        sku: "TGE-WCH-03-FOR",
        label: "Deep Forest Dial",
        colorName: "Deep Forest",
        colorHex: "#203329",
        seedStock: 8,
      },
      {
        sku: "TGE-WCH-03-CHR",
        label: "Matte Charcoal Dial",
        colorName: "Charcoal",
        colorHex: "#2A2A28",
        seedStock: 6,
      },
    ],
    published: true,
    featured: false,
    createdAt: "2026-10-18T09:00:00Z",
    isSampleCatalogueItem: true,
  },

  // =========================================================================
  // 3. BAGS AND BACKPACKS (3 Products)
  // =========================================================================
  {
    id: "prod_bag_brigadier_briefcase",
    slug: "brigadier-16-leather-briefcase",
    name: "Brigadier 16\" Leather Briefcase",
    shortDescription:
      "Structured full-grain commuter briefcase with dedicated 16-inch padded laptop compartment and trolley pass-through.",
    fullDescription:
      "Designed to move cleanly from morning taxi commutes to client boardrooms. Structured gussets allow the Brigadier to stand upright beside a desk while housing a laptop, folio, charger pouch, and daily essentials without bulging.",
    productType: "single_product",
    category: "Bags and Backpacks",
    subcategory: "Executive Briefcase",
    recipient: ["him", "her", "unisex"],
    occasions: ["Executive Welcome", "Milestone Celebration", "Everyday Carry"],
    tags: ["briefcase", "laptop bag", "leather bag", "16 inch", "office bag"],
    sku: "TGE-BAG-01-TAN",
    pricePaise: 980000,
    images: [
      {
        src: "/images/products/brigadier-16-leather-briefcase.png",
        alt: "Brigadier 16-inch cognac leather briefcase on warm neutral plinth",
      },
    ],
    highlights: [
      "Padded suspended sleeve fits up to 16-inch MacBook Pro or Windows workstations",
      "Solid antique-brass hardware with detachable padded shoulder strap",
      "Rear luggage strap slips over cabin suitcase handles",
      "Three interior slip pockets plus zippered valuables pocket",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative specifications—verify exact dimensions before live sale" },
      { label: "Dimensions", value: "40 cm × 29 cm × 10.5 cm" },
      { label: "Capacity", value: "12 Litres (approx.)" },
      { label: "Material", value: "Full-grain cowhide leather, cotton twill lining" },
    ],
    variants: [
      {
        sku: "TGE-BAG-01-TAN",
        label: "Cognac Tan",
        colorName: "Cognac Tan",
        colorHex: "#8F5738",
        seedStock: 8,
      },
      {
        sku: "TGE-BAG-01-BLK",
        label: "Obsidian Black",
        colorName: "Obsidian Black",
        colorHex: "#1D1D1B",
        seedStock: 10,
      },
      {
        sku: "TGE-BAG-01-ESP",
        label: "Dark Espresso",
        colorName: "Dark Espresso",
        colorHex: "#3C2A21",
        seedStock: 5,
      },
    ],
    published: true,
    featured: true,
    createdAt: "2026-10-19T09:00:00Z",
    isSampleCatalogueItem: true,
  },
  {
    id: "prod_bag_commuter_backpack",
    slug: "commuter-structured-laptop-backpack",
    name: "Commuter Structured Laptop Backpack",
    shortDescription:
      "Architectural weather-resistant canvas & leather backpack with side laptop access and discreet bottle pocket.",
    fullDescription:
      "For executives who prefer hands-free movement without sacrificing silhouette. Dense waxed twill pairs with full-grain leather touchpoints and breathable back quilting.",
    productType: "single_product",
    category: "Bags and Backpacks",
    subcategory: "Work Backpack",
    recipient: ["unisex", "him", "her", "corporate"],
    occasions: ["Everyday Carry", "Executive Welcome", "Work Anniversary"],
    tags: ["backpack", "laptop backpack", "canvas leather", "commuter"],
    sku: "TGE-BAG-02-OLV",
    pricePaise: 745000,
    images: [
      {
        src: "/images/products/commuter-structured-laptop-backpack.png",
        alt: "Commuter Structured Laptop Backpack in olive canvas and brown leather trim",
      },
    ],
    highlights: [
      "Fits up to 16-inch laptops in separate padded rear zip compartment",
      "Weather-resistant tightly woven twill with full-grain leather trim",
      "Hidden passport/phone zip pocket on lumbar panel",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative sample dimensions and material details" },
      { label: "Dimensions", value: "44 cm × 30 cm × 14 cm" },
      { label: "Capacity", value: "18 Litres" },
    ],
    variants: [
      {
        sku: "TGE-BAG-02-OLV",
        label: "Forest Olive / Saddle Trim",
        colorName: "Forest Olive",
        colorHex: "#2F4337",
        seedStock: 11,
      },
      {
        sku: "TGE-BAG-02-CHR",
        label: "Charcoal / Black Trim",
        colorName: "Charcoal",
        colorHex: "#2F2F2E",
        seedStock: 9,
      },
    ],
    published: true,
    featured: false,
    createdAt: "2026-10-21T09:00:00Z",
    isSampleCatalogueItem: true,
  },
  {
    id: "prod_bag_weekender_duffel",
    slug: "weekender-cabin-duffel-38l",
    name: "Weekender Cabin Duffel 38L",
    shortDescription:
      "Cabin-sized 38L leather travel duffel with wide Gladstone opening, brass feet, and internal garment straps.",
    fullDescription:
      "Sized cleanly for 2-to-3-day work trips and weekend retreats. Opens wide for effortless packing while keeping shoes and tech cables neatly separated.",
    productType: "single_product",
    category: "Bags and Backpacks",
    subcategory: "Travel Duffel",
    recipient: ["him", "her", "unisex"],
    occasions: ["Milestone Celebration", "Birthday", "Everyday Carry"],
    tags: ["duffel bag", "weekender", "cabin bag", "leather travel bag"],
    sku: "TGE-BAG-03-BRN",
    pricePaise: 1190000,
    images: [
      {
        src: "/images/products/weekender-cabin-duffel-38l.png",
        alt: "Weekender Cabin Duffel 38L in rich saddle brown leather",
      },
    ],
    highlights: [
      "Cabin-compliant dimensions for domestic & international overhead bins",
      "Five solid brass base studs protect leather from tarmac and floors",
      "Detachable shoulder strap plus rolled leather carry handles",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative sample dimensions and capacity" },
      { label: "Dimensions", value: "52 cm × 28 cm × 26 cm" },
      { label: "Capacity", value: "38 Litres" },
    ],
    variants: [
      {
        sku: "TGE-BAG-03-BRN",
        label: "Saddle Brown",
        colorName: "Saddle Brown",
        colorHex: "#7A482D",
        seedStock: 6,
      },
      {
        sku: "TGE-BAG-03-BLK",
        label: "Obsidian Black",
        colorName: "Obsidian Black",
        colorHex: "#1E1D1C",
        seedStock: 4,
      },
    ],
    published: true,
    featured: true,
    createdAt: "2026-10-23T09:00:00Z",
    isSampleCatalogueItem: true,
  },

  // =========================================================================
  // 4. LEATHER WALLETS (2 Products)
  // =========================================================================
  {
    id: "prod_wallet_atelier_bifold",
    slug: "atelier-rfid-slim-bifold",
    name: "Atelier RFID Slim Bifold",
    shortDescription:
      "Hand-burnished slim leather bifold proportioned cleanly for Indian ₹500 notes and six everyday cards.",
    fullDescription:
      "Cut from supple vegetable-tanned leather with painted edges and discreet RFID-shielded lining. Slim enough for a tailored trouser pocket without sacrificing full-height currency capacity.",
    productType: "single_product",
    category: "Leather Wallets",
    subcategory: "Slim Bifold Wallet",
    recipient: ["him", "unisex"],
    occasions: ["Birthday", "Diwali & Festive", "Everyday Carry", "Client Appreciation"],
    tags: ["wallet", "leather wallet", "bifold", "rfid", "mens gift"],
    sku: "TGE-WAL-01-CHS",
    pricePaise: 249000,
    images: [
      {
        src: "/images/products/atelier-rfid-slim-bifold.png",
        alt: "Atelier RFID Slim Bifold leather wallet in chestnut brown",
      },
    ],
    highlights: [
      "Sized specifically to fit INR currency notes flat without folding",
      "6 quick-access card slots + 2 hidden receipt pockets",
      "Packaged in linen drawstring pouch inside a giftable drawer box",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative sample dimensions and material spec" },
      { label: "Dimensions (Folded)", value: "11.2 cm × 9.0 cm × 1.1 cm" },
      { label: "Material", value: "Vegetable-tanned full-grain leather" },
    ],
    variants: [
      {
        sku: "TGE-WAL-01-CHS",
        label: "Chestnut",
        colorName: "Chestnut",
        colorHex: "#7A472B",
        seedStock: 16,
      },
      {
        sku: "TGE-WAL-01-CHR",
        label: "Charcoal Black",
        colorName: "Charcoal",
        colorHex: "#242321",
        seedStock: 14,
      },
      {
        sku: "TGE-WAL-01-FOR",
        label: "Forest Green",
        colorName: "Forest Green",
        colorHex: "#22382E",
        seedStock: 9,
      },
    ],
    published: true,
    featured: false,
    createdAt: "2026-10-25T09:00:00Z",
    isSampleCatalogueItem: true,
  },
  {
    id: "prod_wallet_zip_organizer",
    slug: "zip-around-executive-card-wallet",
    name: "Zip-Around Executive Card & Document Wallet",
    shortDescription:
      "Structured full-zip organiser holding cards, boarding documents, SIM tray pin, and folded notes securely.",
    fullDescription:
      "Ideal for travel days and streamlined handbags or briefcase pockets. Smooth YKK-style brass teeth frame a gusseted interior with room for up to 10 cards, cash, and IDs.",
    productType: "single_product",
    category: "Leather Wallets",
    subcategory: "Zip Organizer Wallet",
    recipient: ["her", "him", "unisex"],
    occasions: ["Birthday", "Everyday Carry", "Work Anniversary"],
    tags: ["zip wallet", "card wallet", "gift for her", "leather organizer"],
    sku: "TGE-WAL-02-COG",
    pricePaise: 329000,
    compareAtPricePaise: 369000,
    images: [
      {
        src: "/images/products/zip-around-executive-card-wallet.png",
        alt: "Zip-Around Executive Card and Document Wallet in cognac leather",
      },
    ],
    highlights: [
      "Full 3-side brass zip keeps receipts, cards, and coins secure",
      "10 card slots plus central zippered coin/key pocket",
      "Pebbled grain resists everyday scratches",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative sample dimensions and material spec" },
      { label: "Dimensions", value: "19.5 cm × 10.2 cm × 2.2 cm" },
    ],
    variants: [
      {
        sku: "TGE-WAL-02-COG",
        label: "Warm Cognac",
        colorName: "Warm Cognac",
        colorHex: "#965B3B",
        seedStock: 11,
      },
      {
        sku: "TGE-WAL-02-BLK",
        label: "Obsidian Black",
        colorName: "Obsidian",
        colorHex: "#1F1E1C",
        seedStock: 10,
      },
    ],
    published: true,
    featured: false,
    createdAt: "2026-10-27T09:00:00Z",
    isSampleCatalogueItem: true,
  },

  // =========================================================================
  // 5. PREMIUM OFFICE ACCESSORIES (2 Products)
  // =========================================================================
  {
    id: "prod_office_valet_tray",
    slug: "brushed-brass-walnut-valet-tray",
    name: "Brushed Brass & Walnut Valet Tray",
    shortDescription:
      "Milled dark walnut desk catchall inlaid with a recessed brushed brass plate and soft wool-felt lining.",
    fullDescription:
      "Anchors the corner of a desk or bedside console, keeping keys, fountain pens, eyewear, and watches softly cushioned and effortlessly organised.",
    productType: "single_product",
    category: "Premium Office Accessories",
    subcategory: "Desk Valet Tray",
    recipient: ["unisex", "him", "her", "corporate"],
    occasions: ["Client Appreciation", "Diwali & Festive", "Executive Welcome"],
    tags: ["valet tray", "walnut", "brass", "office accessory", "desk organizer"],
    sku: "TGE-OFF-01-WAL",
    pricePaise: 279000,
    images: [
      {
        src: "/images/products/brushed-brass-walnut-valet-tray.png",
        alt: "Brushed Brass and Walnut Valet Tray on light linen surface",
      },
    ],
    highlights: [
      "Solid walnut perimeter finished with matte natural oil",
      "Felt-lined pen & timepiece cradle prevents micro-scratches",
      "Non-slip cork underside protects glass and stone tabletops",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative sample dimensions and material spec" },
      { label: "Dimensions", value: "21 cm × 12 cm × 2.4 cm" },
      { label: "Weight", value: "420 g" },
    ],
    variants: [
      {
        sku: "TGE-OFF-01-WAL",
        label: "Dark Walnut / Brushed Brass",
        colorName: "Walnut",
        colorHex: "#4E3626",
        seedStock: 15,
      },
    ],
    published: true,
    featured: true,
    createdAt: "2026-10-29T09:00:00Z",
    isSampleCatalogueItem: true,
  },
  {
    id: "prod_office_padfolio_a4",
    slug: "structured-leather-padfolio-a4",
    name: "Structured Leather Padfolio A4",
    shortDescription:
      "Refillable A4 executive conference portfolio with tablet pocket, business card slots, and pen loop.",
    fullDescription:
      "Built for board meetings, client pitches, and quiet note-taking away from screens. Holds a standard A4 legal pad on the right alongside documents and an 11-inch tablet on the left.",
    productType: "single_product",
    category: "Premium Office Accessories",
    subcategory: "Conference Folio",
    recipient: ["him", "her", "unisex", "corporate"],
    occasions: ["Executive Welcome", "Work Anniversary", "Client Appreciation"],
    tags: ["padfolio", "a4 portfolio", "leather folder", "office gift"],
    sku: "TGE-OFF-02-TAN",
    pricePaise: 419000,
    images: [
      {
        src: "/images/products/structured-leather-padfolio-a4.png",
        alt: "Structured Leather Padfolio A4 opened slightly showing fine stitching",
      },
    ],
    highlights: [
      "Includes refillable 50-sheet A4 ivory ruled pad",
      "Left-hand gusseted pocket accommodates documents or slim 11\" tablet",
      "Concealed magnetic spine closure",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative sample dimensions" },
      { label: "Dimensions", value: "32.5 cm × 24.5 cm × 2.0 cm" },
    ],
    variants: [
      {
        sku: "TGE-OFF-02-TAN",
        label: "Saddle Tan",
        colorName: "Saddle Tan",
        colorHex: "#955E3D",
        seedStock: 9,
      },
      {
        sku: "TGE-OFF-02-BLK",
        label: "Midnight Black",
        colorName: "Midnight Black",
        colorHex: "#1E1E1D",
        seedStock: 11,
      },
    ],
    published: true,
    featured: false,
    createdAt: "2026-11-01T09:00:00Z",
    isSampleCatalogueItem: true,
  },

  // =========================================================================
  // 6. DESK ESSENTIALS (2 Products)
  // =========================================================================
  {
    id: "prod_desk_brass_pen_stand",
    slug: "architectural-brass-pen-stand-block",
    name: "Architectural Brass Pen Stand & Paperweight Block",
    shortDescription:
      "Precision-milled solid brass desk monolith pairing an angled pen rest with a weighted architectural paperweight.",
    fullDescription:
      "A sculptural anchor for modern home offices and corner desks. Uncoated satin-finished brass develops a gentle, individual patina over years of use.",
    productType: "single_product",
    category: "Desk Essentials",
    subcategory: "Desk Hardware",
    recipient: ["unisex", "him", "her"],
    occasions: ["Client Appreciation", "Work Anniversary", "Milestone Celebration"],
    tags: ["pen stand", "brass", "paperweight", "desk essentials"],
    sku: "TGE-DSK-01-BRS",
    pricePaise: 295000,
    images: [
      {
        src: "/images/products/architectural-brass-pen-stand-block.png",
        alt: "Architectural solid brass desk pen stand and paperweight block",
      },
    ],
    highlights: [
      "Machined solid brass weight keeps documents tidy even beneath ceiling fans",
      "Precision 12mm angled bore holds most rollerball and fountain pens",
      "Soft micro-suede base pad prevents desk scratches",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative sample dimensions and weight" },
      { label: "Dimensions", value: "7.5 cm × 7.5 cm × 4.2 cm" },
      { label: "Weight", value: "610 g" },
    ],
    variants: [
      {
        sku: "TGE-DSK-01-BRS",
        label: "Satin Brushed Brass",
        colorName: "Brushed Brass",
        colorHex: "#B5955B",
        seedStock: 12,
      },
    ],
    published: true,
    featured: false,
    createdAt: "2026-11-02T09:00:00Z",
    isSampleCatalogueItem: true,
  },
  {
    id: "prod_desk_merino_mat",
    slug: "merino-felt-leather-desk-mat",
    name: "Merino Felt & Full-Grain Desk Mat (90×40cm)",
    shortDescription:
      "Generous workspace mat blending acoustic wool felt with a stitched leather wrist trim and cable pass-through.",
    fullDescription:
      "Softens keyboard acoustics, frames a laptop and notebook zone cleanly, and keeps wrists warm on stone or veneer tabletops.",
    productType: "single_product",
    category: "Desk Essentials",
    subcategory: "Desk Mat",
    recipient: ["unisex", "corporate", "him", "her"],
    occasions: ["Executive Welcome", "Everyday Carry", "Work Anniversary"],
    tags: ["desk mat", "wool felt", "workspace", "home office"],
    sku: "TGE-DSK-02-CHR",
    pricePaise: 315000,
    images: [
      {
        src: "/images/products/merino-felt-leather-desk-mat.png",
        alt: "Merino wool felt and stitched leather desk mat on wooden desk",
      },
    ],
    highlights: [
      "90 cm × 40 cm generous width accommodates full-size keyboard, mouse, and A5 notebook",
      "4mm dense merino-blend felt dampens desk vibration",
      "Full-grain stitched leather side border prevents edge curl",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative sample dimensions" },
      { label: "Dimensions", value: "90 cm × 40 cm × 0.4 cm" },
    ],
    variants: [
      {
        sku: "TGE-DSK-02-CHR",
        label: "Charcoal Heather / Espresso Trim",
        colorName: "Charcoal",
        colorHex: "#3C3C3A",
        seedStock: 17,
      },
      {
        sku: "TGE-DSK-02-OLV",
        label: "Moss Olive / Tan Trim",
        colorName: "Moss Olive",
        colorHex: "#445448",
        seedStock: 10,
      },
    ],
    published: true,
    featured: false,
    createdAt: "2026-11-04T09:00:00Z",
    isSampleCatalogueItem: true,
  },

  // =========================================================================
  // 7. STATIONERY (2 Products)
  // =========================================================================
  {
    id: "prod_stat_brass_pen",
    slug: "machined-brass-rollerball-pen",
    name: "Machined Brass Rollerball Pen",
    shortDescription:
      "Weighted precision-turned solid brass rollerball pen balanced for effortless long-form writing.",
    fullDescription:
      "Turned from solid brass bar stock with subtle micro-grooves at the grip section and a threaded cap that posts securely. Takes widely available European-style ceramic rollerball refills.",
    productType: "single_product",
    category: "Stationery",
    subcategory: "Fine Writing Instrument",
    recipient: ["him", "her", "unisex", "corporate"],
    occasions: ["Client Appreciation", "Work Anniversary", "Birthday", "Executive Welcome"],
    tags: ["pen", "brass pen", "rollerball", "fine writing", "stationery"],
    sku: "TGE-STN-01-BRS",
    pricePaise: 219000,
    images: [
      {
        src: "/images/products/machined-brass-rollerball-pen.png",
        alt: "Machined Brass Rollerball Pen resting beside a fluted gift box",
      },
    ],
    highlights: [
      "42g balanced barrel reduces hand fatigue",
      "Includes two black archival ceramic rollerball refills (0.5mm & 0.7mm)",
      "Presented in velvet-lined walnut-tone pen box",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative sample dimensions and weight" },
      { label: "Length (Capped)", value: "138 mm" },
      { label: "Weight", value: "42 g" },
    ],
    variants: [
      {
        sku: "TGE-STN-01-BRS",
        label: "Raw Satin Brass",
        colorName: "Satin Brass",
        colorHex: "#B8975A",
        seedStock: 24,
      },
      {
        sku: "TGE-STN-01-OLV",
        label: "Matte Olive Lacquer / Brass Trim",
        colorName: "Matte Olive",
        colorHex: "#2F4538",
        seedStock: 16,
      },
    ],
    published: true,
    featured: true,
    createdAt: "2026-11-05T09:00:00Z",
    isSampleCatalogueItem: true,
  },
  {
    id: "prod_stat_journal_set",
    slug: "archival-ivory-leather-journal-set",
    name: "Archival Ivory 120gsm Leather Journal Set",
    shortDescription:
      "Refillable full-grain leather A5 jacket paired with a Smyth-sewn 120gsm cream archival notebook.",
    fullDescription:
      "Made to accompany years of strategy notes, travel sketches, and personal reflections. Simply swap in a fresh A5 notebook refill whenever you complete a volume.",
    productType: "single_product",
    category: "Stationery",
    subcategory: "Leather Journal",
    recipient: ["her", "him", "unisex"],
    occasions: ["Birthday", "Everyday Carry", "Diwali & Festive"],
    tags: ["journal", "notebook", "leather notebook", "stationery", "gift for her"],
    sku: "TGE-STN-02-OLV",
    pricePaise: 189000,
    images: [
      {
        src: "/images/products/archival-ivory-leather-journal-set.png",
        alt: "Archival Ivory 120gsm Leather Journal Set in olive and espresso leather",
      },
    ],
    highlights: [
      "192 fountain-pen friendly 120gsm acid-free ivory pages",
      "180-degree lay-flat Smyth-sewn thread binding",
      "Integrated pen loop and dual ribbon markers",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative sample paper & binding spec" },
      { label: "Format", value: "A5 (21 cm × 14.8 cm)" },
      { label: "Paper", value: "120gsm cream archival stock, dot-grid" },
    ],
    variants: [
      {
        sku: "TGE-STN-02-OLV",
        label: "Forest Olive Cover",
        colorName: "Forest Olive",
        colorHex: "#2B4034",
        seedStock: 20,
      },
      {
        sku: "TGE-STN-02-ESP",
        label: "Espresso Brown Cover",
        colorName: "Espresso",
        colorHex: "#442F24",
        seedStock: 18,
      },
    ],
    published: true,
    featured: false,
    createdAt: "2026-11-06T09:00:00Z",
    isSampleCatalogueItem: true,
  },

  // =========================================================================
  // 8. TRAVEL ACCESSORIES (2 Products)
  // =========================================================================
  {
    id: "prod_travel_tech_dopp",
    slug: "full-grain-tech-cable-dopp-kit",
    name: "Full-Grain Tech & Cable Dopp Kit",
    shortDescription:
      "Structured leather travel pouch keeping GaN chargers, SSDs, power banks, and cables tangle-free.",
    fullDescription:
      "Wide accordion opening stands upright on a hotel nightstand or airplane tray table, giving instant visibility to every adapter and cord without rummaging.",
    productType: "single_product",
    category: "Travel Accessories",
    subcategory: "Tech Organizer",
    recipient: ["unisex", "him", "her", "corporate"],
    occasions: ["Everyday Carry", "Executive Welcome", "Birthday"],
    tags: ["tech pouch", "dopp kit", "cable organizer", "travel accessory"],
    sku: "TGE-TRV-01-TAN",
    pricePaise: 345000,
    images: [
      {
        src: "/images/products/full-grain-tech-cable-dopp-kit.png",
        alt: "Full-Grain Tech and Cable Dopp Kit in warm tan leather",
      },
    ],
    highlights: [
      "Elastic woven loops for cords, stylus, and earpods",
      "Padded central divider protects power bank or external SSD",
      "Water-resistant wipe-clean nylon interior",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative sample dimensions" },
      { label: "Dimensions", value: "23 cm × 13.5 cm × 8.5 cm" },
    ],
    variants: [
      {
        sku: "TGE-TRV-01-TAN",
        label: "Warm Tan",
        colorName: "Warm Tan",
        colorHex: "#965E3E",
        seedStock: 13,
      },
      {
        sku: "TGE-TRV-01-BLK",
        label: "Obsidian Black",
        colorName: "Obsidian Black",
        colorHex: "#1E1E1C",
        seedStock: 15,
      },
    ],
    published: true,
    featured: false,
    createdAt: "2026-11-08T09:00:00Z",
    isSampleCatalogueItem: true,
  },
  {
    id: "prod_travel_passport_duo",
    slug: "monogram-passport-luggage-tag-duo",
    name: "Heritage Passport & Luggage Tag Duo",
    shortDescription:
      "Matched full-grain passport sleeve and privacy-flap luggage tag presented in an ivory keepsake box.",
    fullDescription:
      "An effortless farewell, promotion, or festive travel gift. Holds passport, boarding pass, and loyalty cards neatly in transit.",
    productType: "single_product",
    category: "Travel Accessories",
    subcategory: "Passport Cover Set",
    recipient: ["her", "him", "unisex"],
    occasions: ["Birthday", "Diwali & Festive", "Client Appreciation"],
    tags: ["passport cover", "luggage tag", "travel gift", "leather set"],
    sku: "TGE-TRV-02-COG",
    pricePaise: 225000,
    images: [
      {
        src: "/images/products/monogram-passport-luggage-tag-duo.png",
        alt: "Matched leather passport cover and privacy luggage tag set",
      },
    ],
    highlights: [
      "RFID-lined passport cover fits Indian and international booklets",
      "Privacy flap luggage tag with solid brass buckle",
      "Gift-boxed for effortless handover",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative sample dimensions" },
      { label: "Passport Sleeve", value: "14.2 cm × 10.3 cm" },
      { label: "Luggage Tag", value: "11.5 cm × 7.0 cm" },
    ],
    variants: [
      {
        sku: "TGE-TRV-02-COG",
        label: "Cognac & Brass",
        colorName: "Cognac",
        colorHex: "#8D5538",
        seedStock: 19,
      },
      {
        sku: "TGE-TRV-02-OLV",
        label: "Olive & Brass",
        colorName: "Olive",
        colorHex: "#2F4337",
        seedStock: 11,
      },
    ],
    published: true,
    featured: false,
    createdAt: "2026-11-09T09:00:00Z",
    isSampleCatalogueItem: true,
  },

  // =========================================================================
  // 9. PERSONAL ACCESSORIES (2 Products)
  // =========================================================================
  {
    id: "prod_personal_watch_roll",
    slug: "cedar-brass-travel-watch-roll",
    name: "Structured 3-Slot Leather Watch Roll",
    shortDescription:
      "Hexagonal suede-lined travel watch roll with snap-out cushions protecting up to three timepieces.",
    fullDescription:
      "Designed for collectors who travel with options. Rigid dividers ensure watch crowns and cases never touch inside cabin luggage, while removable rail pillows snap firmly into place.",
    productType: "single_product",
    category: "Personal Accessories",
    subcategory: "Watch Storage",
    recipient: ["him", "her", "unisex"],
    occasions: ["Milestone Celebration", "Birthday", "Diwali & Festive"],
    tags: ["watch roll", "watch case", "travel watch", "collectors gift"],
    sku: "TGE-PRS-01-ESP",
    pricePaise: 449000,
    images: [
      {
        src: "/images/products/cedar-brass-travel-watch-roll.png",
        alt: "Structured 3-Slot Leather Watch Roll in espresso leather and cream suede",
      },
    ],
    highlights: [
      "Holds 3 watches up to 44mm diameter with zero lateral contact",
      "Individual snap-rail compressible cushions fit varying bracelet sizes",
      "Flat hexagonal base sits securely inside hotel safes",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative sample dimensions" },
      { label: "Dimensions", value: "21.5 cm × 10 cm × 8.5 cm" },
      { label: "Interior", value: "Ultra-soft microsuede with rigid core dividers" },
    ],
    variants: [
      {
        sku: "TGE-PRS-01-ESP",
        label: "Espresso / Cream Suede",
        colorName: "Espresso",
        colorHex: "#3A281E",
        seedStock: 8,
      },
      {
        sku: "TGE-PRS-01-OLV",
        label: "Forest Olive / Warm Sand Suede",
        colorName: "Forest Olive",
        colorHex: "#273C31",
        seedStock: 7,
      },
    ],
    published: true,
    featured: true,
    createdAt: "2026-11-11T09:00:00Z",
    isSampleCatalogueItem: true,
  },
  {
    id: "prod_personal_cufflink_box",
    slug: "satin-brushed-cufflink-collar-stay-box",
    name: "Brushed Steel Cufflinks & Collar Stay Box",
    shortDescription:
      "Tactile solid steel cufflink pair and weighted collar stays housed in a walnut pocket valet box.",
    fullDescription:
      "Subtle sartorial hardware for formal occasions, weddings, and board appearances. Clean bevelled steel geometry catches light without ostentation.",
    productType: "single_product",
    category: "Personal Accessories",
    subcategory: "Sartorial Hardware",
    recipient: ["him"],
    occasions: ["Birthday", "Milestone Celebration", "Work Anniversary"],
    tags: ["cufflinks", "collar stays", "mens accessories", "gift for him"],
    sku: "TGE-PRS-02-STL",
    pricePaise: 265000,
    images: [
      {
        src: "/images/products/satin-brushed-cufflink-collar-stay-box.png",
        alt: "Brushed steel cufflinks and collar stays in a dark walnut valet box",
      },
    ],
    highlights: [
      "Pair of 316L brushed stainless steel swivel-back cufflinks",
      "Four rigid steel collar stays (2 × 63mm, 2 × 70mm) keep collars crisp",
      "Compact magnetic walnut travel box",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative sample specification" },
      { label: "Box Size", value: "10.5 cm × 8.0 cm × 3.8 cm" },
    ],
    variants: [
      {
        sku: "TGE-PRS-02-STL",
        label: "Brushed Steel / Walnut Case",
        colorName: "Brushed Steel",
        colorHex: "#8D8F91",
        seedStock: 14,
      },
    ],
    published: true,
    featured: false,
    createdAt: "2026-11-13T09:00:00Z",
    isSampleCatalogueItem: true,
  },

  // =========================================================================
  // 10. CORPORATE GIFTS (2 Curated Corporate Kits)
  // =========================================================================
  {
    id: "prod_corp_onboarding_suite",
    slug: "executive-onboarding-suite-corporate",
    name: "Executive Onboarding Suite (Corporate Edition)",
    shortDescription:
      "Five-piece employee welcome hamper combining laptop sleeve, steel carafe, archival notebook, brass pen, and welcome card.",
    fullDescription:
      "Crafted for startups, venture teams, and enterprise HR departments seeking elevated onboarding experiences across India. Built to ship reliably to individual employee residences or central offices.",
    productType: "gift_kit",
    category: "Corporate Gifts",
    subcategory: "Employee Welcome Hamper",
    recipient: ["corporate", "unisex"],
    occasions: ["Executive Welcome", "Work Anniversary", "Client Appreciation"],
    tags: ["corporate gift", "employee welcome kit", "hr onboarding", "bulk gifting"],
    sku: "TGE-CRP-01-OLV",
    pricePaise: 549000,
    images: [
      {
        src: "/images/products/executive-onboarding-suite-corporate.png",
        alt: "Executive Onboarding Suite corporate gift box with laptop sleeve, bottle, notebook, and pen",
      },
    ],
    highlights: [
      "Ready-to-ship single orders or scalable corporate batches across Indian PIN codes",
      "Cohesive forest-olive and warm neutral palette—looks refined with or without logos",
      "Includes protective outer transit carton for doorstep employee delivery",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative corporate kit configuration" },
      { label: "Box Size", value: "38 cm × 28 cm × 10 cm" },
      { label: "Corporate Lead Time", value: "1–2 days single unit; 5–10 days for branded bulk runs" },
    ],
    variants: [
      {
        sku: "TGE-CRP-01-OLV",
        label: "Olive & Charcoal Edition",
        colorName: "Olive",
        colorHex: "#243B31",
        seedStock: 30,
      },
      {
        sku: "TGE-CRP-01-TAN",
        label: "Sand & Cognac Edition",
        colorName: "Sand",
        colorHex: "#BFA98B",
        seedStock: 20,
      },
    ],
    kitDetails: {
      packaging:
        "Rigid keepsake presentation box with custom welcome card envelope and shock-absorbing outer mailer.",
      includedItems: [
        {
          name: "15\" Padded Tech Sleeve",
          detail: "Woven canvas with leather pull tab",
          quantity: 1,
        },
        {
          name: "500ml Insulated Steel Carafe",
          detail: "Matte powder-coated finish",
          quantity: 1,
        },
        {
          name: "Hardcover Archival Notebook (A5)",
          detail: "120gsm cream paper with ribbon marker",
          quantity: 1,
        },
        {
          name: "Matte Lacquer Brass Pen",
          detail: "Smooth black ceramic rollerball ink",
          quantity: 1,
        },
        {
          name: "Welcome Letter Sleeve",
          detail: "Heavyweight 350gsm cotton card printed with your message",
          quantity: 1,
        },
      ],
      personalisationNote:
        "Order single units online right away, or contact corporate@thegiftingedit.example for GST invoice quotes and bulk sleeve branding.",
      giftMessageSupported: true,
    },
    published: true,
    featured: true,
    createdAt: "2026-11-15T09:00:00Z",
    isSampleCatalogueItem: true,
  },
  {
    id: "prod_corp_leadership_hamper",
    slug: "milestone-leadership-appreciation-hamper",
    name: "Milestone & Leadership Appreciation Hamper",
    shortDescription:
      "Flagship client & leadership presentation box with brass pen, RFID cardholder, cedar watch pod, and walnut valet.",
    fullDescription:
      "Our highest-tier corporate appreciation edit—crafted for Diwali leadership gifting, board retirements, deal-closing milestones, and valued client renewals.",
    productType: "gift_kit",
    category: "Corporate Gifts",
    subcategory: "Leadership & Client Hamper",
    recipient: ["corporate", "him", "her", "unisex"],
    occasions: ["Diwali & Festive", "Client Appreciation", "Milestone Celebration", "Work Anniversary"],
    tags: ["diwali corporate gift", "leadership hamper", "client gift", "luxury gift box"],
    sku: "TGE-CRP-02-OLV",
    pricePaise: 890000,
    images: [
      {
        src: "/images/products/milestone-leadership-appreciation-hamper.png",
        alt: "Milestone and Leadership Appreciation Hamper open rigid box display",
      },
    ],
    highlights: [
      "Four enduring desk and travel objects presented in a collector-grade drawer box",
      "Non-perishable executive assortment ideal for Pan-India dispatch",
      "Complimentary personalized note card enclosed on linen paper",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative sample hamper configuration" },
      { label: "Box Size", value: "36 cm × 28 cm × 10.5 cm" },
      { label: "Packaged Weight", value: "2.1 kg" },
    ],
    variants: [
      {
        sku: "TGE-CRP-02-OLV",
        label: "Forest Olive Box / Espresso Accents",
        colorName: "Forest Olive",
        colorHex: "#243B31",
        seedStock: 12,
      },
    ],
    kitDetails: {
      packaging:
        "Dual-tier rigid linen collector box with ribbon pull and brass-stamped cover emblem.",
      includedItems: [
        {
          name: "Brushed Brass & Walnut Valet Tray",
          detail: "Full-size desk catchall",
          quantity: 1,
        },
        {
          name: "Machined Brass Rollerball Pen",
          detail: "Solid brass body with spare refill",
          quantity: 1,
        },
        {
          name: "Slim Full-Grain Cardholder",
          detail: "4-slot minimalist RFID card sleeve",
          quantity: 1,
        },
        {
          name: "Single Watch Travel Pod",
          detail: "Suede-lined protective case",
          quantity: 1,
        },
      ],
      personalisationNote:
        "Custom recipient message supported online. Contact our Corporate Concierge for multi-address Indian dispatch sheets.",
      giftMessageSupported: true,
    },
    published: true,
    featured: true,
    createdAt: "2026-11-18T09:00:00Z",
    isSampleCatalogueItem: true,
  },

  // Additional 4 curated pieces across Wallets / Office / Stationery / Personal to reach 20+ strong items (21 total!)
  {
    id: "prod_stat_leather_desk_pad_clip",
    slug: "brass-folio-clipboard-note-dock",
    name: "Walnut & Brass Note Dock with Card Tray",
    shortDescription:
      "Compact solid walnut note dispenser with a milled brass paper clip channel for clean desk focus.",
    fullDescription:
      "Brings quiet structure to loose sticky notes, visiting cards, and daily priorities. Compact enough for minimal desks and co-working bays.",
    productType: "single_product",
    category: "Desk Essentials",
    subcategory: "Desk Organization",
    recipient: ["unisex", "corporate"],
    occasions: ["Client Appreciation", "Executive Welcome", "Everyday Carry"],
    tags: ["note dock", "walnut", "desk organizer", "brass"],
    sku: "TGE-DSK-03-WAL",
    pricePaise: 195000,
    images: [
      {
        src: "/images/products/walnut-brass-note-dock.png",
        alt: "Walnut and brass note dock holding thick ivory memo cards",
      },
    ],
    highlights: [
      "Includes 150 heavyweight 250gsm ivory memo cards",
      "Integrated front brass ledge cradles business cards or smartphone",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative sample dimensions" },
      { label: "Dimensions", value: "14 cm × 11 cm × 3.2 cm" },
    ],
    variants: [
      {
        sku: "TGE-DSK-03-WAL",
        label: "Dark Walnut & Brass",
        colorName: "Walnut",
        colorHex: "#4E3626",
        seedStock: 18,
      },
    ],
    published: true,
    featured: false,
    createdAt: "2026-11-20T09:00:00Z",
    isSampleCatalogueItem: true,
  },
  {
    id: "prod_personal_silk_pocket_square",
    slug: "woven-mulberry-silk-pocket-square-set",
    name: "Geometric Hand-Rolled Silk Pocket Square",
    shortDescription:
      "Architectural olive-and-ivory woven silk pocket square with hand-rolled edges in a presentation sleeve.",
    fullDescription:
      "Cut from textured jacquard silk with subtle micro-geometric borders in forest olive, warm ivory, and muted bronze—designed to complement navy, charcoal, and linen tailoring.",
    productType: "single_product",
    category: "Personal Accessories",
    subcategory: "Sartorial Silk",
    recipient: ["him"],
    occasions: ["Birthday", "Diwali & Festive", "Milestone Celebration"],
    tags: ["pocket square", "silk", "menswear", "festive gift"],
    sku: "TGE-PRS-03-OLV",
    pricePaise: 169000,
    images: [
      {
        src: "/images/products/woven-mulberry-silk-pocket-square.png",
        alt: "Forest olive and ivory geometric silk pocket square folded beside gift sleeve",
      },
    ],
    highlights: [
      "33 cm × 33 cm generous tailoring fold",
      "Hand-rolled edges for refined drape",
      "Presented in flat linen envelope box",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative sample textile spec" },
      { label: "Dimensions", value: "33 cm × 33 cm" },
    ],
    variants: [
      {
        sku: "TGE-PRS-03-OLV",
        label: "Forest Olive & Ivory",
        colorName: "Forest Olive",
        colorHex: "#2C4235",
        seedStock: 14,
      },
    ],
    published: true,
    featured: false,
    createdAt: "2026-11-22T09:00:00Z",
    isSampleCatalogueItem: true,
  },
  {
    id: "prod_office_leather_tray_mat",
    slug: "full-grain-leather-mouse-pad-wrist",
    name: "Full-Grain Leather Precision Mouse Pad",
    shortDescription:
      "Smooth vegetable-tanned leather desk mouse mat with weighted suede underside for optical tracking.",
    fullDescription:
      "Replaces synthetic rubber mats with warm natural leather that stays planted on glass, wood, or laminate desks.",
    productType: "single_product",
    category: "Premium Office Accessories",
    subcategory: "Mouse Pad",
    recipient: ["unisex", "him", "her", "corporate"],
    occasions: ["Everyday Carry", "Executive Welcome", "Birthday"],
    tags: ["mouse pad", "leather desk", "office accessory"],
    sku: "TGE-OFF-03-TAN",
    pricePaise: 149000,
    images: [
      {
        src: "/images/products/full-grain-leather-mouse-pad.png",
        alt: "Full-grain leather precision mouse pad in cognac and olive",
      },
    ],
    highlights: [
      "Double-stitched perimeter prevents edge delamination",
      "High-grip suede backing stays anchored during work",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative sample dimensions" },
      { label: "Dimensions", value: "26 cm × 21 cm × 0.4 cm" },
    ],
    variants: [
      {
        sku: "TGE-OFF-03-TAN",
        label: "Cognac Tan",
        colorName: "Cognac Tan",
        colorHex: "#935A3C",
        seedStock: 21,
      },
      {
        sku: "TGE-OFF-03-OLV",
        label: "Deep Olive",
        colorName: "Deep Olive",
        colorHex: "#283D32",
        seedStock: 14,
      },
    ],
    published: true,
    featured: false,
    createdAt: "2026-11-24T09:00:00Z",
    isSampleCatalogueItem: true,
  },
  {
    id: "prod_bag_structured_tote",
    slug: "atelier-structured-work-tote",
    name: "Atelier Structured Leather Work Tote",
    shortDescription:
      "Clean architectural tote with central padded 15-inch laptop divider, brass key leash, and zippered top closure.",
    fullDescription:
      "Proportionally refined for meetings, flights, and daily city transit. Tall enough for a laptop and A4 folio while maintaining a sleek profile against tailored silhouettes.",
    productType: "single_product",
    category: "Bags and Backpacks",
    subcategory: "Structured Work Tote",
    recipient: ["her", "unisex"],
    occasions: ["Milestone Celebration", "Birthday", "Work Anniversary", "Everyday Carry"],
    tags: ["tote", "work tote", "leather tote", "gift for her", "laptop bag"],
    sku: "TGE-BAG-04-ESP",
    pricePaise: 895000,
    images: [
      {
        src: "/images/products/atelier-structured-work-tote.png",
        alt: "Atelier Structured Leather Work Tote in espresso leather with brass hardware",
      },
    ],
    highlights: [
      "Central zippered padded compartment secures up to 15-inch laptops",
      "Full top-zip closure protects contents during travel",
      "Reinforced shoulder straps tested for daily laptop load",
    ],
    specifications: [
      { label: "Sample Notice", value: "Illustrative sample dimensions" },
      { label: "Dimensions", value: "39 cm × 29 cm × 13 cm" },
      { label: "Drop Length", value: "26 cm comfortable over-coat shoulder drop" },
    ],
    variants: [
      {
        sku: "TGE-BAG-04-ESP",
        label: "Rich Espresso",
        colorName: "Rich Espresso",
        colorHex: "#3C2A21",
        seedStock: 9,
      },
      {
        sku: "TGE-BAG-04-TAU",
        label: "Warm Taupe",
        colorName: "Warm Taupe",
        colorHex: "#8B7D6E",
        seedStock: 7,
      },
    ],
    published: true,
    featured: true,
    createdAt: "2026-11-25T09:00:00Z",
    isSampleCatalogueItem: true,
  },
];

export const PRODUCT_CATEGORIES = [
  "Executive Gift Sets",
  "Watches",
  "Bags and Backpacks",
  "Leather Wallets",
  "Premium Office Accessories",
  "Desk Essentials",
  "Stationery",
  "Travel Accessories",
  "Personal Accessories",
  "Corporate Gifts",
] as const;

export const PRODUCT_OCCASIONS = [
  "Executive Welcome",
  "Work Anniversary",
  "Client Appreciation",
  "Diwali & Festive",
  "Birthday",
  "Milestone Celebration",
  "Everyday Carry",
] as const;

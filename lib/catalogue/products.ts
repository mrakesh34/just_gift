import type { Product } from "./types";

/**
 * STOREFRONT PRODUCT CATALOGUE
 * ----------------------------
 * Centralized catalogue of verified storefront products ready for live sale.
 * Add new sourced products in their respective categories and merge into `gift_kit`
 * bundles as additional inventory is onboarded.
 */
export const SAMPLE_CATALOGUE: Product[] = [
  {
    id: "prod_watch_titan_nt1802nl02",
    slug: "titan-workwear-hunter-green-dial-watch-nt1802nl02",
    name: "Titan Workwear Quartz Analog Hunter Green Dial Olive Green Leather Strap Watch for Men - NT1802NL02",
    shortDescription:
      "Titan Workwear quartz analog watch featuring a hunter green dial, olive green strap, mineral glass crystal, and 50m water resistance (Model NT1802NL02).",
    fullDescription:
      "Part of Titan's Workwear collection (Neo Gents V Ph I), the NT1802NL02 pairs a textured hunter green analog dial with an olive green two-piece strap and buckle clasp. Built with a stainless steel case, mineral glass crystal, battery-powered quartz movement, and 50-metre water resistance, backed by a 24-month Titan manufacturer warranty.",
    productType: "single_product",
    category: "Watches",
    subcategory: "Workwear Analog Watch",
    recipient: ["him", "unisex"],
    occasions: ["Birthday", "Work Anniversary", "Milestone Celebration", "Everyday Carry"],
    tags: ["titan", "watch", "workwear", "hunter green", "quartz", "nt1802nl02"],
    sku: "TITAN-NT1802NL02",
    sourcePricePaise: 295500, // Amazon listing price ₹2,955 -> +20% (₹3,546) -> next *99 = ₹3,599
    sourceUrl: "https://amzn.in/d/0eIrv0in",
    pricePaise: 359900,
    images: [
      {
        src: "/images/products/titan-workwear-hunter-green-leather-nt1802nl02-1.jpg",
        alt: "Titan Workwear Quartz Analog Hunter Green Dial Watch NT1802NL02 front view",
      },
      {
        src: "/images/products/titan-workwear-hunter-green-leather-nt1802nl02-2.jpg",
        alt: "Titan Workwear Hunter Green Dial Watch angled studio view",
      },
      {
        src: "/images/products/titan-workwear-hunter-green-leather-nt1802nl02-3.jpg",
        alt: "Titan Workwear Hunter Green Dial Watch worn on wrist",
      },
      {
        src: "/images/products/titan-workwear-hunter-green-leather-nt1802nl02-4.jpg",
        alt: "Titan Workwear Hunter Green Dial Watch 41 mm case size guide",
      },
    ],
    highlights: [
      "Bold in Green: Hunter green dial brings a fresh, modern twist to classic workwear.",
      "Earthy Edge: Olive green strap adds rugged charm with refined comfort.",
      "Effortless Timekeeping: Simple analog layout ensures clear, reliable readability.",
      "Smart Casual Vibe: Perfect for workdays with a touch of outdoors-inspired style.",
      "Tonal Harmony: Rich green tones blend for a clean, coordinated statement.",
    ],
    specifications: [
      { label: "Brand", value: "Titan" },
      { label: "Model Number", value: "NT1802NL02" },
      { label: "Display Type", value: "Analog" },
      { label: "Movement", value: "Quartz (Battery Powered)" },
      { label: "Case Diameter", value: "41 mm" },
      { label: "Case Material", value: "Stainless Steel" },
      { label: "Crystal Material", value: "Mineral Glass" },
      { label: "Dial Colour", value: "Hunter Green" },
      { label: "Clasp Type", value: "Buckle" },
      { label: "Water Resistance", value: "50 Metres" },
      { label: "Warranty", value: "24 months manufacturer warranty" },
      { label: "Country of Origin", value: "India" },
    ],
    variants: [
      {
        sku: "TITAN-NT1802NL02",
        label: "Hunter Green Dial / Olive Green Strap",
        colorName: "Hunter Green",
        colorHex: "#2E4037",
        seedStock: 10,
      },
    ],
    published: true,
    featured: true,
    createdAt: "2026-11-27T16:00:00Z",
    isSampleCatalogueItem: false,
  },
  {
    id: "prod_watch_titan_nt1805nm02",
    slug: "titan-workwear-multifunction-black-watch-nt1805nm02",
    name: "Titan Workwear Quartz Multifunction Black Dial Black Metal Strap Watch for Men - NT1805NM02",
    shortDescription:
      "Titan Workwear multifunction quartz watch with a sleek all-black dial showing day, date, and 24-hour time, paired with a black metal bracelet (Model NT1805NM02).",
    fullDescription:
      "Designed for crisp modern workwear, the Titan NT1805NM02 features an all-black multifunction analog dial displaying day, date, and 24-hour sub-dials inside a 42 mm round metal case. Finished with mineral glass, a black metal bracelet with push-button diver's deployment clasp, 50-metre water resistance, and a 24-month Titan manufacturer warranty.",
    productType: "single_product",
    category: "Watches",
    subcategory: "Multifunction Wristwatch",
    recipient: ["him", "unisex"],
    occasions: ["Executive Welcome", "Milestone Celebration", "Work Anniversary", "Birthday"],
    tags: ["titan", "watch", "multifunction", "black metal", "quartz", "nt1805nm02"],
    sku: "TITAN-NT1805NM02",
    sourcePricePaise: 551500, // Amazon listing price ₹5,515 -> +20% (₹6,618) -> next *99 = ₹6,699
    sourceUrl: "https://amzn.in/d/0eorDazL",
    pricePaise: 669900,
    images: [
      {
        src: "/images/products/titan-workwear-multifunction-black-metal-nt1805nm02-1.jpg",
        alt: "Titan Workwear Quartz Multifunction Black Dial Watch NT1805NM02 front view",
      },
      {
        src: "/images/products/titan-workwear-multifunction-black-metal-nt1805nm02-2.jpg",
        alt: "Titan Workwear Multifunction Black Watch angled studio view",
      },
      {
        src: "/images/products/titan-workwear-multifunction-black-metal-nt1805nm02-3.jpg",
        alt: "Titan Workwear Multifunction Black Watch worn on wrist",
      },
      {
        src: "/images/products/titan-workwear-multifunction-black-metal-nt1805nm02-4.jpg",
        alt: "Titan Workwear Multifunction Black Watch detail view",
      },
    ],
    highlights: [
      "Multifunction Dial: Shows day, date, and 24-hour time.",
      "Sleek Black Design: All-black dial and metal strap for a modern look.",
      "Quartz Movement: Reliable and low-maintenance timekeeping.",
      "Durable Build: Mineral glass and metal case for daily wear.",
      "Water Resistant: Up to 50 meters, suitable for everyday use.",
    ],
    specifications: [
      { label: "Brand", value: "Titan" },
      { label: "Model Number", value: "NT1805NM02" },
      { label: "Display Type", value: "Analog (Multifunction: Day, Date & 24-Hour)" },
      { label: "Movement", value: "Quartz" },
      { label: "Case Diameter", value: "42 mm" },
      { label: "Case Thickness", value: "8 mm" },
      { label: "Band & Case Material", value: "Metal" },
      { label: "Crystal Material", value: "Mineral Glass" },
      { label: "Clasp Type", value: "Push Button Deployment Clasp" },
      { label: "Water Resistance", value: "50 Metres" },
      { label: "Warranty", value: "24 months manufacturer warranty" },
      { label: "Country of Origin", value: "India" },
    ],
    variants: [
      {
        sku: "TITAN-NT1805NM02",
        label: "Black Dial / Black Metal Bracelet",
        colorName: "Matte Black",
        colorHex: "#1E1E1E",
        seedStock: 10,
      },
    ],
    published: true,
    featured: true,
    createdAt: "2026-11-27T16:05:00Z",
    isSampleCatalogueItem: false,
  },
  {
    id: "prod_watch_titan_nt1825km01",
    slug: "titan-karishma-blue-dial-two-tone-watch-nt1825km01",
    name: "Titan Karishma Quartz Analog With Date Blue Dial Two Toned Silver & Rose Gold Stainless Steel Strap Watch for Men - NT1825KM01",
    shortDescription:
      "Titan Karishma quartz analog dress watch with a blue dial, 6 o'clock date window, and two-tone silver & rose gold stainless steel strap (Model NT1825KM01).",
    fullDescription:
      "Crafted for office wear, milestone celebrations, and evening occasions, the Titan Karishma NT1825KM01 pairs a deep blue round dial and rose-gold-toned indices with a two-toned silver and rose gold stainless steel bracelet. Equipped with a date window at 6 o'clock, brass case, mineral crystal, box safety sliding clasp, 30-metre water resistance, and a 24-month Titan manufacturer warranty.",
    productType: "single_product",
    category: "Watches",
    subcategory: "Dress Analog Watch",
    recipient: ["him", "unisex"],
    occasions: ["Work Anniversary", "Milestone Celebration", "Diwali & Festive", "Birthday"],
    tags: ["titan", "karishma", "watch", "blue dial", "rose gold", "nt1825km01"],
    sku: "TITAN-NT1825KM01",
    sourcePricePaise: 349100, // Amazon listing price ₹3,491 -> +20% (₹4,189.20) -> next *99 = ₹4,199
    sourceUrl: "https://amzn.in/d/07fAooM9",
    pricePaise: 419900,
    images: [
      {
        src: "/images/products/titan-karishma-blue-dial-two-tone-nt1825km01-1.jpg",
        alt: "Titan Karishma Blue Dial Two-Tone Watch NT1825KM01 front view",
      },
      {
        src: "/images/products/titan-karishma-blue-dial-two-tone-nt1825km01-2.jpg",
        alt: "Titan Karishma Blue Dial Two-Tone Watch side profile",
      },
      {
        src: "/images/products/titan-karishma-blue-dial-two-tone-nt1825km01-3.jpg",
        alt: "Titan Karishma Blue Dial Two-Tone Watch worn on wrist",
      },
      {
        src: "/images/products/titan-karishma-blue-dial-two-tone-nt1825km01-4.jpg",
        alt: "Titan Karishma Blue Dial Two-Tone Watch studio view",
      },
    ],
    highlights: [
      "Bold Appeal: Elegant blue round dial paired with rose gold-toned hour markers for a refined and stylish statement.",
      "Premium Build: Two-toned stainless steel strap in silver and rose gold offers a polished and durable finish.",
      "Everyday Protection: Water-resistant design helps protect against accidental splashes and daily moisture.",
      "Practical Design: Analog display with a convenient date window positioned at 6 o'clock.",
      "Versatile Elegance: Ideal for office wear, business meetings, or evening occasions.",
    ],
    specifications: [
      { label: "Brand", value: "Titan" },
      { label: "Model Number", value: "NT1825KM01" },
      { label: "Display Type", value: "Analog with Date (6 o'clock)" },
      { label: "Movement", value: "Quartz (Battery Powered)" },
      { label: "Case Diameter", value: "47.3 mm" },
      { label: "Case Thickness", value: "7.2 mm" },
      { label: "Band Width", value: "20 mm" },
      { label: "Band Material", value: "Stainless Steel (Two-Tone Silver & Rose Gold)" },
      { label: "Case Material", value: "Brass" },
      { label: "Crystal Material", value: "Mineral Glass" },
      { label: "Clasp Type", value: "Box Safety Sliding Clasp" },
      { label: "Water Resistance", value: "30 Metres" },
      { label: "Warranty", value: "24 months manufacturer warranty" },
      { label: "Country of Origin", value: "India" },
    ],
    variants: [
      {
        sku: "TITAN-NT1825KM01",
        label: "Blue Dial / Silver & Rose Gold Steel",
        colorName: "Navy Blue",
        colorHex: "#273A5C",
        seedStock: 10,
      },
    ],
    published: true,
    featured: true,
    createdAt: "2026-11-27T16:10:00Z",
    isSampleCatalogueItem: false,
  },
  {
    id: "prod_watch_tommy_th1710590",
    slug: "tommy-hilfiger-multifunction-black-steel-watch-th1710590",
    name: "Tommy Hilfiger Quartz Multifunction Black Stainless Steel Strap for Men - TH1710590",
    shortDescription:
      "Tommy Hilfiger multifunction quartz analog watch featuring a classic black round dial, black stainless steel bracelet, push-button deployment clasp, and 50m water resistance (Model TH1710590).",
    fullDescription:
      "Combining modern monochrome styling with everyday practicality, the Tommy Hilfiger TH1710590 features a classic round black multifunction analog dial with second-hand movement and stud detailing, paired with a black stainless steel bracelet and push-button deployment clasp. Water resistant to 50 metres for reliable daily wear and executive gifting.",
    productType: "single_product",
    category: "Watches",
    subcategory: "Multifunction Wristwatch",
    recipient: ["him", "unisex"],
    occasions: ["Executive Welcome", "Milestone Celebration", "Work Anniversary", "Birthday"],
    tags: ["tommy hilfiger", "watch", "multifunction", "black steel", "quartz", "th1710590"],
    sku: "TOMMY-TH1710590",
    sourcePricePaise: 1555900, // Amazon listing price ₹15,559 -> +20% (₹18,670.80) -> next *99 = ₹18,699
    sourceUrl: "https://amzn.in/d/08urQRxY",
    pricePaise: 1869900,
    images: [
      {
        src: "/images/products/tommy-hilfiger-multifunction-black-steel-th1710590-1.jpg",
        alt: "Tommy Hilfiger Quartz Multifunction Black Stainless Steel Watch TH1710590 front view",
      },
      {
        src: "/images/products/tommy-hilfiger-multifunction-black-steel-th1710590-2.jpg",
        alt: "Tommy Hilfiger TH1710590 black dial and sub-dials closeup",
      },
      {
        src: "/images/products/tommy-hilfiger-multifunction-black-steel-th1710590-3.jpg",
        alt: "Tommy Hilfiger TH1710590 side profile and bracelet detail",
      },
      {
        src: "/images/products/tommy-hilfiger-multifunction-black-steel-th1710590-4.jpg",
        alt: "Tommy Hilfiger TH1710590 studio lifestyle view",
      },
    ],
    highlights: [
      "Monochrome Black Styling: Classic round black dial paired with a matching black stainless steel bracelet.",
      "Multifunction Analog Display: Quartz movement with multifunction sub-dials and second-hand sweep.",
      "Secure Deployment Clasp: Push-button deployment clasp for a comfortable, reliable wrist fit.",
      "50 Metres Water Resistance: Built to handle everyday splashes and daily wear with confidence.",
      "Modern Executive Appeal: Versatile design suited for formal attire, workwear, and milestone gifting.",
    ],
    specifications: [
      { label: "Brand", value: "Tommy Hilfiger" },
      { label: "Model Number", value: "TH1710590" },
      { label: "Display Type", value: "Analog (Multifunction)" },
      { label: "Movement", value: "Quartz" },
      { label: "Case Shape", value: "Round" },
      { label: "Dial Colour", value: "Black" },
      { label: "Band Colour", value: "Black" },
      { label: "Strap Type", value: "Stainless Steel Bracelet" },
      { label: "Clasp Type", value: "Push Button Deployment Clasp" },
      { label: "Water Resistance", value: "50 Metres" },
    ],
    variants: [
      {
        sku: "TOMMY-TH1710590",
        label: "Black Dial / Black Stainless Steel",
        colorName: "Obsidian Black",
        colorHex: "#1A1A1A",
        seedStock: 10,
      },
    ],
    published: true,
    featured: true,
    createdAt: "2026-11-27T22:00:00Z",
    isSampleCatalogueItem: false,
  },
  {
    id: "prod_watch_tommy_neth1710477",
    slug: "tommy-hilfiger-henry-black-dial-steel-watch-neth1710477",
    name: "Tommy Hilfiger Henry Qtz Multifunction Black Round Dial Stainless Steel Push-Button Deployment Clasp Men's Watch - NETH1710477",
    shortDescription:
      "Tommy Hilfiger Henry multifunction quartz watch with an open-heart skeleton black round dial, metallic stainless steel bracelet, and 50m water resistance (Model NETH1710477).",
    fullDescription:
      "Part of the Henry series, the Tommy Hilfiger NETH1710477 pairs an eye-catching open-heart skeleton black round dial with a classic metallic stainless steel bracelet. Powered by battery-driven quartz movement with a push-button deployment clasp and 50-metre water resistance, it makes a refined collector piece for birthdays, promotions, and executive gifting.",
    productType: "single_product",
    category: "Watches",
    subcategory: "Skeleton & Open-Heart Watch",
    recipient: ["him", "unisex"],
    occasions: ["Milestone Celebration", "Work Anniversary", "Executive Welcome", "Birthday"],
    tags: ["tommy hilfiger", "henry", "watch", "open heart", "skeleton", "quartz", "neth1710477"],
    sku: "TOMMY-NETH1710477",
    sourcePricePaise: 1199900, // Amazon listing price ₹11,999 -> +20% (₹14,398.80) -> next *99 = ₹14,399
    sourceUrl: "https://amzn.in/d/04otsRsr",
    pricePaise: 1439900,
    images: [
      {
        src: "/images/products/tommy-hilfiger-henry-black-dial-steel-neth1710477-1.jpg",
        alt: "Tommy Hilfiger Henry NETH1710477 open-heart black dial watch front view",
      },
      {
        src: "/images/products/tommy-hilfiger-henry-black-dial-steel-neth1710477-2.jpg",
        alt: "Tommy Hilfiger Henry NETH1710477 angled studio view",
      },
      {
        src: "/images/products/tommy-hilfiger-henry-black-dial-steel-neth1710477-3.jpg",
        alt: "Tommy Hilfiger Henry NETH1710477 clasp and bracelet view",
      },
      {
        src: "/images/products/tommy-hilfiger-henry-black-dial-steel-neth1710477-4.jpg",
        alt: "Tommy Hilfiger Henry NETH1710477 wrist shot",
      },
    ],
    highlights: [
      "Open-Heart Skeleton Dial: Distinctive black round dial showcasing open-heart detailing.",
      "Classic Steel Bracelet: Metallic stainless steel strap with a solid, timeless finish.",
      "Battery-Powered Quartz: Accurate quartz multifunction movement with second-hand display.",
      "Push-Button Deployment Clasp: Easy-release stainless steel clasp for secure daily wear.",
      "50 Metres Water Resistance: Protected against everyday water exposure and splashes.",
    ],
    specifications: [
      { label: "Brand", value: "Tommy Hilfiger" },
      { label: "Model Number", value: "NETH1710477" },
      { label: "Face Style", value: "Open Heart / Skeleton" },
      { label: "Movement", value: "Quartz (Battery Powered)" },
      { label: "Case Shape", value: "Round" },
      { label: "Dial Colour", value: "Black" },
      { label: "Band Colour", value: "Metallic Silver" },
      { label: "Strap Type", value: "Stainless Steel Bracelet" },
      { label: "Clasp Type", value: "Push Button Deployment Clasp" },
      { label: "Water Resistance", value: "50 Metres" },
    ],
    variants: [
      {
        sku: "TOMMY-NETH1710477",
        label: "Black Open-Heart Dial / Metallic Steel",
        colorName: "Charcoal & Steel",
        colorHex: "#55585C",
        seedStock: 10,
      },
    ],
    published: true,
    featured: false,
    createdAt: "2026-11-27T22:01:00Z",
    isSampleCatalogueItem: false,
  },
  {
    id: "prod_watch_tommy_b0f1mvj9sp",
    slug: "tommy-hilfiger-skeletal-dial-brown-leather-watch-b0f1mvj9sp",
    name: "Tommy Hilfiger Men's Leather Watch with Skeletal Dial",
    shortDescription:
      "Tommy Hilfiger analog quartz watch featuring a blue open-dial skeleton face paired with a warm brown leather strap, buckle clasp, and 50m water resistance.",
    fullDescription:
      "Blending classic dress watch warmth with architectural dial depth, this Tommy Hilfiger timepiece highlights an open skeletal blue round dial matched to a supple brown leather strap and traditional buckle closure. Driven by reliable quartz analog movement with 50-metre water resistance.",
    productType: "single_product",
    category: "Watches",
    subcategory: "Skeleton Leather Watch",
    recipient: ["him", "unisex"],
    occasions: ["Birthday", "Diwali & Festive", "Work Anniversary", "Milestone Celebration"],
    tags: ["tommy hilfiger", "watch", "skeleton", "leather strap", "blue dial", "brown leather"],
    sku: "TOMMY-B0F1MVJ9SP",
    sourcePricePaise: 1207800, // Amazon listing price ₹12,078 -> +20% (₹14,493.60) -> next *99 = ₹14,499
    sourceUrl: "https://amzn.in/d/05YBqe6w",
    pricePaise: 1449900,
    images: [
      {
        src: "/images/products/tommy-hilfiger-skeletal-dial-leather-b0f1mvj9sp-1.jpg",
        alt: "Tommy Hilfiger Men's Leather Watch with Skeletal Dial front view",
      },
      {
        src: "/images/products/tommy-hilfiger-skeletal-dial-leather-b0f1mvj9sp-2.jpg",
        alt: "Tommy Hilfiger Skeletal Dial Brown Leather Watch angled view",
      },
      {
        src: "/images/products/tommy-hilfiger-skeletal-dial-leather-b0f1mvj9sp-3.jpg",
        alt: "Tommy Hilfiger Skeletal Dial Brown Leather Watch side profile",
      },
      {
        src: "/images/products/tommy-hilfiger-skeletal-dial-leather-b0f1mvj9sp-4.jpg",
        alt: "Tommy Hilfiger Skeletal Dial Brown Leather Watch detail view",
      },
    ],
    highlights: [
      "Open Skeletal Dial: Blue round skeleton dial reveals layered mechanical-inspired depth.",
      "Warm Brown Leather Strap: Classic leather strap with a clean buckle clasp for all-day comfort.",
      "Quartz Analog Precision: Reliable quartz movement inside a balanced round case.",
      "50 Metres Water Resistance: Practical everyday durability for daily routines.",
      "Dress & Smart-Casual Pairing: Rich blue-and-brown contrast complements both tailoring and weekend wear.",
    ],
    specifications: [
      { label: "Brand", value: "Tommy Hilfiger" },
      { label: "Display Type", value: "Analog (Open Dial / Skeleton)" },
      { label: "Movement", value: "Quartz" },
      { label: "Case Shape", value: "Round" },
      { label: "Dial Colour", value: "Blue" },
      { label: "Band Colour", value: "Brown" },
      { label: "Strap Type", value: "Leather Strap" },
      { label: "Clasp Type", value: "Buckle" },
      { label: "Water Resistance", value: "50 Metres" },
    ],
    variants: [
      {
        sku: "TOMMY-B0F1MVJ9SP",
        label: "Blue Skeletal Dial / Brown Leather Strap",
        colorName: "Saddle Brown",
        colorHex: "#6F4E37",
        seedStock: 10,
      },
    ],
    published: true,
    featured: false,
    createdAt: "2026-11-27T22:02:00Z",
    isSampleCatalogueItem: false,
  },
  {
    id: "prod_watch_tommy_th1710721",
    slug: "tommy-hilfiger-hudson-blue-dial-leather-watch-th1710721",
    name: "Tommy Hilfiger Hudson Japanese Quartz Analog with Blue Dial Blue Leather Strap Watch for Men - TH1710721",
    shortDescription:
      "Tommy Hilfiger Hudson analog watch powered by Japanese quartz movement with a deep blue round dial, matching blue leather strap, tang buckle, and 50m water resistance (Model TH1710721).",
    fullDescription:
      "The Tommy Hilfiger Hudson TH1710721 delivers understated coastal sophistication with a tonal blue round dial and matching blue leather strap secured by a classic tang buckle. Engineered with Japanese quartz analog movement and 50-metre water resistance for refined everyday wear and celebratory gifting.",
    productType: "single_product",
    category: "Watches",
    subcategory: "Dress Analog Watch",
    recipient: ["him", "unisex"],
    occasions: ["Executive Welcome", "Work Anniversary", "Birthday", "Milestone Celebration"],
    tags: ["tommy hilfiger", "hudson", "watch", "japanese quartz", "blue leather", "th1710721"],
    sku: "TOMMY-TH1710721",
    sourcePricePaise: 1599900, // Amazon listing price ₹15,999 -> +20% (₹19,198.80) -> next *99 = ₹19,199
    sourceUrl: "https://amzn.in/d/09U2voYx",
    pricePaise: 1919900,
    images: [
      {
        src: "/images/products/tommy-hilfiger-hudson-blue-leather-th1710721-1.jpg",
        alt: "Tommy Hilfiger Hudson TH1710721 Blue Dial Blue Leather Watch front view",
      },
      {
        src: "/images/products/tommy-hilfiger-hudson-blue-leather-th1710721-2.jpg",
        alt: "Tommy Hilfiger Hudson TH1710721 angled studio view",
      },
      {
        src: "/images/products/tommy-hilfiger-hudson-blue-leather-th1710721-3.jpg",
        alt: "Tommy Hilfiger Hudson TH1710721 strap and buckle detail",
      },
      {
        src: "/images/products/tommy-hilfiger-hudson-blue-leather-th1710721-4.jpg",
        alt: "Tommy Hilfiger Hudson TH1710721 lifestyle view",
      },
    ],
    highlights: [
      "Japanese Quartz Movement: Dependable Japanese quartz engineering for accurate analog timekeeping.",
      "Tonal Blue Aesthetic: Classic blue round dial paired with a coordinated blue leather strap.",
      "Tang Buckle Closure: Traditional buckle clasp offers an adjustable, secure wrist fit.",
      "50 Metres Water Resistance: Water-resistant build suited for everyday wear.",
      "Refined Classic Profile: Clean face design ideal for boardrooms, travel, and milestone gifts.",
    ],
    specifications: [
      { label: "Brand", value: "Tommy Hilfiger" },
      { label: "Model Number", value: "TH1710721" },
      { label: "Collection", value: "Hudson" },
      { label: "Display Type", value: "Analog" },
      { label: "Movement", value: "Japanese Quartz" },
      { label: "Case Shape", value: "Round" },
      { label: "Dial Colour", value: "Blue" },
      { label: "Band Colour", value: "Blue" },
      { label: "Strap Type", value: "Leather Strap" },
      { label: "Clasp Type", value: "Tang Buckle" },
      { label: "Water Resistance", value: "50 Metres" },
    ],
    variants: [
      {
        sku: "TOMMY-TH1710721",
        label: "Blue Dial / Blue Leather Strap",
        colorName: "Royal Navy",
        colorHex: "#1D3557",
        seedStock: 10,
      },
    ],
    published: true,
    featured: false,
    createdAt: "2026-11-27T22:03:00Z",
    isSampleCatalogueItem: false,
  },
  {
    id: "prod_watch_tommy_neth1791560",
    slug: "tommy-hilfiger-blue-dial-steel-watch-neth1791560",
    name: "Tommy Hilfiger Quartz Analog Blue Dial Stainless Steel Strap Watch for Men - NETH1791560",
    shortDescription:
      "Tommy Hilfiger minimalist analog quartz watch featuring a crisp blue round dial with bezel markings, blue-toned stainless steel strap, and 50m water resistance (Model NETH1791560).",
    fullDescription:
      "Designed around clean minimalist proportions, the Tommy Hilfiger NETH1791560 showcases a deep blue round dial accented with bezel markings and second-hand sweep, paired with a matching blue bracelet strap and buckle closure. Powered by battery-driven quartz movement and rated to 50 metres of water resistance.",
    productType: "single_product",
    category: "Watches",
    subcategory: "Minimalist Analog Watch",
    recipient: ["him", "unisex"],
    occasions: ["Everyday Carry", "Birthday", "Work Anniversary", "Client Appreciation"],
    tags: ["tommy hilfiger", "watch", "minimalist", "blue dial", "quartz", "neth1791560"],
    sku: "TOMMY-NETH1791560",
    sourcePricePaise: 1479800, // Amazon listing price ₹14,798 -> +20% (₹17,757.60) -> next *99 = ₹17,799
    sourceUrl: "https://amzn.in/d/0iBEPuUh",
    pricePaise: 1779900,
    images: [
      {
        src: "/images/products/tommy-hilfiger-blue-dial-steel-neth1791560-1.jpg",
        alt: "Tommy Hilfiger Quartz Analog Blue Dial Watch NETH1791560 front view",
      },
      {
        src: "/images/products/tommy-hilfiger-blue-dial-steel-neth1791560-2.jpg",
        alt: "Tommy Hilfiger NETH1791560 dial and bezel markings view",
      },
      {
        src: "/images/products/tommy-hilfiger-blue-dial-steel-neth1791560-3.jpg",
        alt: "Tommy Hilfiger NETH1791560 side profile",
      },
      {
        src: "/images/products/tommy-hilfiger-blue-dial-steel-neth1791560-4.jpg",
        alt: "Tommy Hilfiger NETH1791560 studio presentation view",
      },
    ],
    highlights: [
      "Minimalist Blue Dial: Clean round blue dial with crisp bezel markings and stud accents.",
      "Coordinated Blue Strap: Matching blue bracelet-style strap with classic buckle closure.",
      "Battery-Powered Quartz: Reliable quartz analog movement with second-hand indicator.",
      "50 Metres Water Resistance: Built to handle everyday moisture and daily wear.",
      "Versatile Everyday Carry: Transitions effortlessly from office hours to evening plans.",
    ],
    specifications: [
      { label: "Brand", value: "Tommy Hilfiger" },
      { label: "Model Number", value: "NETH1791560" },
      { label: "Face Style", value: "Minimalist" },
      { label: "Movement", value: "Quartz (Battery Powered)" },
      { label: "Case Shape", value: "Round" },
      { label: "Dial Colour", value: "Blue" },
      { label: "Band Colour", value: "Blue" },
      { label: "Clasp Type", value: "Buckle" },
      { label: "Water Resistance", value: "50 Metres" },
    ],
    variants: [
      {
        sku: "TOMMY-NETH1791560",
        label: "Blue Dial / Blue Strap",
        colorName: "Midnight Blue",
        colorHex: "#1E2D4F",
        seedStock: 10,
      },
    ],
    published: true,
    featured: false,
    createdAt: "2026-11-27T22:04:00Z",
    isSampleCatalogueItem: false,
  },
  {
    id: "prod_watch_tommy_th1792261",
    slug: "tommy-hilfiger-bank-chrono-blue-silver-watch-th1792261",
    name: "Tommy Hilfiger Bank Qtz Fashion Chrono Blue Round Dial Silver Stainless Steel Push-Button Deployment Clasp Men's Watch - TH1792261",
    shortDescription:
      "Tommy Hilfiger Bank chronograph quartz watch with a 44mm stainless steel case, mineral glass, blue round dial, silver steel bracelet, and 50m water resistance (Model TH1792261).",
    fullDescription:
      "Discover timeless style with Tommy Hilfiger's Bank collection. Model TH1792261 pairs a 44 mm stainless steel case and mineral glass crystal with a sleek blue round chronograph dial and a silver stainless steel bracelet secured by a push-button deployment clasp. Water resistant to 50 metres with a 2-year limited warranty, it complements both formal tailoring and everyday smart-casual attire.",
    productType: "single_product",
    category: "Watches",
    subcategory: "Chronograph Wristwatch",
    recipient: ["him", "unisex"],
    occasions: ["Executive Welcome", "Birthday", "Work Anniversary", "Milestone Celebration"],
    tags: ["tommy hilfiger", "bank", "chronograph", "silver steel", "blue dial", "th1792261"],
    sku: "TOMMY-TH1792261",
    sourcePricePaise: 1339900, // Amazon listing price ₹13,399 -> +20% (₹16,078.80) -> next *99 = ₹16,099
    sourceUrl: "https://amzn.in/d/07yfo1lL",
    pricePaise: 1609900,
    images: [
      {
        src: "/images/products/tommy-hilfiger-bank-chrono-blue-steel-th1792261-1.jpg",
        alt: "Tommy Hilfiger Bank TH1792261 Blue Dial Silver Steel Watch front view",
      },
      {
        src: "/images/products/tommy-hilfiger-bank-chrono-blue-steel-th1792261-2.jpg",
        alt: "Tommy Hilfiger Bank TH1792261 angled studio view",
      },
      {
        src: "/images/products/tommy-hilfiger-bank-chrono-blue-steel-th1792261-3.jpg",
        alt: "Tommy Hilfiger Bank TH1792261 bracelet and clasp view",
      },
      {
        src: "/images/products/tommy-hilfiger-bank-chrono-blue-steel-th1792261-4.jpg",
        alt: "Tommy Hilfiger Bank TH1792261 detail shot",
      },
    ],
    highlights: [
      "Stylish Blue Round Dial: Features a classic blue round dial for a sleek, modern look suited to everyday wear and special occasions.",
      "Durable Stainless Steel Strap: Silver stainless steel bracelet provides a premium appearance and comfortable fit.",
      "44 mm Case & Mineral Glass: Balanced 44 mm stainless steel case (11.4 mm thick) protected by mineral glass.",
      "50 Metres Water Resistant: Designed to withstand water exposure during everyday activities.",
      "Two-Year Limited Warranty: Backed by Tommy Hilfiger's 2-year limited manufacturer warranty.",
    ],
    specifications: [
      { label: "Brand", value: "Tommy Hilfiger" },
      { label: "Model Number", value: "TH1792261" },
      { label: "Collection", value: "Bank" },
      { label: "Movement", value: "Quartz (Chronograph)" },
      { label: "Case Diameter", value: "44 mm" },
      { label: "Case Thickness", value: "11.4 mm" },
      { label: "Case & Band Material", value: "Stainless Steel" },
      { label: "Crystal Material", value: "Mineral Glass" },
      { label: "Dial Colour", value: "Blue" },
      { label: "Band Colour", value: "Silver" },
      { label: "Clasp Type", value: "Push Button Deployment Clasp" },
      { label: "Water Resistance", value: "50 Metres" },
      { label: "Warranty", value: "2 Years Limited" },
    ],
    variants: [
      {
        sku: "TOMMY-TH1792261",
        label: "Blue Dial / Silver Stainless Steel",
        colorName: "Silver & Cobalt",
        colorHex: "#2B4C7E",
        seedStock: 10,
      },
    ],
    published: true,
    featured: false,
    createdAt: "2026-11-27T22:05:00Z",
    isSampleCatalogueItem: false,
  },
  {
    id: "prod_watch_tommy_th1791718w",
    slug: "tommy-hilfiger-bank-blue-silver-analog-watch-th1791718w",
    name: "Tommy Hilfiger Stainless Steel Bank Blue Dial Silver Strap Men's Analog Watch - TH1791718W",
    shortDescription:
      "Tommy Hilfiger Bank sports-classic analog chronograph watch with a blue round dial, silver stainless steel bracelet, deployant push-button clasp, and 50m water resistance (Model TH1791718W).",
    fullDescription:
      "Part of the signature Bank line, the Tommy Hilfiger TH1791718W pairs a sporty blue chronograph dial (hour, minute, and second sub-dials) with subtle crystal accents and a brushed silver stainless steel bracelet. Secured by a deployant push-button clasp with buckle and rated to 50 metres of water resistance.",
    productType: "single_product",
    category: "Watches",
    subcategory: "Chronograph Wristwatch",
    recipient: ["him", "unisex"],
    occasions: ["Birthday", "Work Anniversary", "Milestone Celebration", "Everyday Carry"],
    tags: ["tommy hilfiger", "bank", "chronograph", "silver strap", "blue dial", "th1791718w"],
    sku: "TOMMY-TH1791718W",
    sourcePricePaise: 1319900, // Amazon listing price ₹13,199 -> +20% (₹15,838.80) -> next *99 = ₹15,899
    sourceUrl: "https://amzn.in/d/0cSs5MPg",
    pricePaise: 1589900,
    images: [
      {
        src: "/images/products/tommy-hilfiger-bank-blue-silver-steel-th1791718w-1.jpg",
        alt: "Tommy Hilfiger Bank TH1791718W Blue Dial Silver Strap Watch front view",
      },
      {
        src: "/images/products/tommy-hilfiger-bank-blue-silver-steel-th1791718w-2.jpg",
        alt: "Tommy Hilfiger Bank TH1791718W angled studio view",
      },
      {
        src: "/images/products/tommy-hilfiger-bank-blue-silver-steel-th1791718w-3.jpg",
        alt: "Tommy Hilfiger Bank TH1791718W bracelet and clasp detail",
      },
      {
        src: "/images/products/tommy-hilfiger-bank-blue-silver-steel-th1791718w-4.jpg",
        alt: "Tommy Hilfiger Bank TH1791718W wrist presentation view",
      },
    ],
    highlights: [
      "Chronograph Functionality: Analog quartz movement with dedicated hour, minute, and second indicators.",
      "Classic Blue & Silver Pairing: Deep blue round dial framed by a silver stainless steel bracelet.",
      "Deployant Push-Button Clasp: Secure deployant push-button clasp with buckle for effortless wear.",
      "Sports-Classic Aesthetic: Balanced round case with subtle crystal embellishment.",
      "50 Metres Water Resistance: Practical water resistance suited for everyday routines.",
    ],
    specifications: [
      { label: "Brand", value: "Tommy Hilfiger" },
      { label: "Model Number", value: "TH1791718W / NCTH1791718" },
      { label: "Collection", value: "Bank" },
      { label: "Display Type", value: "Analog (Chronograph)" },
      { label: "Movement", value: "Quartz" },
      { label: "Case Shape", value: "Round" },
      { label: "Dial Colour", value: "Blue" },
      { label: "Band Colour", value: "Silver" },
      { label: "Strap Type", value: "Stainless Steel Bracelet" },
      { label: "Clasp Type", value: "Deployant Push Button Clasp With Buckle" },
      { label: "Water Resistance", value: "50 Metres" },
    ],
    variants: [
      {
        sku: "TOMMY-TH1791718W",
        label: "Blue Dial / Silver Stainless Steel",
        colorName: "Silver & Navy",
        colorHex: "#24406A",
        seedStock: 10,
      },
    ],
    published: true,
    featured: false,
    createdAt: "2026-11-27T22:06:00Z",
    isSampleCatalogueItem: false,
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

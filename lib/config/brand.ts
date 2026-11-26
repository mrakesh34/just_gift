/**
 * Centralized brand configuration for The Gifting Edit.
 * Update brand identity, placeholder legal details, and contact information here
 * before going live without modifying page components.
 */
export const brandConfig = {
  name: "The Gifting Edit",
  shortName: "TGE",
  tagline: "Thoughtful Objects & Curated Executive Gifting",
  description:
    "Curated executive gift boxes, fine leather goods, desk instruments, and personal accessories crafted for discerning Indian professionals and forward-thinking organisations.",
  market: {
    country: "India",
    countryCode: "IN",
    currency: "INR" as const,
    currencySymbol: "₹",
    locale: "en-IN",
  },
  contact: {
    supportEmail: "concierge@thegiftingedit.example",
    corporateEmail: "corporate@thegiftingedit.example",
    // Placeholder business number — replace with verified merchant support phone prior to launch
    phoneDisplay: "+91 80000 00000 (Placeholder)",
    whatsappDisplay: "+91 80000 00000 (Placeholder)",
    hours: "Monday to Saturday, 10:00 AM – 6:30 PM IST",
  },
  legal: {
    // Clearly marked placeholders — replace with registered legal entity & GSTIN before live sales
    entityName: "[Registered Legal Entity Name — Configure in lib/config/brand.ts]",
    gstin: "[GSTIN Placeholder — Configure Before Live Launch]",
    registeredAddress:
      "[Registered Studio & Dispatch Address, City, State, PIN — Configure Before Live Launch]",
    dispatchHub: "Mumbai / Bengaluru Fulfilment Desk (Configurable)",
    isSampleEntityPlaceholder: true,
  },
  shipping: {
    estimatedDispatchText: "Dispatched within 1–2 business days",
    estimatedMetroDelivery: "2–4 business days across major Indian metros",
    estimatedRestOfIndiaDelivery: "4–7 business days across serviceable Indian PIN codes",
    corporateLeadTime: "5–10 business days for custom-sleeved bulk corporate orders",
  },
  social: {
    instagramLabel: "@thegiftingedit (Placeholder)",
    linkedinLabel: "The Gifting Edit India (Placeholder)",
  },
  announcement:
    "Complimentary Pan-India Insured Delivery on orders above ₹2,500  ·  Signature Gift Presentation Included on Curated Kits",
} as const;

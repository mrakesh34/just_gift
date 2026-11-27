/**
 * Centralized brand configuration for Krishiv Enterprise.
 */
export const brandConfig = {
  name: "Krishiv Enterprise",
  shortName: "KE",
  tagline: "Thoughtful Objects & Curated Executive Gifting",
  description:
    "Curated executive gift boxes, timepieces, leather goods, and lifestyle accessories crafted for discerning Indian professionals and forward-thinking organisations.",
  market: {
    country: "India",
    countryCode: "IN",
    currency: "INR" as const,
    currencySymbol: "₹",
    locale: "en-IN",
  },
  contact: {
    supportEmail: "djdahibara@gmail.com",
    corporateEmail: "djdahibara@gmail.com",
    phoneDisplay: "+91 70084 43036",
    whatsappDisplay: "+91 70084 43036",
    hours: "Monday to Saturday, 10:00 AM – 6:30 PM IST",
  },
  legal: {
    entityName: "Krishiv Enterprise",
    ownerName: "Satyabrata Senapati",
    registeredAddress:
      "Raghunathpur, Jagatsinghapur, Odisha, PIN - 754132, India",
    dispatchHub: "Raghunathpur, Jagatsinghapur, Odisha (754132)",
    isSampleEntityPlaceholder: false,
  },
  shipping: {
    estimatedDispatchText: "Dispatched within 1–2 business days",
    estimatedMetroDelivery: "5–6 days across major Indian metros",
    estimatedRestOfIndiaDelivery: "5–6 days across serviceable Indian PIN codes",
    corporateLeadTime: "5–10 business days for custom-sleeved bulk corporate orders",
  },
  social: {
    instagramLabel: "@krishiventerprise",
    linkedinLabel: "Krishiv Enterprise India",
  },
  announcement:
    "Complimentary Pan-India Insured Delivery on orders above ₹2,500  ·  Signature Gift Presentation Included on Curated Kits",
} as const;

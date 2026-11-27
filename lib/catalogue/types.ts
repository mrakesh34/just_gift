export type ProductType = "single_product" | "gift_kit";

export type ProductCategory =
  | "Executive Gift Sets"
  | "Watches"
  | "Bags and Backpacks"
  | "Leather Wallets"
  | "Premium Office Accessories"
  | "Desk Essentials"
  | "Stationery"
  | "Travel Accessories"
  | "Personal Accessories"
  | "Corporate Gifts";

export type RecipientType = "him" | "her" | "unisex" | "corporate";

export type OccasionType =
  | "Executive Welcome"
  | "Work Anniversary"
  | "Client Appreciation"
  | "Diwali & Festive"
  | "Birthday"
  | "Milestone Celebration"
  | "Everyday Carry";

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

export interface ProductVariant {
  sku: string;
  label: string;
  colorName?: string;
  colorHex?: string;
  /** Illustrative seed quantity; runtime availability is fetched from the inventory store. */
  seedStock: number;
  image?: string;
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface GiftKitItem {
  name: string;
  detail: string;
  quantity: number;
  image?: string;
}

export interface GiftKitDetails {
  packaging: string;
  includedItems: GiftKitItem[];
  personalisationNote: string;
  giftMessageSupported: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  productType: ProductType;
  category: ProductCategory;
  subcategory: string;
  recipient: RecipientType[];
  occasions: OccasionType[];
  tags: string[];
  sku: string;
  /** Price in integer paise (100 paise = ₹1) */
  pricePaise: number;
  /** Original source listing price in integer paise for internal reference */
  sourcePricePaise?: number;
  /** Original source product URL for internal reference */
  sourceUrl?: string;
  /** Original price in integer paise ONLY when a genuine discount exists */
  compareAtPricePaise?: number;
  images: {
    src: string;
    alt: string;
  }[];
  highlights: string[];
  specifications: ProductSpecification[];
  variants: ProductVariant[];
  kitDetails?: GiftKitDetails;
  published: boolean;
  featured: boolean;
  createdAt: string;
  /** Marks sample catalogue entries for business verification before live sales */
  isSampleCatalogueItem?: boolean;
}

export interface CollectionDefinition {
  slug: string;
  title: string;
  eyebrow: string;
  description: string;
  editorialIntro: string;
  image: string;
  imageAlt: string;
  filter: {
    productType?: ProductType;
    categories?: ProductCategory[];
    recipient?: RecipientType;
    occasions?: OccasionType[];
    tags?: string[];
  };
}

import { COLLECTIONS, getCollectionBySlug } from "./collections";
import { PRODUCT_CATEGORIES, PRODUCT_OCCASIONS, SAMPLE_CATALOGUE } from "./products";
import type {
  CollectionDefinition,
  OccasionType,
  Product,
  ProductCategory,
  ProductType,
  ProductVariant,
  RecipientType,
} from "./types";

export * from "./types";
export { COLLECTIONS, getCollectionBySlug, PRODUCT_CATEGORIES, PRODUCT_OCCASIONS, SAMPLE_CATALOGUE };

export function getPublishedProducts(): Product[] {
  return SAMPLE_CATALOGUE.filter((product) => product.published);
}

export function hasSampleCatalogueItems(): boolean {
  return SAMPLE_CATALOGUE.some((product) => product.published && product.isSampleCatalogueItem);
}

export function getProductBySlug(slug: string): Product | undefined {
  return SAMPLE_CATALOGUE.find((product) => product.published && product.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return SAMPLE_CATALOGUE.find((product) => product.published && product.id === id);
}

export function findProductAndVariantBySku(sku: string): {
  product: Product;
  variant: ProductVariant;
} | null {
  for (const product of SAMPLE_CATALOGUE) {
    if (!product.published) continue;
    const variant = product.variants.find((v) => v.sku === sku);
    if (variant) {
      return { product, variant };
    }
  }
  return null;
}

export function getAllCatalogueSkus(): Array<{
  sku: string;
  productId: string;
  variantLabel: string;
  seedStock: number;
}> {
  const entries: Array<{
    sku: string;
    productId: string;
    variantLabel: string;
    seedStock: number;
  }> = [];

  for (const product of SAMPLE_CATALOGUE) {
    for (const variant of product.variants) {
      entries.push({
        sku: variant.sku,
        productId: product.id,
        variantLabel: variant.label,
        seedStock: variant.seedStock,
      });
    }
  }
  return entries;
}

export function filterProductsByCollection(collection: CollectionDefinition): Product[] {
  const { filter } = collection;
  return getPublishedProducts().filter((product) => {
    if (filter.productType && product.productType !== filter.productType) return false;
    if (filter.categories && !filter.categories.includes(product.category)) return false;
    if (filter.recipient && !product.recipient.includes(filter.recipient)) return false;
    if (
      filter.occasions &&
      !filter.occasions.some((occ) => product.occasions.includes(occ))
    ) {
      return false;
    }
    if (filter.tags && !filter.tags.some((tag) => product.tags.includes(tag))) return false;
    return true;
  });
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  return getPublishedProducts()
    .filter((candidate) => candidate.id !== product.id)
    .sort((a, b) => {
      const scoreA =
        (a.category === product.category ? 3 : 0) +
        (a.productType === product.productType ? 1 : 0);
      const scoreB =
        (b.category === product.category ? 3 : 0) +
        (b.productType === product.productType ? 1 : 0);
      return scoreB - scoreA;
    })
    .slice(0, limit);
}

export interface ProductFilterParams {
  q?: string;
  category?: string;
  type?: string;
  recipient?: string;
  occasion?: string;
  minPriceRupees?: number;
  maxPriceRupees?: number;
  availability?: "all" | "in_stock";
  sort?: "featured" | "price_asc" | "price_desc" | "newest" | "best_selling";
}

export function searchAndFilterCatalogue(
  products: Product[],
  params: ProductFilterParams,
  stockBySku: Record<string, { available: number; unitsSold: number }>
): Product[] {
  const q = params.q?.trim().toLowerCase() ?? "";

  const filtered = products.filter((product) => {
    if (q) {
      const haystack = [
        product.name,
        product.shortDescription,
        product.fullDescription,
        product.category,
        product.subcategory,
        ...product.tags,
        ...product.occasions,
        product.sku,
      ]
        .join(" ")
        .toLowerCase();

      if (!haystack.includes(q)) return false;
    }

    if (
      params.category &&
      params.category !== "all" &&
      product.category !== (params.category as ProductCategory)
    ) {
      return false;
    }

    if (
      params.type &&
      params.type !== "all" &&
      product.productType !== (params.type as ProductType)
    ) {
      return false;
    }

    if (
      params.recipient &&
      params.recipient !== "all" &&
      !product.recipient.includes(params.recipient as RecipientType)
    ) {
      return false;
    }

    if (
      params.occasion &&
      params.occasion !== "all" &&
      !product.occasions.includes(params.occasion as OccasionType)
    ) {
      return false;
    }

    if (
      typeof params.minPriceRupees === "number" &&
      Number.isFinite(params.minPriceRupees) &&
      product.pricePaise < params.minPriceRupees * 100
    ) {
      return false;
    }

    if (
      typeof params.maxPriceRupees === "number" &&
      Number.isFinite(params.maxPriceRupees) &&
      product.pricePaise > params.maxPriceRupees * 100
    ) {
      return false;
    }

    if (params.availability === "in_stock") {
      const totalAvailable = product.variants.reduce(
        (sum, v) => sum + (stockBySku[v.sku]?.available ?? v.seedStock),
        0
      );
      if (totalAvailable <= 0) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  const sort = params.sort ?? "featured";

  if (sort === "price_asc") {
    sorted.sort((a, b) => a.pricePaise - b.pricePaise);
  } else if (sort === "price_desc") {
    sorted.sort((a, b) => b.pricePaise - a.pricePaise);
  } else if (sort === "newest") {
    sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } else if (sort === "best_selling") {
    sorted.sort((a, b) => {
      const soldA = a.variants.reduce(
        (sum, v) => sum + (stockBySku[v.sku]?.unitsSold ?? 0),
        0
      );
      const soldB = b.variants.reduce(
        (sum, v) => sum + (stockBySku[v.sku]?.unitsSold ?? 0),
        0
      );
      if (soldB !== soldA) return soldB - soldA;
      return Number(b.featured) - Number(a.featured);
    });
  } else {
    sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
  }

  return sorted;
}

import { getAllCatalogueSkus } from "@/lib/catalogue";
import { getStoreRepository, type SkuInventorySnapshot } from "@/lib/database";

export async function getStorefrontInventoryMap(): Promise<
  Record<string, SkuInventorySnapshot>
> {
  const repo = getStoreRepository();
  const snapshot = await repo.getInventorySnapshot();

  // If Supabase is newly migrated without seed rows yet, fall back gracefully to 0
  // while keeping local-sandbox seeded cleanly.
  if (Object.keys(snapshot).length === 0 && repo.mode === "local-sandbox") {
    const fallback: Record<string, SkuInventorySnapshot> = {};
    for (const item of getAllCatalogueSkus()) {
      fallback[item.sku] = {
        sku: item.sku,
        productId: item.productId,
        variantLabel: item.variantLabel,
        stockQuantity: item.seedStock,
        reservedQuantity: 0,
        available: item.seedStock,
        unitsSold: 0,
      };
    }
    return fallback;
  }

  return snapshot;
}

export function computeProductTotalAvailable(
  skus: string[],
  inventoryMap: Record<string, SkuInventorySnapshot>
): number {
  return skus.reduce((sum, sku) => sum + (inventoryMap[sku]?.available ?? 0), 0);
}

export function getStockBadgeInfo(available: number): {
  status: "in_stock" | "low_stock" | "out_of_stock";
  label: string;
} {
  if (available <= 0) {
    return { status: "out_of_stock", label: "Currently Sold Out" };
  }
  if (available <= 4) {
    return { status: "low_stock", label: `Only ${available} left` };
  }
  return { status: "in_stock", label: "In Stock · Ready to Dispatch" };
}

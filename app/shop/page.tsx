import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { ShopCatalogueClient } from "@/components/shop/ShopCatalogueClient";
import { getPublishedProducts } from "@/lib/catalogue";
import { brandConfig } from "@/lib/config/brand";
import { getStorefrontInventoryMap } from "@/lib/inventory";

export const metadata: Metadata = {
  title: "Shop All — Curated Gift Kits & Individual Objects",
  description:
    "Browse curated executive gift sets, watches, leather briefcases, wallets, stationery, and corporate hampers across India.",
  alternates: {
    canonical: "/shop",
  },
};

async function ShopContent() {
  await connection();
  const products = getPublishedProducts();
  const inventoryMap = await getStorefrontInventoryMap();
  return <ShopCatalogueClient products={products} inventoryMap={inventoryMap} />;
}

export default function ShopPage() {
  return (
    <div className="bg-[#FAF8F4]">
      <section className="border-b border-[#E2DBD0] bg-[#F3EFE7]">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9A7B4F]">
            {brandConfig.name} · Complete Collection
          </p>
          <h1 className="mt-1.5 font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-[#1C1B19]">
            Shop All Products
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#59554E]">
            Browse watches, curated gift boxes, and accessories by category, occasion, and budget.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="aspect-[4/5] border border-[#E2DBD0] bg-[#F3EFE7] animate-pulse"
                />
              ))}
            </div>
          }
        >
          <ShopContent />
        </Suspense>
      </div>
    </div>
  );
}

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
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7B4F]">
            {brandConfig.name} · Complete Edit
          </p>
          <h1 className="mt-2 font-editorial text-4xl sm:text-5xl font-medium tracking-tight text-[#1C1B19]">
            Shop All Curations &amp; Objects
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#59554E]">
            Filter across curated gift boxes and individual accessories by category, recipient, occasion, INR budget, and real-time SKU availability.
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

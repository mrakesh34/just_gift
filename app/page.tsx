import { Suspense } from "react";
import { connection } from "next/server";
import {
  BrowseSectionsStrip,
  CategoryDirectorySection,
  CollectionsShowcase,
  CorporateGiftingBanner,
  DualCataloguesSection,
  FeaturedProductsSection,
  HeroSection,
  RecipientEditorialSplit,
  WhyShopAndStorySection,
} from "@/components/home/HomeSections";
import { getStorefrontInventoryMap } from "@/lib/inventory";

async function DynamicInventorySections() {
  await connection();
  const inventoryMap = await getStorefrontInventoryMap();
  return (
    <>
      <FeaturedProductsSection inventoryMap={inventoryMap} />
      <CollectionsShowcase />
      <CategoryDirectorySection />
      <DualCataloguesSection inventoryMap={inventoryMap} />
    </>
  );
}

function CatalogueSectionsSkeleton() {
  return (
    <section className="border-b border-[#E2DBD0] bg-[#FAF8F4]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-8 w-56 bg-[#EAE3D5] animate-pulse" />
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-square border border-[#E2DBD0] bg-[#F3EFE7] animate-pulse"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <BrowseSectionsStrip />
      <Suspense fallback={<CatalogueSectionsSkeleton />}>
        <DynamicInventorySections />
      </Suspense>
      <RecipientEditorialSplit />
      <CorporateGiftingBanner />
      <WhyShopAndStorySection />
    </>
  );
}

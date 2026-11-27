import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Building2,
  Compass,
  Gem,
  Gift,
  LampDesk,
  PackageCheck,
  PenTool,
  ShieldCheck,
  Truck,
  Wallet,
  Watch,
} from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import {
  COLLECTIONS,
  getPublishedProducts,
  PRODUCT_CATEGORIES,
} from "@/lib/catalogue";
import { brandConfig } from "@/lib/config/brand";
import type { SkuInventorySnapshot } from "@/lib/database";

export function HeroSection() {
  return (
    <section className="border-b border-[#E2DBD0] bg-[#FAF8F4]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-9">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Editorial Copy */}
          <div className="lg:col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9A7B4F]">
              Executive Gifting &amp; Lifestyle · India
            </p>
            <h1 className="mt-2.5 font-editorial text-2xl sm:text-3xl lg:text-4xl font-bold leading-[1.15] tracking-tight text-[#1C1B19]">
              Objects of Quiet Permanence, Curated to Be Given.
            </h1>
            <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#59554E]">
              Thoughtful executive gift boxes alongside individual timepieces, full-grain leather bags, and solid brass desk instruments crafted across India.
            </p>

            {/* Primary CTA + Secondary Navigation Option */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href="/collections/executive-gifting"
                className="inline-flex items-center gap-2 rounded-lg bg-[#243B31] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F4] hover:bg-[#1A2C24] transition-colors"
              >
                Explore Gift Kits
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/shop?type=single_product"
                className="inline-flex items-center gap-2 rounded-lg border border-[#1C1B19] bg-[#FFFFFF] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#1C1B19] hover:bg-[#F3EFE7] transition-colors"
              >
                Shop Individual Pieces
              </Link>
            </div>

            <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-[#E2DBD0] pt-4 text-xs">
              <div>
                <dt className="font-semibold uppercase tracking-[0.1em] text-[#1C1B19]">
                  Curated Kits
                </dt>
                <dd className="mt-0.5 text-[#59554E]">Presentation boxes</dd>
              </div>
              <div>
                <dt className="font-semibold uppercase tracking-[0.1em] text-[#1C1B19]">
                  Single Pieces
                </dt>
                <dd className="mt-0.5 text-[#59554E]">Watches &amp; carry</dd>
              </div>
              <div>
                <dt className="font-semibold uppercase tracking-[0.1em] text-[#1C1B19]">
                  Pan-India
                </dt>
                <dd className="mt-0.5 text-[#59554E]">Free shipping</dd>
              </div>
            </dl>
          </div>

          {/* Editorial Product Showcase */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#E2DBD0] bg-[#FFFFFF] shadow-xs">
              <Image
                src="/images/products/vcube-executive-desk-set-of-6-1.jpg"
                alt="Krishiv Enterprise 6-piece executive tan vegan leather desk gift set arranged on a walnut executive desk"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function BrowseSectionsStrip() {
  const sections = [
    { label: "Shop All", href: "/shop" },
    { label: "Watches", href: "/shop?category=Watches" },
    { label: "Gift Kits", href: "/collections/executive-gifting" },
    { label: "For Him", href: "/collections/gifts-for-him" },
    { label: "For Her", href: "/collections/gifts-for-her" },
    { label: "Corporate", href: "/collections/corporate-gifting" },
  ];

  return (
    <section
      aria-label="Browse Storefront Sections"
      className="border-b border-[#E2DBD0] bg-[#FFFFFF]"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9A7B4F]">
          Browse Sections
        </span>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {sections.map((section) => (
            <Link
              key={section.href}
              href={section.href}
              className="border border-[#E2DBD0] bg-[#FAF8F4] px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.12em] text-[#1C1B19] hover:border-[#243B31] hover:bg-[#243B31] hover:text-[#FAF8F4] transition-colors"
            >
              {section.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CollectionsShowcase() {
  return (
    <section className="border-b border-[#E2DBD0] bg-[#F3EFE7]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9A7B4F]">
              Curated Departments
            </p>
            <h2 className="mt-1 font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-[#1C1B19]">
              Shop by Collection
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#243B31] hover:underline"
          >
            View Complete Catalogue
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {COLLECTIONS.map((col) => {
            const isFullScene =
              col.slug === "executive-gifting" || col.slug === "corporate-gifting";
            return (
              <Link
                key={col.slug}
                href={`/collections/${col.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#E2DBD0] bg-[#FAF8F4] shadow-xs transition-all hover:border-[#243B31] hover:shadow-md"
              >
                <div
                  className={`relative aspect-[4/3] w-full overflow-hidden ${
                    isFullScene ? "bg-[#EAE3D5]" : "bg-[#FFFFFF]"
                  }`}
                >
                  <Image
                    src={col.image}
                    alt={col.imageAlt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className={`${
                      isFullScene ? "object-cover" : "object-contain p-4"
                    } transition-transform duration-500 group-hover:scale-[1.03]`}
                  />
                </div>
              <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9A7B4F]">
                    {col.eyebrow}
                  </p>
                  <h3 className="mt-1 font-editorial text-lg font-semibold text-[#1C1B19] group-hover:text-[#243B31]">
                    {col.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#59554E]">
                    {col.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#243B31]">
                  Explore Collection
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function FeaturedProductsSection({
  inventoryMap,
}: {
  inventoryMap: Record<string, SkuInventorySnapshot>;
}) {
  const products = getPublishedProducts();
  const totalSold = Object.values(inventoryMap).reduce(
    (sum, s) => sum + s.unitsSold,
    0
  );

  const sortedProducts =
    totalSold > 0
      ? [...products].sort((a, b) => {
          const soldA = a.variants.reduce(
            (s, v) => s + (inventoryMap[v.sku]?.unitsSold ?? 0),
            0
          );
          const soldB = b.variants.reduce(
            (s, v) => s + (inventoryMap[v.sku]?.unitsSold ?? 0),
            0
          );
          return soldB - soldA;
        })
      : products;

  const displayed = sortedProducts.slice(0, 10);
  const hasMoreProducts = sortedProducts.length > 10;

  return (
    <section className="border-b border-[#E2DBD0] bg-[#FAF8F4]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9A7B4F]">
              {totalSold > 0 ? "Customer Favourites" : "Signature Selections"}
            </p>
            <h2 className="mt-1 font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-[#1C1B19]">
              {totalSold > 0 ? "Most Ordered Pieces" : "Featured Products"}
            </h2>
          </div>
          <Link
            href={hasMoreProducts ? "/shop?page=2" : "/shop"}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#243B31] hover:underline"
          >
            {hasMoreProducts ? "More Products" : "Shop All Pieces"}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div
          className={`mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 ${
            displayed.length === 3
              ? "lg:grid-cols-3"
              : displayed.length >= 5
                ? "lg:grid-cols-4 xl:grid-cols-5"
                : "lg:grid-cols-4"
          }`}
        >
          {displayed.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              inventoryMap={inventoryMap}
            />
          ))}
        </div>

        {hasMoreProducts && (
          <div className="mt-7 flex justify-center">
            <Link
              href="/shop?page=2"
              className="inline-flex items-center gap-2 rounded-lg border border-[#243B31] bg-[#FFFFFF] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#243B31] hover:bg-[#243B31] hover:text-[#FAF8F4] transition-colors"
            >
              View More Products ({sortedProducts.length - displayed.length} more)
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

const CATEGORY_MEDIA: Record<
  (typeof PRODUCT_CATEGORIES)[number],
  { image?: string; alt?: string; subtitle: string; fit?: "cover" | "contain" }
> = {
  "Executive Gift Sets": {
    image: "/images/products/vcube-executive-desk-set-of-6-1.jpg",
    alt: "V-CUBE DESIGNS Executive Vegan Leather Desk Gift Set of 6 in Tan",
    subtitle: "Rigid Presentation Suites",
    fit: "cover",
  },
  Watches: {
    image: "/images/products/tommy-hilfiger-skeletal-dial-leather-b0f1mvj9sp-1.jpg",
    alt: "Tommy Hilfiger Rose Gold & Navy Skeletal Dial Leather Watch",
    subtitle: "Quartz & Multifunction",
    fit: "contain",
  },
  "Bags and Backpacks": {
    image: "/images/products/hyatt-leather-office-bag-16l-1.jpg",
    alt: "HYATT Genuine Leather 16L Executive Office Briefcase",
    subtitle: "Briefcases & Commuter Carry",
    fit: "contain",
  },
  "Leather Wallets": {
    image: "/images/products/scarters-slim-trifold-wallet-men-1.jpg",
    alt: "Scarters Slim Vertical Trifold RFID Leather Wallet in Deep Blue",
    subtitle: "Slim Bifolds & Cardholders",
    fit: "contain",
  },
  "Premium Office Accessories": {
    image: "/images/products/dailyobjects-bar-desk-organizer-1.jpg",
    alt: "DailyObjects Bar Modular Aluminium Desk Organizer Set in Slate",
    subtitle: "Padfolios & Desk Organization",
    fit: "contain",
  },
  "Desk Essentials": {
    image: "/images/products/vcube-leather-5-comp-desk-organizer-1.jpg",
    alt: "V-CUBE DESIGNS 5-Compartment Vegan Leather Desk Organizer in Tan",
    subtitle: "Mats & Desk Organizers",
    fit: "contain",
  },
  Stationery: {
    image: "/images/products/sheaffer-300-9312-pen-cardholder-set-1.jpg",
    alt: "Sheaffer Gift 300 9312 Glossy Black Ballpoint Pen and Business Card Holder in presentation box",
    subtitle: "Archival Journals & Pens",
    fit: "contain",
  },
  "Travel Accessories": {
    image: "/images/products/spigen-rfid-passport-travel-wallet-1.jpg",
    alt: "Spigen RFID Blocking Passport Holder & Travel Wallet in Military Green",
    subtitle: "Watch Rolls & Passport Sleeves",
    fit: "contain",
  },
  "Personal Accessories": {
    subtitle: "Cufflinks, Ties & Belts",
  },
  "Corporate Gifts": {
    image: "/images/categories/corporate-gifts.jpg",
    alt: "Matching forest-green corporate presentation gift boxes tied with linen belly-bands",
    subtitle: "Bulk Onboarding Suites",
    fit: "cover",
  },
};

function CategoryFallbackIcon({
  category,
}: {
  category: (typeof PRODUCT_CATEGORIES)[number];
}) {
  const props = { className: "h-7 w-7 text-[#243B31]/80", strokeWidth: 1.4 };
  switch (category) {
    case "Leather Wallets":
      return <Wallet {...props} />;
    case "Premium Office Accessories":
      return <PackageCheck {...props} />;
    case "Desk Essentials":
      return <LampDesk {...props} />;
    case "Stationery":
      return <PenTool {...props} />;
    case "Travel Accessories":
      return <Compass {...props} />;
    case "Personal Accessories":
      return <Gem {...props} />;
    case "Watches":
      return <Watch {...props} />;
    default:
      return <Gift {...props} />;
  }
}

export function CategoryDirectorySection() {
  return (
    <section className="border-b border-[#E2DBD0] bg-[#FFFFFF]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9A7B4F]">
            Ten Disciplines
          </p>
          <h2 className="mt-2 font-editorial text-3xl sm:text-4xl font-medium tracking-tight text-[#1C1B19]">
            Shop by Category
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {PRODUCT_CATEGORIES.map((category, idx) => {
            const media = CATEGORY_MEDIA[category];
            return (
              <Link
                key={category}
                href={`/shop?category=${encodeURIComponent(category)}`}
                className="group flex flex-col overflow-hidden border border-[#E2DBD0] bg-[#FAF8F4] hover:border-[#243B31] transition-colors"
              >
                <div
                  className={`relative aspect-[4/3] w-full overflow-hidden border-b border-[#E2DBD0] ${
                    media.image && media.fit === "contain"
                      ? "bg-[#FFFFFF]"
                      : "bg-[#F3EFE7]"
                  }`}
                >
                  {media.image ? (
                    <Image
                      src={media.image}
                      alt={media.alt ?? category}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                      className={`${
                        media.fit === "contain"
                          ? "object-contain p-3"
                          : "object-cover"
                      } transition-transform duration-500 group-hover:scale-[1.04]`}
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_top,_#FAF8F4_0%,_#EAE3D5_100%)] p-4">
                      <div className="flex h-14 w-14 items-center justify-center border border-[#9A7B4F]/35 bg-[#FAF8F4]/90 shadow-xs">
                        <CategoryFallbackIcon category={category} />
                      </div>
                      <span className="mt-2.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#787268] text-center">
                        {media.subtitle}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-[#9A7B4F]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#9A7B4F] opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </div>
                  <div className="mt-2">
                    <h3 className="font-editorial text-lg font-medium leading-snug text-[#1C1B19] group-hover:text-[#243B31]">
                      {category}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-[#59554E]">
                      {media.subtitle}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function DualCataloguesSection({
  inventoryMap,
}: {
  inventoryMap: Record<string, SkuInventorySnapshot>;
}) {
  const products = getPublishedProducts();
  const giftKits = products.filter((p) => p.productType === "gift_kit").slice(0, 4);
  const singlePieces = products
    .filter((p) => p.productType === "single_product")
    .slice(0, 4);

  return (
    <>
      {/* Curated Gift Sets */}
      {giftKits.length > 0 && (
        <section className="border-b border-[#E2DBD0] bg-[#F3EFE7]">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#243B31]">
                  Ready-to-Present Boxes
                </p>
                <h2 className="mt-2 font-editorial text-3xl sm:text-4xl font-medium tracking-tight text-[#1C1B19]">
                  Executive Gifting Ensembles
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-[#59554E]">
                  Multi-piece gift suites housed inside rigid linen-wrapped presentation boxes with complimentary gift card printing.
                </p>
              </div>
              <Link
                href="/collections/executive-gifting"
                className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#243B31] hover:underline"
              >
                View All Gift Kits
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div
              className={`mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 ${
                giftKits.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"
              }`}
            >
              {giftKits.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  inventoryMap={inventoryMap}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Individual Collector Pieces */}
      {singlePieces.length > 0 && (
        <section className="border-b border-[#E2DBD0] bg-[#FAF8F4]">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9A7B4F]">
                  Personal Carry &amp; Workspace
                </p>
                <h2 className="mt-2 font-editorial text-3xl sm:text-4xl font-medium tracking-tight text-[#1C1B19]">
                  Individual Collector Objects
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-[#59554E]">
                  Curated collector pieces available individually for personal use or bespoke gifting.
                </p>
              </div>
              <Link
                href="/shop?type=single_product"
                className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#243B31] hover:underline"
              >
                Browse Individual Pieces
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div
              className={`mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 ${
                singlePieces.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"
              }`}
            >
              {singlePieces.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  inventoryMap={inventoryMap}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

export function RecipientEditorialSplit() {
  return (
    <section className="border-b border-[#E2DBD0] bg-[#FFFFFF]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <Link
            href="/collections/gifts-for-him"
            className="group border border-[#E2DBD0] bg-[#FAF8F4] hover:border-[#243B31] transition-colors"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FFFFFF]">
              <Image
                src="/images/products/titan-workwear-hunter-green-leather-nt1802nl02-1.jpg"
                alt="Titan Workwear Quartz Analog Hunter Green Dial Leather Watch for Men"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-contain p-5 transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-6 sm:p-8">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9A7B4F]">
                Recipient Edit · 01
              </p>
              <h3 className="mt-1.5 font-editorial text-3xl font-medium text-[#1C1B19]">
                Gifts for Him
              </h3>
              <p className="mt-2 text-sm text-[#59554E]">
                Heritage chronographs, slim full-grain bifolds, travel watch rolls, and tailored desk hardware.
              </p>
              <span className="mt-4 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[#243B31]">
                Explore Gifts for Him
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>

          <Link
            href="/collections/gifts-for-her"
            className="group border border-[#E2DBD0] bg-[#FAF8F4] hover:border-[#243B31] transition-colors"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FFFFFF]">
              <Image
                src="/images/products/titan-raga-grace-mother-of-pearl-women-1.jpg"
                alt="Titan Raga Grace Mother of Pearl Dial Rose Gold Watch for Women"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-contain p-5 transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-6 sm:p-8">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9A7B4F]">
                Recipient Edit · 02
              </p>
              <h3 className="mt-1.5 font-editorial text-3xl font-medium text-[#1C1B19]">
                Gifts for Her
              </h3>
              <p className="mt-2 text-sm text-[#59554E]">
                Slim 38mm dress editions, structured leather work totes, zip organisers, and archival journals.
              </p>
              <span className="mt-4 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[#243B31]">
                Explore Gifts for Her
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}

export function CorporateGiftingBanner() {
  return (
    <section className="border-b border-[#E2DBD0] bg-[#243B31] text-[#FAF8F4]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D8C7A8]">
              <Building2 className="h-3.5 w-3.5" />
              <span>Corporate &amp; HR Gifting</span>
            </div>
            <h2 className="mt-2 font-editorial text-2xl sm:text-3xl font-semibold leading-[1.2] tracking-tight">
              Welcome Kits &amp; Leadership Hampers Without Disposable Swag.
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#E2DBD0]">
              Designed for Indian founders, HR teams, and client partners. Order individual corporate kits directly online, or coordinate Pan-India multi-address dispatches and custom belly-band sleeves through our Corporate Desk.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/collections/corporate-gifting"
                className="inline-flex items-center gap-2 bg-[#FAF8F4] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#1C1B19] hover:bg-[#EAE3D5] transition-colors"
              >
                Explore Corporate Suites
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact?type=corporate_gifting"
                className="inline-flex items-center gap-2 border border-[#FAF8F4]/50 px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF8F4] hover:border-[#FAF8F4] transition-colors"
              >
                Request Bulk Quote
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#FAF8F4]/20">
              <Image
                src="/images/categories/corporate-gifts.jpg"
                alt="Corporate employee onboarding gift boxes and desk essentials prepared for dispatch"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function WhyShopAndStorySection() {
  const pillars = [
    {
      icon: Gift,
      title: "Presentation-First Craft",
      text: "Every curated kit ships in rigid linen-wrapped board with zero plastic foam—ready for immediate handover.",
    },
    {
      icon: ShieldCheck,
      title: "Flexible & Secure Payments",
      text: "Pay online via UPI, Cards, and NetBanking or choose Cash on Delivery (COD) across India.",
    },
    {
      icon: Truck,
      title: "Insured Pan-India Dispatch",
      text: `Complimentary insured shipping on every order. ${brandConfig.shipping.estimatedMetroDelivery}.`,
    },
    {
      icon: PackageCheck,
      title: "Curated & Quality Checked",
      text: "Every object is inspected before dispatch and backed by responsive client care across India.",
    },
  ];

  return (
    <>
      <section className="border-b border-[#E2DBD0] bg-[#FAF8F4]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9A7B4F]">
            The Standard
          </p>
          <h2 className="mt-2 font-editorial text-3xl sm:text-4xl font-medium text-[#1C1B19]">
            Why {brandConfig.name}
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="border border-[#E2DBD0] bg-[#FFFFFF] p-6"
                >
                  <Icon className="h-5 w-5 text-[#243B31]" strokeWidth={1.6} />
                  <h3 className="mt-4 font-editorial text-xl font-medium text-[#1C1B19]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#59554E]">
                    {pillar.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Storytelling */}
      <section className="border-b border-[#E2DBD0] bg-[#F3EFE7]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#E2DBD0] bg-[#FFFFFF]">
                <Image
                  src="/images/products/dailyobjects-vegan-leather-desk-mat-1.jpg"
                  alt="Vegan leather desk mat arranged with minimalist laptop, notebook, and desk essentials"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-contain p-4"
                />
              </div>
            </div>
            <div className="lg:col-span-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9A7B4F]">
                Our Philosophy
              </p>
              <h2 className="mt-2 font-editorial text-3xl sm:text-4xl font-medium text-[#1C1B19]">
                Fewer Things, Better Made, Thoughtfully Paired.
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#59554E]">
                Most executive gifts are forgotten inside desk drawers within a week. We set out to curate quiet, tactile essentials—vegetable-tanned leathers, solid turned brass, archival paper, and balanced timepieces—that recipients genuinely keep on their desks and carry on flights for years.
              </p>
              <Link
                href="/about"
                className="mt-6 inline-flex items-center gap-2 border border-[#1C1B19] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#1C1B19] hover:bg-[#FAF8F4] transition-colors"
              >
                Read Our Story
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

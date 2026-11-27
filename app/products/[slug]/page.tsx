import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductDetailClient } from "@/components/products/ProductDetailClient";
import {
  getProductBySlug,
  getPublishedProducts,
  getRelatedProducts,
} from "@/lib/catalogue";
import { brandConfig } from "@/lib/config/brand";
import { getSiteUrl } from "@/lib/config/env";
import { getStorefrontInventoryMap } from "@/lib/inventory";
import { paiseToRupeesNumber } from "@/lib/utilities/currency";
import { getExpectedDeliveryRange } from "@/lib/utilities/delivery";

export function generateStaticParams() {
  return getPublishedProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };

  return {
    title: product.name,
    description: product.shortDescription,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: `${product.name} | ${brandConfig.name}`,
      description: product.shortDescription,
      images: product.images.map((img) => ({
        url: img.src,
        alt: img.alt,
      })),
    },
  };
}

async function ProductLiveSection({ slug }: { slug: string }) {
  await connection();
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const inventoryMap = await getStorefrontInventoryMap();
  const related = getRelatedProducts(product, 4);
  const totalAvailable = product.variants.reduce(
    (sum, v) => sum + (inventoryMap[v.sku]?.available ?? v.seedStock),
    0
  );

  const siteUrl = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    sku: product.sku,
    image: product.images.map((i) => `${siteUrl}${i.src}`),
    brand: {
      "@type": "Brand",
      name: brandConfig.name,
    },
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/products/${product.slug}`,
      priceCurrency: "INR",
      price: paiseToRupeesNumber(product.pricePaise),
      availability:
        totalAvailable > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <ProductDetailClient
        product={product}
        inventoryMap={inventoryMap}
        expectedDeliveryLabel={getExpectedDeliveryRange().label}
      />

      {related.length > 0 && (
        <section className="mt-16 border-t border-[#E2DBD0] pt-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9A7B4F]">
            Thoughtful Pairings
          </p>
          <h2 className="mt-2 font-editorial text-3xl font-medium text-[#1C1B19]">
            You May Also Consider
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                inventoryMap={inventoryMap}
              />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-xs text-[#59554E]">
        <Link href="/" className="hover:text-[#1C1B19]">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[#1C1B19]">
          Shop
        </Link>
        <span>/</span>
        <Link
          href={`/shop?category=${encodeURIComponent(product.category)}`}
          className="hover:text-[#1C1B19]"
        >
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-[#1C1B19]">{product.name}</span>
      </nav>

      <Suspense
        fallback={
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 aspect-[4/5] bg-[#F3EFE7] border border-[#E2DBD0] animate-pulse" />
            <div className="lg:col-span-5 h-96 bg-[#F3EFE7] border border-[#E2DBD0] animate-pulse" />
          </div>
        }
      >
        <ProductLiveSection slug={slug} />
      </Suspense>
    </>
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="bg-[#FAF8F4]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <Suspense
          fallback={
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7 aspect-[4/5] bg-[#F3EFE7] border border-[#E2DBD0] animate-pulse" />
              <div className="lg:col-span-5 h-96 bg-[#F3EFE7] border border-[#E2DBD0] animate-pulse" />
            </div>
          }
        >
          <ProductDetailContent params={params} />
        </Suspense>
      </div>
    </div>
  );
}

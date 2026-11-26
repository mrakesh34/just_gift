import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import {
  COLLECTIONS,
  filterProductsByCollection,
  getCollectionBySlug,
} from "@/lib/catalogue";
import { getStorefrontInventoryMap } from "@/lib/inventory";

export function generateStaticParams() {
  return COLLECTIONS.map((col) => ({ slug: col.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const collection = getCollectionBySlug(slug);
  if (!collection) {
    return { title: "Collection Not Found" };
  }
  return {
    title: collection.title,
    description: collection.description,
    alternates: { canonical: `/collections/${collection.slug}` },
    openGraph: {
      title: collection.title,
      description: collection.description,
      images: [{ url: collection.image, alt: collection.imageAlt }],
    },
  };
}

async function CollectionProductsGrid({ slug }: { slug: string }) {
  await connection();
  const collection = getCollectionBySlug(slug);
  if (!collection) notFound();

  const [products, inventoryMap] = await Promise.all([
    Promise.resolve(filterProductsByCollection(collection)),
    getStorefrontInventoryMap(),
  ]);

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          inventoryMap={inventoryMap}
        />
      ))}
    </div>
  );
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const collection = getCollectionBySlug(slug);
  if (!collection) {
    notFound();
  }

  const count = filterProductsByCollection(collection).length;

  return (
    <div className="bg-[#FAF8F4]">
      {/* Collection Hero Banner */}
      <section className="border-b border-[#E2DBD0] bg-[#F3EFE7]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[#59554E]">
            <Link href="/" className="hover:text-[#1C1B19]">
              Home
            </Link>
            <span className="mx-2">/</span>
            <Link href="/shop" className="hover:text-[#1C1B19]">
              Shop
            </Link>
            <span className="mx-2">/</span>
            <span className="text-[#1C1B19]">{collection.title}</span>
          </nav>

          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7B4F]">
                {collection.eyebrow}
              </p>
              <h1 className="mt-2 font-editorial text-4xl sm:text-5xl font-medium tracking-tight text-[#1C1B19]">
                {collection.title}
              </h1>
              <p className="mt-3 text-base leading-relaxed text-[#1C1B19]">
                {collection.description}
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#59554E]">
                {collection.editorialIntro}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-4 text-xs">
                <span className="border border-[#C9BFB0] bg-[#FAF8F4] px-3 py-1.5 font-medium tabular-nums text-[#1C1B19]">
                  {count} Curated Pieces
                </span>
                {collection.slug === "corporate-gifting" && (
                  <Link
                    href="/contact?type=corporate_gifting"
                    className="inline-flex items-center gap-1.5 font-medium uppercase tracking-[0.14em] text-[#243B31] hover:underline"
                  >
                    Inquire for Bulk / Custom Sleeves
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#E2DBD0] bg-[#EAE3D5]">
                <Image
                  src={collection.image}
                  alt={collection.imageAlt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Collection Product Grid */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[4/5] border border-[#E2DBD0] bg-[#F3EFE7] animate-pulse"
                />
              ))}
            </div>
          }
        >
          <CollectionProductsGrid slug={slug} />
        </Suspense>
      </section>
    </div>
  );
}

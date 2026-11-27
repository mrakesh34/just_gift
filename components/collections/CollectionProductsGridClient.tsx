"use client";

import React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ProductCard } from "@/components/products/ProductCard";
import { PaginationControls } from "@/components/products/PaginationControls";
import type { Product } from "@/lib/catalogue";
import type { SkuInventorySnapshot } from "@/lib/database";

const PAGE_SIZE = 10;

interface CollectionProductsGridClientProps {
  products: Product[];
  inventoryMap: Record<string, SkuInventorySnapshot>;
}

export function CollectionProductsGridClient({
  products,
  inventoryMap,
}: CollectionProductsGridClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const totalPages = Math.max(1, Math.ceil(products.length / PAGE_SIZE));
  const rawPage = Number.parseInt(searchParams.get("page") ?? "1", 10);
  const currentPage = Number.isFinite(rawPage)
    ? Math.max(1, Math.min(totalPages, rawPage))
    : 1;

  const pageItems = products.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handlePageChange = (page: number) => {
    const next = new URLSearchParams(searchParams.toString());
    if (page <= 1) {
      next.delete("page");
    } else {
      next.set("page", String(page));
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: true });
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {pageItems.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            inventoryMap={inventoryMap}
          />
        ))}
      </div>

      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={products.length}
        pageSize={PAGE_SIZE}
        onPageChange={handlePageChange}
      />
    </>
  );
}

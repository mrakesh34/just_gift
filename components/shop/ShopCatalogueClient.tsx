"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { PaginationControls } from "@/components/products/PaginationControls";
import { ProductCard } from "@/components/products/ProductCard";
import {
  PRODUCT_CATEGORIES,
  PRODUCT_OCCASIONS,
  searchAndFilterCatalogue,
  type Product,
} from "@/lib/catalogue";
import type { SkuInventorySnapshot } from "@/lib/database";

interface ShopCatalogueClientProps {
  products: Product[];
  inventoryMap: Record<string, SkuInventorySnapshot>;
}

const PAGE_SIZE = 10;

const PRICE_BUCKETS = [
  { id: "all", label: "All Prices" },
  { id: "under-3000", label: "Under ₹3,000", max: 3000 },
  { id: "3000-7500", label: "₹3,000 – ₹7,500", min: 3000, max: 7500 },
  { id: "7500-plus", label: "₹7,500 & Above", min: 7500 },
];

export function ShopCatalogueClient({
  products,
  inventoryMap,
}: ShopCatalogueClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const q = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "all";
  const type = searchParams.get("type") ?? "all";
  const recipient = searchParams.get("recipient") ?? "all";
  const occasion = searchParams.get("occasion") ?? "all";
  const priceBucket = searchParams.get("price") ?? "all";
  const availability =
    searchParams.get("availability") === "in_stock" ? "in_stock" : "all";
  const sort = (searchParams.get("sort") ?? "featured") as
    | "featured"
    | "price_asc"
    | "price_desc"
    | "newest"
    | "best_selling";

  const updateQueryParam = (updates: Record<string, string | null>, resetPage = true) => {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, val] of Object.entries(updates)) {
      if (!val || val === "all") {
        next.delete(key);
      } else {
        next.set(key, val);
      }
    }
    if (resetPage && !("page" in updates)) {
      next.delete("page");
    }
    const qs = next.toString();
    router.replace(qs ? `/shop?${qs}` : "/shop", { scroll: false });
  };

  const resetAllFilters = () => {
    router.replace("/shop", { scroll: false });
  };

  const totalUnitsSoldAcrossStore = useMemo(
    () => Object.values(inventoryMap).reduce((sum, s) => sum + s.unitsSold, 0),
    [inventoryMap]
  );

  const selectedPriceObj = PRICE_BUCKETS.find((b) => b.id === priceBucket);

  const filteredProducts = useMemo(() => {
    const stockLookup: Record<string, { available: number; unitsSold: number }> = {};
    for (const [sku, snap] of Object.entries(inventoryMap)) {
      stockLookup[sku] = {
        available: snap.available,
        unitsSold: snap.unitsSold,
      };
    }

    return searchAndFilterCatalogue(
      products,
      {
        q,
        category,
        type,
        recipient,
        occasion,
        minPriceRupees: selectedPriceObj?.min,
        maxPriceRupees: selectedPriceObj?.max,
        availability,
        sort,
      },
      stockLookup
    );
  }, [
    products,
    inventoryMap,
    q,
    category,
    type,
    recipient,
    occasion,
    selectedPriceObj,
    availability,
    sort,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const rawPage = Number.parseInt(searchParams.get("page") ?? "1", 10);
  const currentPage = Number.isFinite(rawPage)
    ? Math.max(1, Math.min(totalPages, rawPage))
    : 1;
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handlePageChange = (page: number) => {
    updateQueryParam({ page: page <= 1 ? null : String(page) }, false);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const activeFilterCount = [
    q.trim() !== "",
    category !== "all",
    type !== "all",
    recipient !== "all",
    occasion !== "all",
    priceBucket !== "all",
    availability !== "all",
  ].filter(Boolean).length;

  const FilterControls = (
    <div className="space-y-6 text-sm">
      {/* Search inside catalogue */}
      <div>
        <label
          htmlFor="shop-search-input"
          className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1C1B19]"
        >
          Search Catalogue
        </label>
        <input
          id="shop-search-input"
          type="search"
          value={q}
          onChange={(e) => updateQueryParam({ q: e.target.value || null })}
          placeholder="Search watches, gifts..."
          className="mt-2 w-full border border-[#C9BFB0] bg-[#FFFFFF] px-3 py-2 text-sm text-[#1C1B19] placeholder:text-[#787268] focus:border-[#243B31] focus:outline-none"
        />
      </div>

      {/* Product Type */}
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1C1B19]">
          Format
        </p>
        <div className="mt-2.5 flex flex-col gap-1.5">
          {[
            { id: "all", label: "All Formats" },
            { id: "gift_kit", label: "Curated Gift Kits" },
            { id: "single_product", label: "Individual Objects" },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => updateQueryParam({ type: opt.id })}
              className={`text-left px-2.5 py-1.5 text-xs transition-colors ${
                type === opt.id
                  ? "bg-[#243B31] font-medium text-[#FAF8F4]"
                  : "text-[#59554E] hover:bg-[#F3EFE7] hover:text-[#1C1B19]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category */}
      <div>
        <label
          htmlFor="filter-category"
          className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1C1B19]"
        >
          Category
        </label>
        <select
          id="filter-category"
          value={category}
          onChange={(e) => updateQueryParam({ category: e.target.value })}
          className="mt-2 w-full border border-[#C9BFB0] bg-[#FFFFFF] px-3 py-2 text-xs text-[#1C1B19] focus:border-[#243B31] focus:outline-none"
        >
          <option value="all">All Categories (10)</option>
          {PRODUCT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Recipient */}
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1C1B19]">
          Recipient
        </p>
        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          {[
            { id: "all", label: "All" },
            { id: "him", label: "For Him" },
            { id: "her", label: "For Her" },
            { id: "unisex", label: "Unisex" },
            { id: "corporate", label: "Corporate" },
          ].map((rec) => (
            <button
              key={rec.id}
              type="button"
              onClick={() => updateQueryParam({ recipient: rec.id })}
              className={`border px-2.5 py-1.5 text-xs transition-colors ${
                recipient === rec.id
                  ? "border-[#243B31] bg-[#243B31] text-[#FAF8F4]"
                  : "border-[#E2DBD0] bg-[#FFFFFF] text-[#59554E] hover:border-[#1C1B19]"
              }`}
            >
              {rec.label}
            </button>
          ))}
        </div>
      </div>

      {/* Occasion */}
      <div>
        <label
          htmlFor="filter-occasion"
          className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1C1B19]"
        >
          Occasion
        </label>
        <select
          id="filter-occasion"
          value={occasion}
          onChange={(e) => updateQueryParam({ occasion: e.target.value })}
          className="mt-2 w-full border border-[#C9BFB0] bg-[#FFFFFF] px-3 py-2 text-xs text-[#1C1B19] focus:border-[#243B31] focus:outline-none"
        >
          <option value="all">Any Occasion</option>
          {PRODUCT_OCCASIONS.map((occ) => (
            <option key={occ} value={occ}>
              {occ}
            </option>
          ))}
        </select>
      </div>

      {/* Price */}
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1C1B19]">
          Price Range (INR)
        </p>
        <div className="mt-2.5 flex flex-col gap-1.5">
          {PRICE_BUCKETS.map((bucket) => (
            <button
              key={bucket.id}
              type="button"
              onClick={() => updateQueryParam({ price: bucket.id })}
              className={`text-left px-2.5 py-1.5 text-xs transition-colors ${
                priceBucket === bucket.id
                  ? "bg-[#243B31] font-medium text-[#FAF8F4]"
                  : "text-[#59554E] hover:bg-[#F3EFE7] hover:text-[#1C1B19]"
              }`}
            >
              {bucket.label}
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <label className="flex items-center gap-2.5 cursor-pointer border-t border-[#E2DBD0] pt-4">
        <input
          type="checkbox"
          checked={availability === "in_stock"}
          onChange={(e) =>
            updateQueryParam({
              availability: e.target.checked ? "in_stock" : null,
            })
          }
          className="h-4 w-4 accent-[#243B31]"
        />
        <span className="text-xs font-medium text-[#1C1B19]">
          Show in-stock pieces only
        </span>
      </label>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetAllFilters}
          className="w-full border border-[#1C1B19] py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#1C1B19] hover:bg-[#F3EFE7]"
        >
          Reset All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="lg:grid lg:grid-cols-12 lg:gap-10">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Catalogue Filters"
        className="hidden lg:block lg:col-span-3 border-r border-[#E2DBD0] pr-8"
      >
        {FilterControls}
      </aside>

      {/* Main Grid Area */}
      <div className="lg:col-span-9">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2DBD0] pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex items-center gap-2 border border-[#1C1B19] px-3.5 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#1C1B19] lg:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
            </button>

            <p className="text-xs text-[#59554E] tabular-nums">
              Showing{" "}
              <span className="font-semibold text-[#1C1B19]">
                {filteredProducts.length}
              </span>{" "}
              {filteredProducts.length === 1 ? "piece" : "pieces"}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <label
              htmlFor="shop-sort"
              className="text-[11px] uppercase tracking-[0.14em] text-[#59554E]"
            >
              Sort
            </label>
            <select
              id="shop-sort"
              value={sort}
              onChange={(e) => updateQueryParam({ sort: e.target.value })}
              className="border border-[#C9BFB0] bg-[#FFFFFF] px-3 py-2 text-xs text-[#1C1B19] focus:border-[#243B31] focus:outline-none"
            >
              <option value="featured">Featured Edits</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="newest">Newest Additions</option>
              <option value="best_selling">
                {totalUnitsSoldAcrossStore > 0
                  ? "Best Sellers (Order Data)"
                  : "Best Sellers (Defaults to Featured)"}
              </option>
            </select>
          </div>
        </div>

        {sort === "best_selling" && totalUnitsSoldAcrossStore === 0 && (
          <p className="mt-3 border border-[#E2DBD0] bg-[#F3EFE7] px-4 py-2.5 text-xs text-[#59554E]">
            Best-selling ranking automatically orders by verified purchase volume once live orders are placed; currently showing Featured Edits.
          </p>
        )}

        {/* Grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-10 border border-[#E2DBD0] bg-[#F3EFE7] p-10 text-center">
            <h2 className="font-editorial text-2xl text-[#1C1B19]">
              No pieces match your current filters
            </h2>
            <p className="mt-2 text-sm text-[#59554E]">
              Adjust your category, price range, or search keyword to explore the full collection.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-5 bg-[#243B31] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F4]"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {paginatedProducts.map((product) => (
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
              totalItems={filteredProducts.length}
              pageSize={PAGE_SIZE}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Catalogue Filters"
        >
          <div
            className="fixed inset-0 bg-[#1C1B19]/40"
            onClick={() => setMobileFiltersOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col overflow-y-auto bg-[#FAF8F4] border-r border-[#E2DBD0] p-6">
            <div className="flex items-center justify-between border-b border-[#E2DBD0] pb-4 mb-5">
              <h2 className="font-editorial text-2xl text-[#1C1B19]">Refine Pieces</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-1.5 text-[#59554E]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {FilterControls}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full bg-[#243B31] py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F4]"
            >
              Show {filteredProducts.length} Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

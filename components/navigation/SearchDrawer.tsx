"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";
import { getPublishedProducts } from "@/lib/catalogue";
import { formatInrFromPaise } from "@/lib/utilities/currency";

interface SearchDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const POPULAR_TERMS = [
  "Executive Gift",
  "Watches",
  "Leather Briefcase",
  "Corporate",
  "Brass Pen",
  "Passport",
];

export function SearchDrawer({ isOpen, onClose }: SearchDrawerProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const products = useMemo(() => getPublishedProducts(), []);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return [];
    return products
      .filter((product) => {
        const haystack = [
          product.name,
          product.category,
          product.subcategory,
          product.shortDescription,
          ...product.tags,
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(trimmed);
      })
      .slice(0, 6);
  }, [query, products]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    onClose();
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="Search Catalogue"
    >
      <div
        className="fixed inset-0 cursor-pointer bg-[#1C1B19]/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full border-b border-[#E2DBD0] bg-[#FAF8F4] shadow-xl">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          <form onSubmit={handleSubmit} className="flex items-center gap-3 border-b border-[#1C1B19] pb-3">
            <Search className="h-4 w-4 text-[#59554E] shrink-0" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search gift sets, watches, leather bags, brass deskware..."
              aria-label="Search products"
              className="w-full bg-transparent text-base text-[#1C1B19] placeholder:text-[#787268] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="text-xs uppercase tracking-wider text-[#59554E] hover:text-[#1C1B19]"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="cursor-pointer rounded-lg p-1.5 text-[#59554E] hover:bg-[#EAE3D5] hover:text-[#1C1B19] transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </form>

          {!query.trim() ? (
            <div className="mt-6 pb-2">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#59554E]">
                Curated Searches
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {POPULAR_TERMS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="border border-[#E2DBD0] bg-[#F3EFE7] px-3.5 py-1.5 text-xs text-[#1C1B19] hover:border-[#243B31] transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="mt-6 py-6 text-center">
              <p className="font-editorial text-2xl text-[#1C1B19]">
                No pieces matched &ldquo;{query.trim()}&rdquo;
              </p>
              <p className="mt-1.5 text-sm text-[#59554E]">
                Try searching by material (walnut, brass, leather) or browse our full collection.
              </p>
              <Link
                href="/shop"
                onClick={onClose}
                className="mt-4 inline-flex items-center gap-2 border border-[#1C1B19] px-5 py-2.5 text-xs uppercase tracking-[0.14em] text-[#1C1B19] hover:bg-[#F3EFE7]"
              >
                Browse Full Catalogue
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="mt-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#59554E]">
                  Matching Pieces
                </p>
                <Link
                  href={`/shop?q=${encodeURIComponent(query.trim())}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#243B31] hover:underline"
                >
                  View all in Shop
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((product) => (
                  <Link
                    key={product.id}
                    href={`/products/${product.slug}`}
                    onClick={onClose}
                    className="group flex items-center gap-3.5 border border-[#E2DBD0] bg-[#FFFFFF] p-2.5 hover:border-[#243B31] transition-colors"
                  >
                    <div className="relative h-16 w-14 shrink-0 overflow-hidden bg-[#F3EFE7]">
                      <Image
                        src={product.images[0].src}
                        alt={product.images[0].alt}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-[0.14em] text-[#59554E]">
                        {product.category}
                      </p>
                      <p className="truncate text-sm font-medium text-[#1C1B19] group-hover:text-[#243B31]">
                        {product.name}
                      </p>
                      <p className="mt-0.5 text-xs font-medium tabular-nums text-[#59554E]">
                        {formatInrFromPaise(product.pricePaise)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, PackageSearch, Search, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/components/cart/CartContext";
import { SearchDrawer } from "@/components/navigation/SearchDrawer";
import { brandConfig } from "@/lib/config/brand";

const PRIMARY_NAV = [
  { label: "Shop All", href: "/shop" },
  { label: "Gift Kits", href: "/collections/executive-gifting" },
  { label: "For Him", href: "/collections/gifts-for-him" },
  { label: "For Her", href: "/collections/gifts-for-her" },
  { label: "Corporate", href: "/collections/corporate-gifting" },
];

export function SiteHeader() {
  const { totalItems, openDrawer } = useCart();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-[#243B31] text-[#FAF8F4]">
        <div className="mx-auto max-w-7xl px-4 py-2 text-center text-[11px] font-medium tracking-[0.1em] sm:px-6">
          {brandConfig.announcement}
        </div>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-40 border-b border-[#E2DBD0] bg-[#FAF8F4]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:h-20 lg:px-8">
          {/* Mobile menu trigger */}
          <div className="flex items-center lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="p-2 -ml-2 text-[#1C1B19] hover:text-[#243B31]"
            >
              <Menu className="h-5 w-5" strokeWidth={1.6} />
            </button>
          </div>

          {/* Desktop Left Navigation */}
          <nav aria-label="Primary" className="hidden lg:flex lg:items-center lg:gap-7">
            {PRIMARY_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-xs font-medium uppercase tracking-[0.14em] text-[#1C1B19] hover:text-[#243B31] transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Brand Wordmark */}
          <Link
            href="/"
            className="flex flex-col items-center text-center group"
            aria-label={`${brandConfig.name} Home`}
          >
            <span className="font-editorial text-xl sm:text-2xl font-semibold tracking-[0.06em] text-[#1C1B19] uppercase">
              {brandConfig.name}
            </span>
            <span className="hidden sm:block text-[9px] uppercase tracking-[0.26em] text-[#9A7B4F]">
              India · Executive &amp; Lifestyle
            </span>
          </Link>

          {/* Right Utility Actions */}
          <div className="flex items-center gap-1 sm:gap-4">
            <Link
              href="/order"
              className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-[#59554E] hover:text-[#1C1B19] transition-colors"
            >
              <PackageSearch className="h-3.5 w-3.5" strokeWidth={1.7} />
              <span>Track Order</span>
            </Link>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="inline-flex items-center gap-1.5 p-2 text-[#1C1B19] hover:text-[#243B31] transition-colors"
            >
              <Search className="h-4 w-4" strokeWidth={1.7} />
              <span className="hidden xl:inline text-xs font-medium uppercase tracking-[0.12em]">
                Search
              </span>
            </button>

            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Open shopping bag with ${totalItems} items`}
              className="inline-flex items-center gap-2 p-2 -mr-2 text-[#1C1B19] hover:text-[#243B31] transition-colors"
            >
              <ShoppingBag className="h-4 w-4" strokeWidth={1.7} />
              <span className="text-xs font-medium uppercase tracking-[0.12em] tabular-nums">
                Bag ({totalItems})
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div
            className="fixed inset-0 bg-[#1C1B19]/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-[#FAF8F4] border-r border-[#E2DBD0] p-6">
            <div className="flex items-center justify-between border-b border-[#E2DBD0] pb-4">
              <span className="font-editorial text-lg font-semibold uppercase tracking-[0.06em]">
                {brandConfig.name}
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 text-[#59554E] hover:text-[#1C1B19]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Mobile" className="mt-6 flex flex-col gap-1">
              {PRIMARY_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="border-b border-[#E2DBD0]/60 py-3.5 text-sm font-medium uppercase tracking-[0.14em] text-[#1C1B19]"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/collections/premium-accessories"
                onClick={() => setMobileMenuOpen(false)}
                className="border-b border-[#E2DBD0]/60 py-3.5 text-sm font-medium uppercase tracking-[0.14em] text-[#1C1B19]"
              >
                Premium Accessories
              </Link>
              <Link
                href="/collections/travel-essentials"
                onClick={() => setMobileMenuOpen(false)}
                className="border-b border-[#E2DBD0]/60 py-3.5 text-sm font-medium uppercase tracking-[0.14em] text-[#1C1B19]"
              >
                Travel Essentials
              </Link>
              <Link
                href="/order"
                onClick={() => setMobileMenuOpen(false)}
                className="border-b border-[#E2DBD0]/60 py-3.5 text-sm font-medium uppercase tracking-[0.14em] text-[#243B31]"
              >
                Track Order
              </Link>
              <Link
                href="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="border-b border-[#E2DBD0]/60 py-3.5 text-sm text-[#59554E]"
              >
                About Our Atelier
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="py-3.5 text-sm text-[#59554E]"
              >
                Corporate &amp; Concierge Contact
              </Link>
            </nav>

            <div className="mt-auto border-t border-[#E2DBD0] pt-4 text-xs text-[#59554E]">
              <p>{brandConfig.contact.supportEmail}</p>
              <p className="mt-1">{brandConfig.contact.hours}</p>
            </div>
          </div>
        </div>
      )}

      <SearchDrawer isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

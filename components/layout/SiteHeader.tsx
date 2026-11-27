"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useCart } from "@/components/cart/CartContext";
import { SearchDrawer } from "@/components/navigation/SearchDrawer";
import { brandConfig } from "@/lib/config/brand";

const BROWSE_SECTIONS = [
  { label: "Shop All", href: "/shop" },
  { label: "Watches", href: "/shop?category=Watches" },
  { label: "Gift Kits", href: "/collections/executive-gifting" },
  { label: "For Him", href: "/collections/gifts-for-him" },
  { label: "For Her", href: "/collections/gifts-for-her" },
  { label: "Corporate", href: "/collections/corporate-gifting" },
];

export function SiteHeader() {
  const { totalItems, openDrawer } = useCart();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadSession() {
      try {
        const res = await fetch("/api/auth/me");
        if (!res.ok) return;
        const json = (await res.json()) as {
          ok?: boolean;
          user?: { fullName: string } | null;
        };
        if (active) {
          setUserName(json.user?.fullName ?? null);
        }
      } catch {
        // ignore transient network failures in header badge
      }
    }
    void loadSession();
    const onAuthChange = () => {
      void loadSession();
    };
    window.addEventListener("tge:auth-changed", onAuthChange);
    return () => {
      active = false;
      window.removeEventListener("tge:auth-changed", onAuthChange);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <>
      {/* Clean Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-[#E2DBD0] bg-[#FAF8F4]/95 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid h-14 sm:h-16 grid-cols-[1fr_auto_1fr] items-center">
            {/* Left: Menu Drawer Trigger */}
            <div className="flex items-center justify-self-start">
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Open browse menu"
                title="Browse categories & sections"
                className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg -ml-2 px-2.5 text-[#1C1B19] hover:bg-[#F3EFE7] hover:text-[#243B31] transition-colors"
              >
                <Menu className="h-5 w-5" strokeWidth={1.75} />
                <span className="hidden sm:inline text-xs font-semibold uppercase tracking-[0.12em]">
                  Menu
                </span>
              </button>
            </div>

            {/* Center: Brand Wordmark */}
            <Link
              href="/"
              className="flex flex-col items-center justify-self-center text-center group cursor-pointer"
              aria-label={`${brandConfig.name} Home`}
            >
              <span className="whitespace-nowrap font-editorial text-base sm:text-xl font-bold uppercase tracking-[0.08em] text-[#1C1B19] leading-none group-hover:text-[#243B31] transition-colors">
                {brandConfig.name}
              </span>
              <span className="mt-0.5 hidden sm:block whitespace-nowrap text-[9px] font-medium uppercase tracking-[0.2em] text-[#9A7B4F]">
                Curated Gifting &amp; Timepieces
              </span>
            </Link>

            {/* Right: Search Icon -> Profile Icon -> Bag Icon */}
            <div className="flex items-center gap-1 sm:gap-1.5 justify-self-end">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search products"
                title="Search"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#1C1B19] hover:bg-[#F3EFE7] hover:text-[#243B31] transition-colors"
              >
                <Search className="h-[18px] w-[18px]" strokeWidth={1.8} />
              </button>

              <Link
                href={userName ? "/profile" : "/login"}
                aria-label={userName ? `My Profile (${userName})` : "Sign In & Profile"}
                title={userName ? "My Profile" : "Sign In"}
                className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#1C1B19] hover:bg-[#F3EFE7] hover:text-[#243B31] transition-colors"
              >
                <User className="h-[18px] w-[18px]" strokeWidth={1.8} />
                {userName && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#243B31] ring-2 ring-[#FAF8F4]"
                  />
                )}
              </Link>

              <button
                type="button"
                onClick={openDrawer}
                aria-label={`Open shopping bag with ${totalItems} items`}
                title={`Shopping Bag (${totalItems})`}
                className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg -mr-1 text-[#1C1B19] hover:bg-[#F3EFE7] hover:text-[#243B31] transition-colors"
              >
                <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.8} />
                {totalItems > 0 && (
                  <span className="absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#243B31] px-1 text-[10px] font-semibold leading-none text-[#FAF8F4] tabular-nums">
                    {totalItems}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Browse Navigation Drawer (Mobile & Desktop) */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Storefront Navigation"
        >
          <div
            className="fixed inset-0 cursor-pointer bg-[#1C1B19]/40 backdrop-blur-[1px]"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-[#FAF8F4] border-r border-[#E2DBD0] p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2DBD0] pb-4">
              <span className="font-editorial text-base font-bold uppercase tracking-[0.06em]">
                {brandConfig.name}
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                title="Close menu"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#59554E] hover:bg-[#EAE3D5] hover:text-[#1C1B19] transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Browse Sections" className="mt-6 flex flex-col gap-1 overflow-y-auto">
              <p className="pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9A7B4F]">
                Browse Categories &amp; Edits
              </p>
              {BROWSE_SECTIONS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-[#E2DBD0]/60 py-3.5 text-sm font-medium uppercase tracking-[0.14em] text-[#1C1B19] hover:text-[#243B31]"
                >
                  {item.label}
                </Link>
              ))}

              <p className="pt-5 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9A7B4F]">
                Account &amp; Info
              </p>
              <Link
                href={userName ? "/profile" : "/login"}
                onClick={() => setMenuOpen(false)}
                className="border-b border-[#E2DBD0]/60 py-3.5 text-sm font-medium uppercase tracking-[0.14em] text-[#243B31]"
              >
                {userName ? "My Profile" : "Sign In / Profile"}
              </Link>
              <Link
                href="/about"
                onClick={() => setMenuOpen(false)}
                className="border-b border-[#E2DBD0]/60 py-3.5 text-sm text-[#59554E] hover:text-[#1C1B19]"
              >
                About {brandConfig.name}
              </Link>
              <Link
                href="/contact"
                onClick={() => setMenuOpen(false)}
                className="py-3.5 text-sm text-[#59554E] hover:text-[#1C1B19]"
              >
                Corporate &amp; Support Contact
              </Link>
            </nav>

            <div className="mt-auto border-t border-[#E2DBD0] pt-4 text-xs text-[#59554E]">
              <p>{brandConfig.contact.supportEmail}</p>
              <p className="mt-1">{brandConfig.contact.phoneDisplay}</p>
              <p className="mt-1">{brandConfig.contact.hours}</p>
            </div>
          </div>
        </div>
      )}

      <SearchDrawer isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

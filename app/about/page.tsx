import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { brandConfig } from "@/lib/config/brand";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Discover the philosophy and craft direction behind Krishiv Enterprise—curated gifting and refined everyday objects for India.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="bg-[#FAF8F4]">
      <section className="border-b border-[#E2DBD0] bg-[#F3EFE7]">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7B4F]">
            About {brandConfig.name}
          </p>
          <h1 className="mt-3 max-w-3xl font-editorial text-4xl sm:text-5xl font-medium leading-[1.1] text-[#1C1B19]">
            Built Around Thoughtful Gifting &amp; Enduring Everyday Utility.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#59554E]">
            {brandConfig.description}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#E2DBD0] bg-[#FFFFFF]">
              <Image
                src="/images/products/dailyobjects-vegan-leather-desk-mat-1.jpg"
                alt="Reversible tan vegan leather desk mat styled with minimalist laptop and stationery"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain p-4"
              />
            </div>
          </div>
          <div className="lg:col-span-6 space-y-5 text-sm sm:text-base leading-relaxed text-[#59554E]">
            <h2 className="font-editorial text-3xl font-medium text-[#1C1B19]">
              Both Curated Ensembles &amp; Individual Objects
            </h2>
            <p>
              Whether you are welcoming a founding engineering hire in Bengaluru, marking an anniversary, or choosing a structured leather briefcase for daily transit, we treat every piece as an object meant to live in plain sight—not at the back of a cupboard.
            </p>
            <p>
              Our storefront unites ready-to-present rigid executive gift boxes with individual watches, bags, wallets, and desk essentials so both private buyers and corporate HR teams can shop with complete clarity in INR.
            </p>
            <div className="border border-[#E2DBD0] bg-[#F3EFE7] p-4 text-xs">
              <p className="font-semibold text-[#1C1B19]">Business Details</p>
              <p className="mt-1">Business Name: {brandConfig.legal.entityName}</p>
              <p>Owner: {brandConfig.legal.ownerName}</p>
              <p>Address: {brandConfig.legal.registeredAddress}</p>
              <p>Contact: {brandConfig.contact.phoneDisplay} · {brandConfig.contact.supportEmail}</p>
            </div>
            <div className="pt-2 flex flex-wrap gap-4">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 bg-[#243B31] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F4]"
              >
                Explore Shop All
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 border border-[#1C1B19] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#1C1B19]"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

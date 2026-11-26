import React from "react";
import Link from "next/link";
import { brandConfig } from "@/lib/config/brand";

interface PolicyLayoutProps {
  eyebrow: string;
  title: string;
  lastReviewed: string;
  children: React.ReactNode;
}

export function PolicyLayout({
  eyebrow,
  title,
  lastReviewed,
  children,
}: PolicyLayoutProps) {
  return (
    <div className="bg-[#FAF8F4]">
      <section className="border-b border-[#E2DBD0] bg-[#F3EFE7]">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7B4F]">
            {eyebrow}
          </p>
          <h1 className="mt-2 font-editorial text-4xl sm:text-5xl font-medium text-[#1C1B19]">
            {title}
          </h1>
          <p className="mt-3 text-xs text-[#59554E]">
            Policy Notice · Applies to {brandConfig.name} ({brandConfig.market.country}) · Template Status: {lastReviewed}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 border border-[#9A7B4F]/40 bg-[#F3EFE7] p-4 text-xs leading-relaxed text-[#59554E]">
          <strong className="text-[#1C1B19]">Business Compliance Notice:</strong>{" "}
          Before accepting live production transactions, ensure{" "}
          <code className="font-mono text-[#1C1B19]">lib/config/brand.ts</code> is updated with your verified legal entity name, registered Indian office address, GSTIN, and statutory grievance officer details.
        </div>

        <article className="space-y-6 text-sm sm:text-base leading-relaxed text-[#59554E] [&_h2]:font-editorial [&_h2]:text-2xl [&_h2]:font-medium [&_h2]:text-[#1C1B19] [&_h2]:pt-4 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5">
          {children}
        </article>

        <div className="mt-12 border-t border-[#E2DBD0] pt-6 text-xs text-[#59554E]">
          Questions about this policy? Contact{" "}
          <a
            href={`mailto:${brandConfig.contact.supportEmail}`}
            className="text-[#243B31] underline"
          >
            {brandConfig.contact.supportEmail}
          </a>{" "}
          or visit{" "}
          <Link href="/contact" className="text-[#243B31] underline">
            Contact Us
          </Link>
          .
        </div>
      </div>
    </div>
  );
}

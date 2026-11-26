import { Suspense } from "react";
import type { Metadata } from "next";
import { ContactFormClient } from "@/components/shared/ContactFormClient";
import { brandConfig } from "@/lib/config/brand";

export const metadata: Metadata = {
  title: "Contact Us & Corporate Concierge",
  description:
    "Reach The Gifting Edit client care or request corporate onboarding and leadership hamper quotes across India.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="bg-[#FAF8F4]">
      <section className="border-b border-[#E2DBD0] bg-[#F3EFE7]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7B4F]">
            Client Care &amp; Corporate Desk
          </p>
          <h1 className="mt-2 font-editorial text-4xl sm:text-5xl font-medium text-[#1C1B19]">
            Contact Us
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#59554E]">
            Questions about an individual piece, order status, or bulk corporate hampers across India? Our desk responds within one business day.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-6 text-sm text-[#59554E]">
            <div className="border border-[#E2DBD0] bg-[#FFFFFF] p-6 space-y-3">
              <h2 className="font-editorial text-2xl font-medium text-[#1C1B19]">
                Direct Channels
              </h2>
              <p>
                <strong className="text-[#1C1B19]">Client Concierge:</strong>{" "}
                {brandConfig.contact.supportEmail}
              </p>
              <p>
                <strong className="text-[#1C1B19]">Corporate Gifting:</strong>{" "}
                {brandConfig.contact.corporateEmail}
              </p>
              <p>
                <strong className="text-[#1C1B19]">Phone / WhatsApp:</strong>{" "}
                {brandConfig.contact.phoneDisplay}
              </p>
              <p>
                <strong className="text-[#1C1B19]">Hours:</strong>{" "}
                {brandConfig.contact.hours}
              </p>
            </div>

            <div className="border border-[#E2DBD0] bg-[#F3EFE7] p-6 space-y-2 text-xs">
              <p className="font-semibold uppercase tracking-[0.14em] text-[#1C1B19]">
                Configured Business Placeholders
              </p>
              <p>Legal Entity: {brandConfig.legal.entityName}</p>
              <p>Registered Office: {brandConfig.legal.registeredAddress}</p>
              <p>GSTIN: {brandConfig.legal.gstin}</p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Suspense
              fallback={
                <div className="h-96 border border-[#E2DBD0] bg-[#F3EFE7] animate-pulse" />
              }
            >
              <ContactFormClient />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}

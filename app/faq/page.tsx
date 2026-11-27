import type { Metadata } from "next";
import Link from "next/link";
import { brandConfig } from "@/lib/config/brand";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers regarding shipping across India, guest checkout, Online Payment & Cash on Delivery (COD), gift packaging, and corporate orders.",
  alternates: { canonical: "/faq" },
};

const FAQS = [
  {
    q: "Do I need to create an account to place an order?",
    a: "No. Version 1 supports streamlined guest checkout. Once your order is confirmed, you receive an order reference and a secure tracking link via email and confirmation screen.",
  },
  {
    q: "Which payment methods are accepted?",
    a: "We accept Online Payment across UPI (GPay, PhonePe, Paytm), Indian Credit and Debit Cards, NetBanking, and supported wallets—as well as Cash on Delivery (COD)—all billed in INR (₹) with server-side verification.",
  },
  {
    q: "How long does shipping take across India?",
    a: `${brandConfig.shipping.estimatedDispatchText}. ${brandConfig.shipping.estimatedMetroDelivery}, and ${brandConfig.shipping.estimatedRestOfIndiaDelivery}. Orders of ₹2,500 and above qualify for complimentary insured shipping.`,
  },
  {
    q: "Are gift boxes and personal notes included?",
    a: "All curated Gift Kits include rigid linen presentation packaging and a complimentary printed gift message card. Single products ship in protective studio packaging, with an optional rigid gift box upgrade at checkout.",
  },
  {
    q: "Can companies order onboarding kits in bulk or ship to multiple employee addresses?",
    a: `Yes. Single units can be ordered directly online, and for multi-address or custom-sleeved runs (15+ kits) you can reach our Corporate Desk at ${brandConfig.contact.corporateEmail}.`,
  },
  {
    q: "Are the products currently shown verified live stock?",
    a: "This storefront ships with an illustrative sample catalogue for development, staging, and gateway sandbox verification. Replace sample catalogue entries and configure Supabase stock before live commercial launch.",
  },
];

export default function FaqPage() {
  return (
    <div className="bg-[#FAF8F4]">
      <section className="border-b border-[#E2DBD0] bg-[#F3EFE7]">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7B4F]">
            Client Support
          </p>
          <h1 className="mt-2 font-editorial text-4xl sm:text-5xl font-medium text-[#1C1B19]">
            Frequently Asked Questions
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <dl className="divide-y divide-[#E2DBD0] border-t border-b border-[#E2DBD0]">
          {FAQS.map((item) => (
            <div key={item.q} className="py-6">
              <dt className="font-editorial text-2xl font-medium text-[#1C1B19]">
                {item.q}
              </dt>
              <dd className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#59554E]">
                {item.a}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-10">
          <Link
            href="/contact"
            className="inline-block bg-[#243B31] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F4]"
          >
            Ask Our Team
          </Link>
        </div>
      </div>
    </div>
  );
}

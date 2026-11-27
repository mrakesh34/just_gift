import Link from "next/link";
import { NewsletterForm } from "@/components/shared/NewsletterForm";
import { brandConfig } from "@/lib/config/brand";

export function SiteFooter() {
  return (
    <footer className="border-t border-[#E2DBD0] bg-[#F3EFE7] text-[#1C1B19]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Brand & Newsletter */}
          <div className="lg:col-span-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#9A7B4F]">
              {brandConfig.name}
            </p>
            <h2 className="mt-1.5 font-editorial text-xl sm:text-2xl font-semibold tracking-tight text-[#1C1B19]">
              Seasonal Edits &amp; New Commissions
            </h2>
            <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#59554E]">
              Receive thoughtful dispatches on newly curated executive boxes, limited leather editions, and corporate gifting lead times.
            </p>
            <NewsletterForm />
          </div>

          {/* Curated Links */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1C1B19]">
                Collections
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#59554E]">
                <li>
                  <Link href="/shop" className="hover:text-[#1C1B19]">
                    Shop All
                  </Link>
                </li>
                <li>
                  <Link href="/collections/executive-gifting" className="hover:text-[#1C1B19]">
                    Executive Gift Kits
                  </Link>
                </li>
                <li>
                  <Link href="/collections/gifts-for-him" className="hover:text-[#1C1B19]">
                    Gifts for Him
                  </Link>
                </li>
                <li>
                  <Link href="/collections/gifts-for-her" className="hover:text-[#1C1B19]">
                    Gifts for Her
                  </Link>
                </li>
                <li>
                  <Link href="/collections/corporate-gifting" className="hover:text-[#1C1B19]">
                    Corporate Gifting
                  </Link>
                </li>
                <li>
                  <Link href="/collections/travel-essentials" className="hover:text-[#1C1B19]">
                    Travel Essentials
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1C1B19]">
                Client Care
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#59554E]">
                <li>
                  <Link href="/order" className="hover:text-[#1C1B19]">
                    Track an Order
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-[#1C1B19]">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-[#1C1B19]">
                    Contact &amp; Corporate
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="hover:text-[#1C1B19]">
                    Frequently Asked Questions
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1C1B19]">
                Policies
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#59554E]">
                <li>
                  <Link href="/policies/shipping" className="hover:text-[#1C1B19]">
                    Shipping Policy
                  </Link>
                </li>
                <li>
                  <Link href="/policies/returns" className="hover:text-[#1C1B19]">
                    Return &amp; Refund Policy
                  </Link>
                </li>
                <li>
                  <Link href="/policies/cancellation" className="hover:text-[#1C1B19]">
                    Cancellation Policy
                  </Link>
                </li>
                <li>
                  <Link href="/policies/privacy" className="hover:text-[#1C1B19]">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/policies/terms" className="hover:text-[#1C1B19]">
                    Terms &amp; Conditions
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[#E2DBD0] pt-6 text-xs text-[#59554E] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 {brandConfig.name}. Curated Executive Gifting &amp; Lifestyle Objects (India · INR).
          </p>
          <p>
            Support: {brandConfig.contact.supportEmail} · {brandConfig.contact.phoneDisplay} · Online Payment &amp; COD Available
          </p>
        </div>
      </div>
    </footer>
  );
}

import type { Metadata } from "next";
import { PolicyLayout } from "@/components/shared/PolicyLayout";
import { brandConfig } from "@/lib/config/brand";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  alternates: { canonical: "/policies/terms" },
};

export default function TermsPage() {
  return (
    <PolicyLayout
      eyebrow="Commercial Terms"
      title="Terms & Conditions"
      lastReviewed="Configurable Pre-Launch Template"
    >
      <h2>1. Scope &amp; Merchant Entity</h2>
      <p>
        This storefront operates as {brandConfig.name} ({brandConfig.legal.entityName}, GSTIN: {brandConfig.legal.gstin}). All listed prices are in Indian Rupees (INR).
      </p>
      <h2>2. Order Acceptance &amp; Payment Verification</h2>
      <p>
        An order is treated as confirmed only after server-side signature verification and gateway confirmation of captured funds matching the exact order total in INR paise.
      </p>
      <h2>3. Sample Catalogue Notice</h2>
      <p>
        Prior to live commercial operations, all sample products, pricing, tax rates, and entity placeholders must be updated and verified by the business owner.
      </p>
      <h2>4. Governing Law</h2>
      <p>
        These terms are governed by the laws of India. Replace this placeholder clause with jurisdiction details matching your registered Indian business address before launch.
      </p>
    </PolicyLayout>
  );
}

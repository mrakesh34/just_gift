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
      lastReviewed="November 2026"
    >
      <h2>1. Scope &amp; Merchant Entity</h2>
      <p>
        This storefront operates as {brandConfig.name} (Legal Entity: {brandConfig.legal.entityName}, Proprietor: {brandConfig.legal.ownerName}, located at {brandConfig.legal.registeredAddress}). All listed prices are in Indian Rupees (INR).
      </p>
      <h2>2. Order Acceptance &amp; Payment Verification</h2>
      <p>
        An order is treated as confirmed upon Cash on Delivery confirmation or server-side signature verification and gateway confirmation of captured funds matching the exact order total in INR paise.
      </p>
      <h2>3. Product Availability &amp; Fulfilment</h2>
      <p>
        All listed products are offered subject to inventory availability. Orders are dispatched from {brandConfig.legal.dispatchHub} with an estimated delivery window of 5–6 days across serviceable Indian PIN codes.
      </p>
      <h2>4. Governing Law</h2>
      <p>
        These terms are governed by the laws of India, with jurisdiction in Jagatsinghapur, Odisha.
      </p>
    </PolicyLayout>
  );
}

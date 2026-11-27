import type { Metadata } from "next";
import { PolicyLayout } from "@/components/shared/PolicyLayout";
import { brandConfig } from "@/lib/config/brand";

export const metadata: Metadata = {
  title: "Return & Refund Policy",
  alternates: { canonical: "/policies/returns" },
};

export default function ReturnsPolicyPage() {
  return (
    <PolicyLayout
      eyebrow="After-Sales Care"
      title="Return & Refund Policy"
      lastReviewed="Configurable Pre-Launch Template"
    >
      <h2>1. Return Window</h2>
      <p>
        Unused items in original, unopened presentation packaging with all enclosed accessories and tags intact may be requested for return within 7 calendar days of delivery.
      </p>
      <h2>2. Damaged or Incorrect Items</h2>
      <p>
        If a parcel arrives damaged in transit or contains an incorrect SKU, contact{" "}
        {brandConfig.contact.supportEmail} within 48 hours of delivery with your order reference and unboxing photographs so our team can arrange an immediate replacement or full refund.
      </p>
      <h2>3. Non-Returnable Exceptions</h2>
      <p>
        Bespoke personalised items or custom-sleeved corporate bulk orders are not eligible for return unless received damaged or defective.
      </p>
      <h2>4. Refund Processing</h2>
      <p>
        Approved refunds are initiated to your original payment method (or bank account for COD orders) within 5–7 business days after quality inspection.
      </p>
    </PolicyLayout>
  );
}

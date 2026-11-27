import type { Metadata } from "next";
import { PolicyLayout } from "@/components/shared/PolicyLayout";
import { brandConfig } from "@/lib/config/brand";

export const metadata: Metadata = {
  title: "Shipping Policy",
  alternates: { canonical: "/policies/shipping" },
};

export default function ShippingPolicyPage() {
  return (
    <PolicyLayout
      eyebrow="Fulfilment & Dispatch"
      title="Shipping Policy"
      lastReviewed="November 2026"
    >
      <h2>1. Serviceable Regions</h2>
      <p>
        We currently fulfil orders exclusively across serviceable Indian PIN codes.
      </p>
      <h2>2. Dispatch &amp; Transit Timelines</h2>
      <ul>
        <li>Standard processing: {brandConfig.shipping.estimatedDispatchText}.</li>
        <li>Metro deliveries: {brandConfig.shipping.estimatedMetroDelivery}.</li>
        <li>Rest of India: {brandConfig.shipping.estimatedRestOfIndiaDelivery}.</li>
        <li>Bulk corporate consignments: {brandConfig.shipping.corporateLeadTime}.</li>
      </ul>
      <h2>3. Shipping Charges</h2>
      <p>
        Every order across India includes complimentary Pan-India insured shipping with zero minimum order threshold.
      </p>
      <h2>4. Order Tracking</h2>
      <p>
        Once dispatched, courier carrier details and an AWB tracking link are added to your order record and reflected on our Order Tracking page.
      </p>
    </PolicyLayout>
  );
}

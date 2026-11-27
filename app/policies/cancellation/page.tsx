import type { Metadata } from "next";
import { PolicyLayout } from "@/components/shared/PolicyLayout";
import { brandConfig } from "@/lib/config/brand";

export const metadata: Metadata = {
  title: "Cancellation Policy",
  alternates: { canonical: "/policies/cancellation" },
};

export default function CancellationPolicyPage() {
  return (
    <PolicyLayout
      eyebrow="Order Amendments"
      title="Cancellation Policy"
      lastReviewed="November 2026"
    >
      <h2>1. Pre-Dispatch Cancellations</h2>
      <p>
        Confirmed orders may be cancelled prior to courier dispatch by emailing{" "}
        {brandConfig.contact.supportEmail} with your order reference (`TGE-...`).
      </p>
      <h2>2. Unpaid or Abandoned Checkout Holds</h2>
      <p>
        Items held during an incomplete checkout session are automatically released if payment is cancelled or not completed.
      </p>
      <h2>3. Post-Dispatch Orders</h2>
      <p>
        Once an order has been handed over to our courier partner, cancellations cannot be processed in transit; please refer to our Return &amp; Refund Policy upon delivery.
      </p>
    </PolicyLayout>
  );
}

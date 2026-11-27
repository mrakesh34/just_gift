import type { Metadata } from "next";
import { PolicyLayout } from "@/components/shared/PolicyLayout";
import { brandConfig } from "@/lib/config/brand";

export const metadata: Metadata = {
  title: "Privacy Policy",
  alternates: { canonical: "/policies/privacy" },
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyLayout
      eyebrow="Data Governance"
      title="Privacy Policy"
      lastReviewed="November 2026"
    >
      <h2>1. Information We Collect</h2>
      <p>
        During checkout, we collect only the contact and delivery details required to fulfil your order: full name, email address, Indian mobile number, delivery address, and optional gift note.
      </p>
      <h2>2. Payment Credentials</h2>
      <p>
        {brandConfig.name} never collects, processes, or stores card numbers, CVV codes, UPI PINs, or netbanking passwords. All sensitive online payment capture occurs exclusively on our PCI-DSS compliant payment partner&apos;s encrypted interface.
      </p>
      <h2>3. Order Access Protection</h2>
      <p>
        Order details are encrypted and protected by private tracking links so only you can view your order status and personal details.
      </p>
      <h2>4. Contact</h2>
      <p>
        For data deletion or privacy requests, email {brandConfig.contact.supportEmail}.
      </p>
    </PolicyLayout>
  );
}

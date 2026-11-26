"use client";

import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

export function ContactFormClient() {
  const params = useSearchParams();
  const initialType =
    params.get("type") === "corporate_gifting" ? "corporate_gifting" : "general";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [inquiryType, setInquiryType] = useState<string>(initialType);
  const [estimatedQuantity, setEstimatedQuantity] = useState("");
  const [message, setMessage] = useState("");

  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setFeedback("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          companyName,
          inquiryType,
          estimatedQuantity,
          message,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };

      if (!res.ok || !json.ok) {
        setStatus("error");
        setFeedback(json.error ?? "Please check your inquiry fields.");
        return;
      }

      setStatus("sent");
      setFeedback(
        json.message ?? "Thank you. Our concierge team has received your note."
      );
      setFullName("");
      setEmail("");
      setPhone("");
      setCompanyName("");
      setEstimatedQuantity("");
      setMessage("");
    } catch {
      setStatus("error");
      setFeedback("Network error sending inquiry. Please try again.");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-[#E2DBD0] bg-[#FFFFFF] p-6 sm:p-8 space-y-4"
    >
      <h2 className="font-editorial text-2xl font-medium text-[#1C1B19]">
        Send an Inquiry
      </h2>

      {status === "sent" && (
        <div className="flex items-start gap-2.5 border border-[#243B31]/40 bg-[#F3EFE7] p-4 text-xs text-[#243B31]">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{feedback}</span>
        </div>
      )}

      {status === "error" && (
        <div className="border border-[#8B2E2E]/40 bg-[#FDF6F6] p-3 text-xs text-[#8B2E2E]">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cnt-name" className="block text-xs font-medium text-[#1C1B19]">
            Full Name *
          </label>
          <input
            id="cnt-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-1.5 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="cnt-email" className="block text-xs font-medium text-[#1C1B19]">
            Work or Personal Email *
          </label>
          <input
            id="cnt-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="cnt-phone" className="block text-xs font-medium text-[#1C1B19]">
            Indian Mobile (Optional)
          </label>
          <input
            id="cnt-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="10-digit mobile"
            className="mt-1.5 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="cnt-company" className="block text-xs font-medium text-[#1C1B19]">
            Organisation (Optional)
          </label>
          <input
            id="cnt-company"
            type="text"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className="mt-1.5 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="cnt-type" className="block text-xs font-medium text-[#1C1B19]">
            Inquiry Topic *
          </label>
          <select
            id="cnt-type"
            value={inquiryType}
            onChange={(e) => setInquiryType(e.target.value)}
            className="mt-1.5 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3 py-2.5 text-sm"
          >
            <option value="general">General Product Question</option>
            <option value="corporate_gifting">Corporate &amp; Bulk Gifting</option>
            <option value="bespoke_curation">Bespoke Gift Curation</option>
            <option value="order_support">Existing Order Support</option>
          </select>
        </div>
        <div>
          <label htmlFor="cnt-qty" className="block text-xs font-medium text-[#1C1B19]">
            Estimated Kit Quantity (If Corporate)
          </label>
          <input
            id="cnt-qty"
            type="text"
            value={estimatedQuantity}
            onChange={(e) => setEstimatedQuantity(e.target.value)}
            placeholder="e.g. 25–100 kits"
            className="mt-1.5 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3 py-2.5 text-sm"
          />
        </div>
      </div>

      <div>
        <label htmlFor="cnt-msg" className="block text-xs font-medium text-[#1C1B19]">
          Message *
        </label>
        <textarea
          id="cnt-msg"
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your occasion, delivery timeline, or order reference..."
          className="mt-1.5 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3 py-2.5 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full sm:w-auto bg-[#243B31] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F4] hover:bg-[#1A2C24] disabled:opacity-50"
      >
        {status === "sending" ? "Sending..." : "Submit Inquiry"}
      </button>
    </form>
  );
}

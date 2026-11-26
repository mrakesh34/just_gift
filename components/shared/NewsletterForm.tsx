"use client";

import React, { useState } from "react";
import { ArrowRight, Check } from "lucide-react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("submitting");
    setMessage("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok || !data.ok) {
        setStatus("error");
        setMessage(data.error ?? "Unable to subscribe. Please verify your email.");
        return;
      }
      setStatus("done");
      setMessage(data.message ?? "Subscribed to seasonal dispatches.");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 max-w-md">
      <label htmlFor="footer-newsletter-email" className="sr-only">
        Email address
      </label>
      <div className="flex border border-[#C9BFB0] bg-[#FAF8F4] focus-within:border-[#243B31]">
        <input
          id="footer-newsletter-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your work or personal email"
          className="w-full bg-transparent px-4 py-3 text-sm text-[#1C1B19] placeholder:text-[#787268] focus:outline-none"
        />
        <button
          type="submit"
          disabled={status === "submitting"}
          aria-label="Subscribe to newsletter"
          className="inline-flex items-center gap-2 bg-[#243B31] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F4] hover:bg-[#1A2C24] disabled:opacity-60 transition-colors"
        >
          {status === "submitting" ? (
            "Joining..."
          ) : status === "done" ? (
            <>
              <Check className="h-3.5 w-3.5" />
              Joined
            </>
          ) : (
            <>
              Join
              <ArrowRight className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </div>
      {message && (
        <p
          className={`mt-2 text-xs ${
            status === "error" ? "text-[#8B2E2E]" : "text-[#243B31]"
          }`}
        >
          {message}
        </p>
      )}
    </form>
  );
}

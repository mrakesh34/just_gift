"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, KeyRound, Lock, Mail, UserCheck } from "lucide-react";

interface AuthClientProps {
  initialMode?: "login" | "signup";
}

export function notifyAuthChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("tge:auth-changed"));
  }
}

export function AuthClient({ initialMode = "login" }: AuthClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next") || "/profile";
  const safeNext = nextParam.startsWith("/") ? nextParam : "/profile";

  const [mode, setMode] = useState<"login" | "signup">(initialMode);

  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Signup state (Email + OTP + Password)
  const [fullName, setFullName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpStatusMsg, setOtpStatusMsg] = useState<string | null>(null);
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error ?? "Invalid email or password.");
        setSubmitting(false);
        return;
      }
      notifyAuthChanged();
      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Network error logging in. Please try again.");
      setSubmitting(false);
    }
  }

  async function handleSendOtp() {
    setError(null);
    setOtpStatusMsg(null);
    setDevOtpHint(null);
    const trimmedEmail = signupEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Enter a valid email address before requesting an OTP.");
      return;
    }

    setSendingOtp(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmedEmail,
          fullName: fullName.trim(),
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
        devOtpPreview?: string;
      };

      if (!res.ok || !json.ok) {
        setError(json.error ?? "Unable to send verification OTP.");
        setSendingOtp(false);
        return;
      }

      setOtpSent(true);
      setOtpStatusMsg(json.message ?? "OTP sent to your email.");
      if (json.devOtpPreview) {
        setDevOtpHint(json.devOtpPreview);
      }
      setSendingOtp(false);
    } catch {
      setError("Network error sending verification OTP.");
      setSendingOtp(false);
    }
  }

  async function handleSignupSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError("Enter your full name.");
      return;
    }
    if (!/^\d{6}$/.test(otp.trim())) {
      setError("Enter the 6-digit OTP sent to your email.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: signupEmail.trim(),
          otp: otp.trim(),
          password,
          phone: phone.trim(),
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error ?? "Unable to create account.");
        setSubmitting(false);
        return;
      }
      notifyAuthChanged();
      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Network error completing registration.");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg border-2 border-[#C9BFB0] bg-[#FFFFFF] shadow-sm">
      {/* Mode Tabs */}
      <div className="grid grid-cols-2 border-b border-[#E2DBD0] bg-[#F3EFE7]">
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setError(null);
          }}
          className={`py-4 text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] transition-colors ${
            mode === "login"
              ? "bg-[#FFFFFF] text-[#243B31] border-b-2 border-[#243B31]"
              : "text-[#59554E] hover:text-[#1C1B19]"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("signup");
            setError(null);
          }}
          className={`py-4 text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] transition-colors ${
            mode === "signup"
              ? "bg-[#FFFFFF] text-[#243B31] border-b-2 border-[#243B31]"
              : "text-[#59554E] hover:text-[#1C1B19]"
          }`}
        >
          Create Account
        </button>
      </div>

      <div className="p-6 sm:p-8 text-[#1C1B19]">
        {error && (
          <div
            role="alert"
            className="mb-5 border border-[#8B2E2E]/50 bg-[#FDF6F6] p-3.5 text-sm text-[#8B2E2E]"
          >
            {error}
          </div>
        )}

        {mode === "login" ? (
          <form onSubmit={handleLoginSubmit} className="space-y-5">
            <div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#1C1B19]">
                Welcome Back
              </h2>
              <p className="mt-1 text-sm text-[#59554E]">
                Sign in with your email and password to view your profile and order history.
              </p>
            </div>

            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#1C1B19]">
                Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#787268]" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="you@domain.in"
                  className="w-full border border-[#C9BFB0] bg-[#FAF8F4] pl-10 pr-3.5 py-2.5 text-sm text-[#1C1B19] focus:border-[#243B31] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#1C1B19]">
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#787268]" />
                <input
                  id="login-password"
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full border border-[#C9BFB0] bg-[#FAF8F4] pl-10 pr-3.5 py-2.5 text-sm text-[#1C1B19] focus:border-[#243B31] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#243B31] px-6 py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-[#FAF8F4] hover:bg-[#1A2C24] disabled:opacity-50 transition-colors"
            >
              {submitting ? "Signing In..." : "Sign In"}
            </button>

            <p className="text-center text-xs text-[#59554E]">
              Placed a guest order without an account?{" "}
              <Link href="/order" className="font-medium text-[#243B31] underline">
                Look up order status
              </Link>
            </p>
          </form>
        ) : (
          <form onSubmit={handleSignupSubmit} className="space-y-4">
            <div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#1C1B19]">
                Create Your Account
              </h2>
              <p className="mt-1 text-sm text-[#59554E]">
                Verify your email with a 6-digit OTP and set your password.
              </p>
            </div>

            <div>
              <label htmlFor="reg-name" className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#1C1B19]">
                Full Name *
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Aarav Mehta"
                className="mt-1.5 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1C1B19] focus:border-[#243B31] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#1C1B19]">
                Email Address *
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  placeholder="you@domain.in"
                  className="flex-1 border border-[#C9BFB0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1C1B19] focus:border-[#243B31] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={sendingOtp}
                  className="shrink-0 border border-[#243B31] bg-[#F3EFE7] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#243B31] hover:bg-[#EAE3D5] disabled:opacity-50"
                >
                  {sendingOtp ? "Sending..." : otpSent ? "Resend OTP" : "Send OTP"}
                </button>
              </div>
            </div>

            {otpStatusMsg && (
              <div className="flex items-start gap-2 border border-[#243B31]/30 bg-[#F3EFE7] p-3 text-xs text-[#243B31]">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <p>{otpStatusMsg}</p>
                  {devOtpHint && (
                    <p className="mt-1 font-mono font-semibold">
                      Sandbox OTP Code: {devOtpHint}
                    </p>
                  )}
                </div>
              </div>
            )}

            <div>
              <label htmlFor="reg-otp" className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#1C1B19]">
                6-Digit Email OTP *
              </label>
              <div className="relative mt-1.5">
                <KeyRound className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#787268]" />
                <input
                  id="reg-otp"
                  type="text"
                  required
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="Enter 6-digit OTP"
                  className="w-full border border-[#C9BFB0] bg-[#FAF8F4] pl-10 pr-3.5 py-2.5 font-mono text-sm tracking-[0.2em] text-[#1C1B19] focus:border-[#243B31] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-phone" className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#1C1B19]">
                Indian Mobile (Optional)
              </label>
              <input
                id="reg-phone"
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className="mt-1.5 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1C1B19] focus:border-[#243B31] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-password" className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#1C1B19]">
                  Password (min 8 chars) *
                </label>
                <input
                  id="reg-password"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1C1B19] focus:border-[#243B31] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="reg-confirm" className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#1C1B19]">
                  Confirm Password *
                </label>
                <input
                  id="reg-confirm"
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-1.5 w-full border border-[#C9BFB0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1C1B19] focus:border-[#243B31] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center gap-2 bg-[#243B31] px-6 py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-[#FAF8F4] hover:bg-[#1A2C24] disabled:opacity-50 transition-colors"
            >
              <UserCheck className="h-4 w-4" />
              {submitting ? "Creating Account..." : "Verify OTP & Create Account"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { AuthClient } from "@/components/auth/AuthClient";
import { getSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Register with email OTP verification and password to manage profile and orders.",
  robots: { index: false, follow: false },
};

async function SignupGate() {
  await connection();
  const user = await getSessionUser();
  if (user) {
    redirect("/profile");
  }
  return <AuthClient initialMode="signup" />;
}

export default function SignupPage() {
  return (
    <div className="min-h-[70vh] bg-[#FAF8F4] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-lg mb-8 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7B4F]">
          Client Registration
        </p>
        <h1 className="mt-2 font-editorial text-4xl font-medium text-[#1C1B19]">
          Create Your Account
        </h1>
      </div>
      <Suspense
        fallback={
          <div className="mx-auto max-w-lg h-96 border-2 border-[#C9BFB0] bg-[#F3EFE7] animate-pulse" />
        }
      >
        <SignupGate />
      </Suspense>
    </div>
  );
}

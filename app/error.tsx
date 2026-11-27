"use client";

import Link from "next/link";

export default function RouteError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="bg-[#FAF8F4] px-4 py-24 sm:px-6 lg:px-8 text-center">
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A7B4F]">
        Unexpected Error
      </p>
      <h1 className="mt-3 font-editorial text-4xl sm:text-5xl font-medium text-[#1C1B19]">
        Something Went Wrong
      </h1>
      <p className="mx-auto mt-3 max-w-md text-sm text-[#59554E]">
        We could not load this view right now. Please try again or return to the storefront.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <button
          type="button"
          onClick={reset}
          className="bg-[#243B31] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F4]"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="border border-[#1C1B19] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#1C1B19]"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}

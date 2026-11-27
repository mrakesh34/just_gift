"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en-IN">
      <body className="min-h-screen bg-[#FAF8F4] text-[#1C1B19] flex items-center justify-center px-4">
        <div className="max-w-md border border-[#E2DBD0] bg-[#FFFFFF] p-8 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7B4F]">
            Application Recovery
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium text-[#1C1B19]">
            Unable to Render Page
          </h1>
          <p className="mt-3 text-sm text-[#59554E]">
            An unexpected error occurred. Reload to continue.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-6 bg-[#243B31] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF8F4]"
          >
            Reload Application
          </button>
        </div>
      </body>
    </html>
  );
}

"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export function PaginationControls({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}: PaginationControlsProps) {
  if (totalPages <= 1) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, currentPage * pageSize);

  return (
    <nav
      aria-label="Product pagination"
      className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-[#E2DBD0] pt-6 sm:flex-row"
    >
      <p className="text-xs text-[#59554E] tabular-nums">
        Showing <span className="font-semibold text-[#1C1B19]">{startItem}–{endItem}</span> of{" "}
        <span className="font-semibold text-[#1C1B19]">{totalItems}</span> products
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="inline-flex items-center gap-1 rounded-lg border border-[#D5CCC0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#1C1B19] hover:border-[#243B31] hover:bg-[#F3EFE7] disabled:opacity-40 transition-colors"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Previous
        </button>

        {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => {
          const isActive = pageNum === currentPage;
          return (
            <button
              key={pageNum}
              type="button"
              onClick={() => onPageChange(pageNum)}
              aria-current={isActive ? "page" : undefined}
              className={`h-8 min-w-8 rounded-lg px-2.5 text-xs font-semibold tabular-nums transition-colors ${
                isActive
                  ? "bg-[#243B31] text-[#FAF8F4]"
                  : "border border-[#D5CCC0] bg-[#FFFFFF] text-[#1C1B19] hover:border-[#243B31] hover:bg-[#F3EFE7]"
              }`}
            >
              {pageNum}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="inline-flex items-center gap-1 rounded-lg border border-[#D5CCC0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#1C1B19] hover:border-[#243B31] hover:bg-[#F3EFE7] disabled:opacity-40 transition-colors"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </nav>
  );
}

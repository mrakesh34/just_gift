"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";

interface ExpandableTextProps {
  text: string;
  maxWords: number;
  className?: string;
  href?: string;
  linkClassName?: string;
  buttonClassName?: string;
}

/**
 * Truncates text by word count with an inline `more` / `less` toggle.
 * Keeps links separate from toggle buttons to preserve valid HTML nesting.
 */
export function ExpandableText({
  text,
  maxWords,
  className = "",
  href,
  linkClassName = "",
  buttonClassName = "ml-1.5 inline-block text-xs font-semibold text-[#243B31] underline underline-offset-2 hover:text-[#1A2C24] cursor-pointer",
}: ExpandableTextProps) {
  const [expanded, setExpanded] = useState(false);

  const { isTruncated, previewText } = useMemo(() => {
    const words = text.trim().split(/\s+/).filter(Boolean);
    if (words.length <= maxWords) {
      return { isTruncated: false, previewText: text.trim() };
    }
    return {
      isTruncated: true,
      previewText: words.slice(0, maxWords).join(" "),
    };
  }, [text, maxWords]);

  const displayText = expanded || !isTruncated ? text : `${previewText}…`;

  return (
    <span className={className}>
      {href ? (
        <Link href={href} className={linkClassName}>
          {displayText}
        </Link>
      ) : (
        <span>{displayText}</span>
      )}
      {isTruncated && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setExpanded((prev) => !prev);
          }}
          className={buttonClassName}
        >
          {expanded ? "less" : "more"}
        </button>
      )}
    </span>
  );
}

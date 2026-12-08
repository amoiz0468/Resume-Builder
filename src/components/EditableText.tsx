"use client";

import React, { useEffect, useRef, useState } from "react";
import { stripBoldMarkers, tokenizeBoldSegments } from "@/lib/text-format";

interface EditableTextProps {
  value: string;
  onChange: (next: string) => void;
  className?: string;
  as?: "span" | "p" | "div" | "h1";
  multiline?: boolean;
  highlightTerms?: string[];
  ariaLabel?: string;
}

/**
 * Click-to-edit text component that renders rich bolded keywords/metrics when idle
 * (matching the exported ATS PDF) and switches smoothly to plain-text editing on focus.
 */
export function EditableText({
  value,
  onChange,
  className = "",
  as: Tag = "span",
  multiline = false,
  highlightTerms,
  ariaLabel,
}: EditableTextProps) {
  const [isEditing, setIsEditing] = useState(false);
  const ref = useRef<HTMLElement | null>(null);
  const plainValue = stripBoldMarkers(value);

  useEffect(() => {
    if (isEditing && ref.current) {
      ref.current.textContent = plainValue;
      ref.current.focus();
      // Place caret at end
      const range = document.createRange();
      range.selectNodeContents(ref.current);
      range.collapse(false);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
  }, [isEditing, plainValue]);

  const commit = () => {
    if (!ref.current) return;
    const cleaned = (ref.current.textContent ?? "")
      .replace(/\u00A0/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    setIsEditing(false);
    if (cleaned && cleaned !== plainValue) {
      onChange(cleaned);
    }
  };

  if (isEditing) {
    return (
      <Tag
        ref={ref as React.RefObject<never>}
        contentEditable
        suppressContentEditableWarning
        aria-label={ariaLabel}
        className={`cursor-text rounded-xs bg-blue-50/70 outline-1 outline-blue-500 ${className}`}
        onBlur={commit}
        onKeyDown={(e: React.KeyboardEvent) => {
          if (!multiline && e.key === "Enter") {
            e.preventDefault();
            (e.currentTarget as HTMLElement).blur();
          }
          if (e.key === "Escape") {
            setIsEditing(false);
          }
        }}
      />
    );
  }

  const segments =
    highlightTerms !== undefined
      ? tokenizeBoldSegments(value, highlightTerms)
      : [{ text: plainValue, bold: false }];

  return (
    <Tag
      tabIndex={0}
      role="textbox"
      aria-label={ariaLabel}
      onClick={() => setIsEditing(true)}
      onKeyDown={(e: React.KeyboardEvent) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setIsEditing(true);
        }
      }}
      className={`cursor-text rounded-xs transition-colors hover:bg-blue-50/60 ${className}`}
    >
      {segments.map((seg, idx) =>
        seg.bold ? (
          <strong key={idx} className="font-bold text-slate-950">
            {seg.text}
          </strong>
        ) : (
          <React.Fragment key={idx}>{seg.text}</React.Fragment>
        )
      )}
    </Tag>
  );
}

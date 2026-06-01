"use client";

import React from "react";
import { ChevronDown } from "lucide-react";

type PanelMobileFiltersProps = {
  label?: string;
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  active?: boolean;
  children: React.ReactNode;
  className?: string;
};

export default function PanelMobileFilters({
  label = "Filters",
  expanded,
  onExpandedChange,
  active,
  children,
  className = "",
}: PanelMobileFiltersProps) {
  return (
    <div className={`rounded-2xl border border-gray-100 overflow-hidden mb-3 ${className}`}>
      <button
        type="button"
        className="md:hidden w-full flex items-center justify-between gap-3 px-3 py-3 bg-white hover:bg-gray-50 transition-colors text-left"
        onClick={() => onExpandedChange(!expanded)}
        aria-expanded={expanded}
      >
        <span className="text-[11px] font-black text-gray-700 uppercase tracking-wide">{label}</span>
        <span className="flex items-center gap-2 shrink-0 text-xs font-semibold text-gray-500">
          {active ? <span className="text-primary">Active</span> : null}
          <ChevronDown
            className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`}
            aria-hidden
          />
        </span>
      </button>

      <div
        className={[
          "p-3 sm:p-4 bg-white gap-3",
          "grid grid-cols-2 sm:grid-cols-4 lg:flex lg:flex-wrap lg:items-end",
          expanded ? "grid" : "hidden",
          "md:!grid lg:!flex",
        ].join(" ")}
      >
        {children}
      </div>
    </div>
  );
}

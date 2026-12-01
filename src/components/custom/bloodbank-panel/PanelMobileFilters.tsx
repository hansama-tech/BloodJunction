"use client";

import { usePanelText } from "@/lib/bloodbank-panel-text";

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
  const tr = usePanelText();
  return (
    <div className={`min-w-0 overflow-hidden rounded-lg border border-slate-200 mb-2.5 ${className}`}>
      <button
        type="button"
        className="md:hidden w-full flex items-center justify-between gap-3 px-3 py-2.5 bg-white hover:bg-gray-50 transition-colors text-left"
        onClick={() => onExpandedChange(!expanded)}
        aria-expanded={expanded}
      >
        <span className="text-[11px] font-black text-gray-700 uppercase tracking-wide">{tr(label)}</span>
        <span className="flex items-center gap-2 shrink-0 text-xs font-semibold text-gray-500">
          {active ? <span className="text-primary">{tr("Active")}</span> : null}
          <ChevronDown
            className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`}
            aria-hidden
          />
        </span>
      </button>

      <div
        className={[
          "p-2.5 bg-white gap-2.5",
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

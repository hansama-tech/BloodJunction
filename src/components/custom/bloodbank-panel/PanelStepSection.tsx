"use client";

import React from "react";

type PanelStepSectionProps = {
  step: number;
  title: string;
  required?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
};

export default function PanelStepSection({
  step,
  title,
  required,
  disabled,
  children,
  className = "",
}: PanelStepSectionProps) {
  return (
    <section
      className={[
        "rounded-xl border border-gray-100 bg-white/80 p-3 sm:p-4 space-y-3",
        disabled ? "opacity-60 pointer-events-none" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...(disabled ? { "aria-disabled": true as const } : {})}
    >
      <div className="flex items-center gap-2 flex-wrap">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-50 text-primary text-xs font-black border border-red-100">
          {step}
        </span>
        <h4 className="text-sm font-black text-gray-900">
          {title}
          {required ? (
            <span className="ml-1.5 text-xs font-semibold text-red-600 normal-case">(required)</span>
          ) : null}
        </h4>
      </div>
      {children}
    </section>
  );
}

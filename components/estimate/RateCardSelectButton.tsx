"use client";

import React from "react";
import { Calculator } from "lucide-react";

interface RateCardSelectButtonProps {
  serviceSlug: string;
  label: string;
  className?: string;
}

/**
 * Selects the clicked repair service in the interactive calculator above and scrolls smoothly to it.
 */
export default function RateCardSelectButton({
  serviceSlug,
  label,
  className = "",
}: RateCardSelectButtonProps) {
  const handleClick = () => {
    window.dispatchEvent(
      new CustomEvent("quickfix:estimate-select-service", {
        detail: { slug: serviceSlug },
      })
    );
    const el = document.getElementById("calculator");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex items-center justify-center gap-1 rounded-xl border border-border-default bg-clean-white px-3 py-1.5 text-xs font-bold text-tech-slate hover:border-flash-orange hover:text-flash-orange transition-colors cursor-pointer whitespace-nowrap ${className}`}
    >
      <Calculator className="h-3.5 w-3.5 text-flash-orange shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}

"use client";

import React from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

interface WizardBottomBarProps {
  primaryLabel: string;
  primaryType?: "button" | "submit";
  primaryDisabled?: boolean;
  onPrimaryClick?: () => void;
  onBack?: () => void;
  backLabel?: string;
  backShortLabel?: string;
  helperPrompt?: string;
  summaryLabel?: string;
  summaryValue?: string;
}

/**
 * Responsive navigation footer for the 3-step repair wizard.
 * Docks cleanly inside the card bottom on mobile with a two-tier layout
 * (price/status strip above full-width CTA controls) and renders inline on sm+.
 */
export default function WizardBottomBar({
  primaryLabel,
  primaryType = "button",
  primaryDisabled = false,
  onPrimaryClick,
  onBack,
  backLabel = "Back",
  backShortLabel = "Back",
  helperPrompt,
  summaryLabel,
  summaryValue,
}: WizardBottomBarProps) {
  const hasSummary = Boolean(summaryLabel && summaryValue);

  return (
    <div className="sticky bottom-0 z-20 -mx-4 -mb-4 mt-2 sm:mt-0 sm:static sm:z-auto sm:mx-0 sm:mb-0 rounded-b-2xl sm:rounded-none bg-clean-white/95 backdrop-blur-md sm:bg-transparent border-t border-border-default sm:border-border-default/70 px-4 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:p-0 sm:pt-6 shadow-[0_-6px_20px_rgba(15,23,42,0.06)] sm:shadow-none">
      {/* Mobile summary or guidance strip (prevents horizontal button crushing) */}
      {hasSummary ? (
        <div className="sm:hidden flex items-center justify-between gap-3 pb-2.5 mb-2.5 border-b border-border-subtle text-xs">
          <span className="font-semibold text-text-secondary truncate">
            {summaryLabel}
          </span>
          <span className="font-heading text-sm font-black text-tech-slate tabular-nums shrink-0">
            {summaryValue}
          </span>
        </div>
      ) : helperPrompt ? (
        <p className="sm:hidden text-[11px] font-medium text-text-muted pb-2 text-center leading-tight">
          {helperPrompt}
        </p>
      ) : null}

      <div className="flex items-center justify-between gap-2.5 sm:gap-4 w-full">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="h-11 inline-flex items-center justify-center gap-1.5 rounded-xl border border-border-default bg-clean-white px-3.5 sm:px-4 text-xs sm:text-sm font-bold text-tech-slate hover:bg-surface-hover active:scale-[0.98] cursor-pointer transition-all shrink-0"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{backLabel}</span>
            <span className="sm:hidden">{backShortLabel}</span>
          </button>
        ) : (
          <div className="hidden sm:block text-xs text-text-muted font-medium">
            {helperPrompt}
          </div>
        )}

        <button
          type={primaryType}
          onClick={primaryType === "button" ? onPrimaryClick : undefined}
          disabled={primaryDisabled}
          className={`h-11 flex-1 sm:flex-initial min-w-0 inline-flex items-center justify-center gap-2 rounded-xl px-4 sm:px-8 text-xs sm:text-sm font-extrabold transition-all ${
            primaryDisabled
              ? "bg-surface-disabled text-text-disabled cursor-not-allowed"
              : "bg-flash-orange text-clean-white hover:bg-flash-orange-hover shadow-md shadow-flash-orange/20 hover:shadow-lg active:scale-[0.99] cursor-pointer focus-visible:ring-2 focus-visible:ring-flash-orange focus-visible:outline-hidden"
          }`}
        >
          <span className="truncate">{primaryLabel}</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

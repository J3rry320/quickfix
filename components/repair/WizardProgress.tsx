"use client";

import React from "react";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { useBookingWizard } from "./BookingWizardContext";

export default function WizardProgress() {
  const t = useTranslations("RepairPage.stages");
  const { currentStage, setStage, formData, selectedServices, isFreeInspection } =
    useBookingWizard();

  const stages = [
    { stage: 1 as const, shortLabel: t("stage1"), fullLabel: t("stage1Full") },
    { stage: 2 as const, shortLabel: t("stage2"), fullLabel: t("stage2Full") },
    { stage: 3 as const, shortLabel: t("stage3"), fullLabel: t("stage3Full") },
  ];

  const isStage1Complete = Boolean(formData.brand.trim() && formData.model.trim());
  const isStage2Complete = Boolean(
    isStage1Complete &&
      (selectedServices.length > 0 ||
        isFreeInspection ||
        formData.issueDescription.trim())
  );

  const isStageAccessible = (s: 1 | 2 | 3) => {
    if (s === 1) return true;
    if (s === 2) return isStage1Complete;
    if (s === 3) return isStage2Complete;
    return false;
  };

  const isStageCompleted = (s: 1 | 2 | 3) => {
    if (s === 1) return isStage1Complete && currentStage !== 1;
    if (s === 2) return isStage2Complete && currentStage !== 2;
    return false;
  };

  return (
    <nav aria-label="Booking steps" className="w-full mb-3.5 sm:mb-6">
      <div className="grid grid-cols-3 gap-1.5 sm:gap-4">
        {stages.map(({ stage, shortLabel, fullLabel }) => {
          const isCurrent = currentStage === stage;
          const isCompleted = isStageCompleted(stage);
          const canClick = isStageAccessible(stage);

          return (
            <button
              key={stage}
              type="button"
              onClick={() => {
                if (canClick && !isCurrent) setStage(stage);
              }}
              disabled={!canClick}
              aria-current={isCurrent ? "step" : undefined}
              className={`flex items-center justify-center gap-1.5 sm:gap-2.5 px-2 sm:px-5 py-2.5 sm:py-3.5 rounded-xl sm:rounded-2xl text-[11px] sm:text-sm font-bold transition-all border min-w-0 ${
                isCurrent
                  ? "bg-flash-orange border-flash-orange text-clean-white shadow-xs"
                  : canClick
                  ? "bg-clean-white border-border-default text-tech-slate hover:border-flash-orange/50 hover:bg-surface-hover cursor-pointer shadow-2xs"
                  : "bg-clean-white/60 border-border-default/60 text-text-disabled cursor-not-allowed"
              }`}
            >
              <span
                className={`flex h-4 w-4 sm:h-5 sm:w-5 items-center justify-center rounded-full text-[10px] sm:text-[11px] font-black shrink-0 ${
                  isCurrent
                    ? "bg-clean-white/25 text-clean-white"
                    : isCompleted
                    ? "bg-success-light text-success"
                    : canClick
                    ? "bg-flash-orange/10 text-flash-orange"
                    : "bg-surface-hover text-text-disabled"
                }`}
              >
                {isCompleted ? (
                  <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                ) : (
                  stage
                )}
              </span>

              <span className="truncate">
                <span className="sm:hidden">{shortLabel}</span>
                <span className="hidden sm:inline">{fullLabel}</span>
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

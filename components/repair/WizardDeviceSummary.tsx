"use client";

import React from "react";
import { Smartphone, Wrench, Edit3, MapPin, Store } from "lucide-react";
import { useTranslations } from "next-intl";
import { useBookingWizard } from "./BookingWizardContext";

export default function WizardDeviceSummary() {
  const t = useTranslations("RepairPage.summary");
  const {
    currentStage,
    setStage,
    formData,
    dynamicPrice,
    selectedServices,
    isFreeInspection,
  } = useBookingWizard();

  const hasDevice = Boolean(formData.brand);
  const hasServices = selectedServices.length > 0;
  const hasArea = Boolean(formData.area?.trim());
  const isWalkIn = formData.serviceMode === "walk_in";

  if (!hasDevice && !hasServices && !hasArea && !isWalkIn && !isFreeInspection) {
    return null;
  }

  return (
    <div className="mb-4 sm:mb-6 rounded-xl sm:rounded-2xl bg-elevated-surface border border-border-default/80 p-3 sm:px-5 sm:py-3.5 text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
        {/* Structured Selection Pills */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
          {/* Device */}
          {hasDevice && (
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-clean-white border border-border-default/80 px-2.5 py-1.5 min-w-0 max-w-full shadow-2xs">
              <Smartphone
                className="h-3.5 w-3.5 text-flash-orange shrink-0"
                aria-hidden="true"
              />
              <span className="font-bold text-tech-slate truncate">
                {formData.brand}
                {formData.model ? ` ${formData.model}` : ""}
              </span>
              {currentStage > 1 && (
                <button
                  type="button"
                  onClick={() => setStage(1)}
                  className="inline-flex items-center gap-0.5 text-2xs font-bold text-flash-orange hover:underline cursor-pointer shrink-0 ml-0.5 pl-1.5 border-l border-border-default/70"
                  aria-label={t("changeDeviceAria")}
                >
                  <Edit3 className="h-2.5 w-2.5" />
                  <span>{t("edit")}</span>
                </button>
              )}
            </div>
          )}

          {/* Service(s) */}
          {hasServices && (currentStage !== 2 || !hasDevice) && (
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-clean-white border border-border-default/80 px-2.5 py-1.5 min-w-0 max-w-full shadow-2xs">
              <Wrench
                className="h-3.5 w-3.5 text-flash-orange shrink-0"
                aria-hidden="true"
              />
              <span className="font-semibold text-tech-slate truncate">
                {selectedServices.map((s) => s.name).join(", ")}
              </span>
              {currentStage === 3 && (
                <button
                  type="button"
                  onClick={() => setStage(2)}
                  className="inline-flex items-center gap-0.5 text-2xs font-bold text-flash-orange hover:underline cursor-pointer shrink-0 ml-0.5 pl-1.5 border-l border-border-default/70"
                  aria-label={t("changeIssueAria")}
                >
                  <Edit3 className="h-2.5 w-2.5" />
                  <span>{t("edit")}</span>
                </button>
              )}
            </div>
          )}

          {/* Walk-in / Free Inspection Badge */}
          {(isWalkIn || isFreeInspection) && currentStage < 3 && (
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-success-light border border-success-border px-2.5 py-1.5 text-2xs font-bold text-success-text max-w-full">
              <Store className="h-3.5 w-3.5 text-success shrink-0" aria-hidden="true" />
              <span className="truncate">{t("walkInBadge")}</span>
            </div>
          )}

          {/* Area Context Pill (when pre-filled before Stage 3) */}
          {hasArea && currentStage < 3 && !isWalkIn && (
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-clean-white border border-border-default/80 px-2.5 py-1.5 text-2xs font-semibold text-text-secondary max-w-full shadow-2xs">
              <MapPin className="h-3.5 w-3.5 text-flash-orange shrink-0" aria-hidden="true" />
              <span className="truncate">
                {formData.area}
                {formData.pincode ? ` (${formData.pincode})` : ""}
              </span>
            </div>
          )}
        </div>

        {/* Live Estimated Price Tag */}
        {dynamicPrice !== null && (
          <div className="inline-flex items-center justify-between sm:justify-end gap-1.5 rounded-lg bg-clean-white border border-border-default px-3 py-1.5 text-xs shrink-0 w-full sm:w-auto shadow-2xs">
            <span className="text-text-muted font-medium">{t("estTotal")}</span>
            <span className="font-heading font-black text-tech-slate tabular-nums">
              ₹{dynamicPrice.toLocaleString("en-IN")}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

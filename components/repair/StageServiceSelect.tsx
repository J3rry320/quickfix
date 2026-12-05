"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  Clock,
  CheckCircle2,
  Store,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useBookingWizard } from "./BookingWizardContext";
import { getServiceIcon } from "@/lib/service-icons";

export default function StageServiceSelect() {
  const t = useTranslations("RepairPage.stage2");
  const {
    services,
    isLoadingCatalog,
    selectedServices,
    toggleService,
    isServiceSelected,
    pricingBreakdown,
    formData,
    updateFormData,
    selectFreeInspectionAndProceed,
    goToNextStage,
    goToPrevStage,
  } = useBookingWizard();

  const [showNotes, setShowNotes] = useState(Boolean(formData.additionalNotes));

  const canProceed = selectedServices.length > 0;
  const deviceLabel = `${formData.brand} ${formData.model}`.trim();

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h2
          id="stage-heading"
          tabIndex={-1}
          className="font-heading text-lg sm:text-xl font-black text-tech-slate tracking-tight outline-hidden"
        >
          {t("title")}
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-text-muted font-body">
          {t("description", { device: deviceLabel })}
        </p>
      </div>

      {/* Services Multi-Select Grid */}
      <div className="sm:rounded-2xl sm:border sm:border-border-default/80 sm:bg-elevated-surface p-0 sm:p-5">
        {isLoadingCatalog ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-18 rounded-xl bg-clean-white animate-pulse border border-border-default"
              />
            ))}
          </div>
        ) : (
          <div
            role="group"
            aria-label="Select repair services"
            className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3.5"
          >
            {services.map((service) => {
              const isSelected = isServiceSelected(service.slug);
              const IconComp = getServiceIcon(service.slug, service.name);

              const itemPricing = pricingBreakdown.itemizedPrices.find(
                (p) => p.service.slug === service.slug
              );

              return (
                <button
                  type="button"
                  key={service.slug}
                  role="checkbox"
                  aria-checked={isSelected}
                  onClick={() => toggleService(service)}
                  className={`group relative p-3.5 sm:p-4 rounded-xl sm:rounded-2xl text-left border transition-all cursor-pointer flex items-center justify-between gap-3 focus-visible:ring-2 focus-visible:ring-flash-orange focus-visible:outline-hidden ${
                    isSelected
                      ? "border-flash-orange bg-flash-orange/10 text-tech-slate shadow-xs ring-2 ring-flash-orange/20"
                      : "border-border-default bg-clean-white text-text-secondary hover:border-border-strong hover:bg-surface-hover shadow-2xs"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div
                      className={`flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                        isSelected
                          ? "bg-flash-orange text-clean-white shadow-2xs"
                          : "bg-mist-gray text-tech-slate group-hover:bg-surface-hover"
                      }`}
                    >
                      <IconComp className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-heading text-sm font-bold text-tech-slate leading-snug">
                        {service.name}
                      </div>
                      <div className="flex items-center gap-2 text-2xs sm:text-xs text-text-muted mt-0.5 font-medium">
                        <span className="inline-flex items-center gap-1 whitespace-nowrap">
                          <Clock className="h-3 w-3 text-text-muted shrink-0" aria-hidden="true" />
                          <span>{t("turnaround", { mins: service.estimatedTimeMinutes || 30 })}</span>
                        </span>
                        {itemPricing?.isDiscounted && (
                          <span className="text-[10px] font-bold text-success">
                            • {itemPricing.discountPercent}% OFF
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0 flex items-center gap-2.5">
                    <div>
                      {itemPricing ? (
                        <>
                          <span className="font-heading text-sm font-black text-tech-slate tabular-nums block">
                            ₹{itemPricing.discountedPrice.toLocaleString("en-IN")}
                          </span>
                          {itemPricing.isDiscounted && (
                            <span className="text-[10px] text-text-muted line-through tabular-nums block -mt-0.5">
                              ₹{itemPricing.originalPrice.toLocaleString("en-IN")}
                            </span>
                          )}
                        </>
                      ) : (
                        <>
                          <span className="font-heading text-sm font-black text-tech-slate tabular-nums block">
                            ₹{service.startingPrice.toLocaleString("en-IN")}
                          </span>
                          <span className="text-[10px] text-text-muted font-medium block -mt-0.5">
                            {t("starting")}
                          </span>
                        </>
                      )}
                    </div>
                    <div
                      className={`h-5 w-5 rounded-md flex items-center justify-center shrink-0 transition-all ${
                        isSelected
                          ? "bg-flash-orange text-clean-white shadow-2xs"
                          : "border-2 border-border-default group-hover:border-border-strong bg-clean-white"
                      }`}
                      aria-hidden="true"
                    >
                      {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Optional Issue Description / Notes */}
      <div>
        {!showNotes ? (
          <button
            type="button"
            onClick={() => setShowNotes(true)}
            className="text-xs font-semibold text-flash-orange hover:underline cursor-pointer flex items-center gap-1"
          >
            <span>{t("addNotesBtn")}</span>
          </button>
        ) : (
          <div className="space-y-1.5 animate-in fade-in duration-200">
            <label
              htmlFor="additionalNotes"
              className="block text-xs font-bold text-tech-slate"
            >
              {t("notesLabel")}
            </label>
            <textarea
              id="additionalNotes"
              rows={2}
              placeholder={t("notesPlaceholder")}
              value={formData.additionalNotes || ""}
              onChange={(e) => updateFormData({ additionalNotes: e.target.value })}
              className="w-full rounded-xl border border-border-default bg-elevated-surface p-3 text-xs sm:text-sm font-medium text-tech-slate placeholder:text-text-muted focus:bg-clean-white focus-visible:ring-2 focus-visible:ring-flash-orange focus-visible:outline-hidden transition-all"
            />
          </div>
        )}
      </div>

      {/* Compact Free Shop Drop-Off Inspection Option */}
      <button
        type="button"
        onClick={selectFreeInspectionAndProceed}
        className="w-full rounded-xl border border-border-default bg-mist-gray/50 hover:border-flash-orange/60 hover:bg-flash-orange/5 p-3.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer group"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-clean-white border border-border-default text-flash-orange">
            <Store className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold text-tech-slate group-hover:text-flash-orange transition-colors">
              {t("freeInspectionTitle")}
            </p>
            <p className="text-2xs sm:text-xs text-text-secondary leading-snug mt-0.5">
              {t("freeInspectionDesc")}
            </p>
          </div>
        </div>
        <ArrowRight className="h-4 w-4 text-flash-orange shrink-0" aria-hidden="true" />
      </button>

      {/* Itemized Estimate Box (Desktop / Tablet view; Mobile shows total in sticky bar) */}
      {selectedServices.length > 0 && (
        <div className="hidden sm:block rounded-xl bg-clean-white border border-border-default p-4 sm:p-5 space-y-3 shadow-2xs animate-in fade-in duration-200">
          <div className="space-y-2">
            {pricingBreakdown.itemizedPrices.map((item) => (
              <div
                key={item.service.slug}
                className="flex items-center justify-between text-xs text-tech-slate"
              >
                <div className="flex items-center gap-2 min-w-0 pr-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-flash-orange shrink-0" />
                  <span className="font-medium truncate">{item.service.name}</span>
                  {item.isDiscounted && (
                    <span className="text-[10px] text-success font-bold shrink-0">
                      (Combo {item.discountPercent}% Off)
                    </span>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <span className="font-mono font-bold tabular-nums">
                    ₹{item.discountedPrice.toLocaleString("en-IN")}
                  </span>
                  {item.isDiscounted && (
                    <span className="ml-1.5 text-2xs text-text-muted line-through tabular-nums">
                      ₹{item.originalPrice.toLocaleString("en-IN")}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {pricingBreakdown.comboDiscount > 0 && (
            <div className="pt-2 border-t border-dashed border-border-default/80 flex items-center justify-between text-xs text-text-muted">
              <span>Combo Multi-Repair Discount</span>
              <span className="font-mono font-bold text-success tabular-nums">
                -₹{pricingBreakdown.comboDiscount.toLocaleString("en-IN")}
              </span>
            </div>
          )}

          <div className="pt-2.5 border-t border-border-default/80 flex items-center justify-between">
            <div>
              <span className="font-heading text-sm font-bold text-tech-slate block">
                Total Estimated Cost
              </span>
              <span className="text-2xs text-text-muted font-medium">
                {t("pickupPolicyNote")}
              </span>
            </div>
            <span className="font-heading text-xl font-black text-tech-slate tabular-nums">
              ₹{pricingBreakdown.estimatedTotal.toLocaleString("en-IN")}
            </span>
          </div>
        </div>
      )}

      {/* Navigation Buttons (Sticky on Mobile with Live Total) */}
      <div className="sticky bottom-0 -mx-4 -mb-5 sm:mb-0 sm:mx-0 px-4 py-3.5 sm:p-0 sm:pt-5 sm:static bg-clean-white/95 backdrop-blur-md sm:bg-transparent border-t border-border-default/70 flex items-center justify-between gap-3 z-10">
        <button
          type="button"
          onClick={goToPrevStage}
          className="h-11 inline-flex items-center gap-1.5 rounded-xl border border-border-default px-3.5 sm:px-4 text-xs sm:text-sm font-bold text-tech-slate hover:bg-surface-hover cursor-pointer transition-colors shrink-0"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">{t("backBtn")}</span>
          <span className="sm:hidden">{t("backShort")}</span>
        </button>

        {selectedServices.length > 0 && (
          <div className="sm:hidden text-left min-w-0 flex-1 pl-1">
            <span className="text-[10px] font-semibold text-text-muted block leading-tight">
              {selectedServices.length} {selectedServices.length === 1 ? "service" : "services"}
            </span>
            <span className="font-heading text-sm font-black text-tech-slate tabular-nums">
              ₹{pricingBreakdown.estimatedTotal.toLocaleString("en-IN")}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={goToNextStage}
          disabled={!canProceed}
          className={`h-11 inline-flex items-center justify-center gap-2 rounded-xl px-5 sm:px-8 text-xs sm:text-sm font-bold transition-all shrink-0 ${
            canProceed
              ? "bg-flash-orange text-clean-white hover:bg-flash-orange-hover shadow-md hover:shadow-lg active:scale-[0.99] cursor-pointer"
              : "bg-surface-disabled text-text-disabled cursor-not-allowed"
          }`}
        >
          <span>{t("nextBtn")}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

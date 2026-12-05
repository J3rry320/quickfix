"use client";

import React from "react";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  MapPin,
  Phone,
  Zap,
  Sun,
  Moon,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Truck,
  Store,
  ExternalLink,
  Info,
  ChevronDown,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useBookingWizard, QUICK_SLOTS } from "./BookingWizardContext";
import {
  FREE_PICKUP_AREAS,
  getFreePickupAreaPincode,
  isFreePickupLocality,
  isFreePickupPincode,
  isFreePickupZoneMatch,
  isPunePincode,
  lookupPuneLocality,
} from "@/lib/pune-pincodes";
import { LOCALITIES_CATALOG } from "@/config/catalogue-data";
import contactConfig from "@/config/contact";

function getSlotIcon(slotId: string) {
  switch (slotId) {
    case "today-express":
      return Zap;
    case "today-afternoon":
      return Sun;
    case "today-evening":
      return Moon;
    case "tomorrow-morning":
      return Calendar;
    default:
      return Clock;
  }
}

export default function StageConfirmBooking() {
  const t = useTranslations("RepairPage.stage3");
  const tSlots = useTranslations("RepairPage.slots");

  const {
    formData,
    updateFormData,
    selectedSlotId,
    useCustomSlot,
    setUseCustomSlot,
    handleSelectQuickSlot,
    todayStr,
    minSelectableDate,
    maxSelectableDate,
    isSlotAvailable,
    getSlotDisabledReason,
    isTimeWindowAvailableForDate,
    goToPrevStage,
    submitBooking,
    isSubmitting,
    fieldErrors,
    selectedServices,
    pricingBreakdown,
  } = useBookingWizard();

  const isWalkIn = formData.serviceMode === "walk_in";

  // Zod-backed field errors
  const nameError = fieldErrors.name;
  const phoneError = fieldErrors.phone;
  const pincodeError = fieldErrors.pincode;
  const areaError = fieldErrors.area;
  const addressError = fieldErrors.streetAddress;
  const dateError = fieldErrors.date;
  const timeSlotError = fieldErrors.timeSlot;

  // Real-time Pune pincode & 2km free pickup zone verification
  const cleanPincode = (formData.pincode || "").replace(/\D/g, "");
  const has6Digits = cleanPincode.length === 6;
  const isPuneValid = has6Digits && isPunePincode(cleanPincode);
  const isOutOfArea = !isWalkIn && has6Digits && !isPunePincode(cleanPincode);
  const matchedLocality = isPuneValid ? lookupPuneLocality(cleanPincode) : null;
  const isPincodeInFreeZone = isPuneValid && isFreePickupPincode(cleanPincode);

  const matchedFreeArea =
    FREE_PICKUP_AREAS.find(
      (areaName) => areaName.toLowerCase() === (formData.area || "").trim().toLowerCase()
    ) || "";
  const areaSelectValue =
    matchedFreeArea && (!has6Digits || isPincodeInFreeZone) ? matchedFreeArea : "";

  const isSelectedAreaFreeZone = isFreePickupZoneMatch(formData.area, cleanPincode);
  const hasEnteredAreaOrPincode =
    Boolean(formData.area?.trim().length >= 2) || isPuneValid;
  const showNominalPickupGuidance =
    !isWalkIn &&
    !isOutOfArea &&
    hasEnteredAreaOrPincode &&
    !isSelectedAreaFreeZone;

  const displayNominalLocality =
    has6Digits && !isPincodeInFreeZone && matchedLocality?.primaryArea
      ? `${matchedLocality.primaryArea} (${cleanPincode})`
      : formData.area.trim() ||
        matchedLocality?.primaryArea ||
        "your Pune locality";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitBooking();
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let digits = e.target.value.replace(/\D/g, "");
    if (digits.length >= 12 && digits.startsWith("91")) {
      digits = digits.slice(2);
    } else if (digits.length === 11 && digits.startsWith("0")) {
      digits = digits.slice(1);
    }
    updateFormData({ phone: digits.slice(0, 10) });
  };

  const handlePincodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 6);
    if (raw.length === 6 && isPunePincode(raw)) {
      const loc = lookupPuneLocality(raw);
      if (loc?.primaryArea && !formData.area) {
        updateFormData({ pincode: raw, area: loc.primaryArea });
        return;
      }
    }
    updateFormData({ pincode: raw });
  };

  const handleSelectFreeArea = (areaName: string) => {
    const catalogMatch = LOCALITIES_CATALOG.find(
      (l) => l.name.toLowerCase() === areaName.toLowerCase()
    );
    const expectedPin =
      getFreePickupAreaPincode(areaName) || catalogMatch?.pincode || "411030";
    updateFormData({
      area: areaName,
      pincode: expectedPin,
    });
  };

  const handleAreaSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (!val) {
      if (isFreePickupLocality(formData.area)) {
        updateFormData({ area: "", pincode: "" });
      }
      return;
    }
    handleSelectFreeArea(val);
  };

  const getSlotLabel = (slotId: string) => {
    switch (slotId) {
      case "today-express":
        return { label: tSlots("todayExpress"), sub: tSlots("todayExpressSub") };
      case "today-afternoon":
        return { label: tSlots("todayAfternoon"), sub: tSlots("todayAfternoonSub") };
      case "today-evening":
        return { label: tSlots("todayEvening"), sub: tSlots("todayEveningSub") };
      case "tomorrow-morning":
        return { label: tSlots("tomorrowMorning"), sub: tSlots("tomorrowMorningSub") };
      default:
        return { label: slotId, sub: "" };
    }
  };

  const formatDisabledReason = (reason: string | null) => {
    if (!reason) return null;
    if (reason.toLowerCase().includes("closed")) return t("closedToday");
    if (reason.toLowerCase().includes("passed")) return t("slotPassed");
    return reason;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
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
          {t("description")}
        </p>
      </div>

      {/* Free Inspection Notice (when no specific repairs were pre-selected) */}
      {selectedServices.length === 0 && (
        <div className="rounded-xl bg-clean-white border border-border-default/90 p-3.5 sm:p-4 shadow-2xs flex items-center justify-between gap-3">
          <div>
            <span className="font-heading text-xs sm:text-sm font-bold text-tech-slate block">
              {formData.brand} {formData.model}
            </span>
            <span className="text-2xs text-text-secondary">
              {t("freeInspectionSummaryNote")}
            </span>
          </div>
          <span className="inline-flex items-center rounded-full bg-success-light border border-success-border px-2.5 py-1 text-2xs font-bold text-success-text shrink-0">
            Free Inspection (₹0)
          </span>
        </div>
      )}

      {/* Section 1: Service Mode Selection (Doorstep Mobile Pickup vs Shop Drop-Off Free Inspection) */}
      <div className="space-y-2.5">
        <span className="block text-xs font-bold text-tech-slate">
          {t("serviceModeLabel")} <span className="text-flash-orange">*</span>
        </span>
        <div
          role="radiogroup"
          aria-label={t("serviceModeLabel")}
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          {/* Mode 1: Doorstep Mobile Pickup */}
          <button
            type="button"
            role="radio"
            aria-checked={!isWalkIn}
            onClick={() => updateFormData({ serviceMode: "doorstep" })}
            className={`p-3.5 sm:p-4 rounded-xl border text-left transition-all flex items-start gap-3 cursor-pointer ${
              !isWalkIn
                ? "border-flash-orange bg-flash-orange/5 text-tech-slate shadow-xs ring-2 ring-flash-orange/20"
                : "border-border-default bg-clean-white text-tech-slate hover:border-border-strong hover:bg-surface-hover"
            }`}
          >
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl mt-0.5 ${
                !isWalkIn
                  ? "bg-flash-orange text-clean-white"
                  : "bg-mist-gray text-tech-slate"
              }`}
            >
              <Truck className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-heading text-xs sm:text-sm font-bold text-tech-slate">
                  {t("modeDoorstepTitle")}
                </span>
              </div>
              <p className="text-2xs text-text-secondary mt-1 leading-relaxed">
                {t("modeDoorstepSub")}
              </p>
            </div>
          </button>

          {/* Mode 2: Drop Off at Sadashiv Peth Shop (Free Inspection) */}
          <button
            type="button"
            role="radio"
            aria-checked={isWalkIn}
            onClick={() => updateFormData({ serviceMode: "walk_in" })}
            className={`p-3.5 sm:p-4 rounded-xl border text-left transition-all flex items-start gap-3 cursor-pointer ${
              isWalkIn
                ? "border-flash-orange bg-flash-orange/5 text-tech-slate shadow-xs ring-2 ring-flash-orange/20"
                : "border-border-default bg-clean-white text-tech-slate hover:border-border-strong hover:bg-surface-hover"
            }`}
          >
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl mt-0.5 ${
                isWalkIn
                  ? "bg-flash-orange text-clean-white"
                  : "bg-mist-gray text-tech-slate"
              }`}
            >
              <Store className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-heading text-xs sm:text-sm font-bold text-tech-slate">
                  {t("modeDropoffTitle")}
                </span>
                <span className="inline-flex items-center rounded-full bg-success-light px-2 py-0.5 text-[10px] font-bold text-success-text border border-success-border shrink-0">
                  {t("freeInspectionBadge")}
                </span>
              </div>
              <p className="text-2xs text-text-secondary mt-1 leading-relaxed">
                {t("modeDropoffSub")}
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Section 2: Time Slot Selection */}
      <div className="space-y-3 pt-4 border-t border-border-default/70">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-flash-orange shrink-0" aria-hidden="true" />
            <span className="text-xs font-bold text-tech-slate">
              {isWalkIn ? t("slotQuestionDropoff") : t("slotQuestion")}{" "}
              <span className="text-flash-orange">*</span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              const nextVal = !useCustomSlot;
              setUseCustomSlot(nextVal);
              if (nextVal && formData.date < minSelectableDate) {
                updateFormData({ date: minSelectableDate });
              }
            }}
            className="text-xs font-bold text-flash-orange hover:underline cursor-pointer"
          >
            {useCustomSlot ? t("quickSlotsBtn") : t("customSlotBtn")}
          </button>
        </div>

        {!useCustomSlot ? (
          <div>
            <div
              role="radiogroup"
              aria-label={isWalkIn ? t("slotQuestionDropoff") : t("slotQuestion")}
              className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3"
            >
              {QUICK_SLOTS.map((slotItem) => {
                const isSelected = selectedSlotId === slotItem.id;
                const IconComp = getSlotIcon(slotItem.id);
                const isAvailable = isSlotAvailable(slotItem.id);
                const disabledReason = getSlotDisabledReason(slotItem.id);
                const { label, sub } = getSlotLabel(slotItem.id);

                return (
                  <button
                    type="button"
                    key={slotItem.id}
                    role="radio"
                    aria-checked={isSelected}
                    disabled={!isAvailable}
                    onClick={() => {
                      if (isAvailable) handleSelectQuickSlot(slotItem);
                    }}
                    className={`p-3 sm:p-3.5 rounded-xl text-left border transition-all flex flex-col justify-between min-h-[68px] sm:min-h-[76px] ${
                      !isAvailable
                        ? "border-border-default bg-surface-hover/60 text-text-muted cursor-not-allowed select-none opacity-60"
                        : isSelected
                        ? "border-flash-orange bg-flash-orange/5 text-tech-slate shadow-xs ring-2 ring-flash-orange/20 cursor-pointer"
                        : "border-border-default bg-clean-white text-tech-slate hover:border-border-strong hover:bg-surface-hover cursor-pointer focus-visible:ring-2 focus-visible:ring-flash-orange focus-visible:outline-hidden"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${
                            !isAvailable
                              ? "bg-surface-disabled text-text-muted"
                              : isSelected
                              ? "bg-flash-orange text-clean-white"
                              : "bg-mist-gray text-tech-slate"
                          }`}
                        >
                          <IconComp className="h-3.5 w-3.5" aria-hidden="true" />
                        </div>
                        <span
                          className={`text-xs font-bold leading-tight truncate ${
                            !isAvailable
                              ? "text-text-muted"
                              : isSelected
                              ? "text-flash-orange"
                              : "text-tech-slate"
                          }`}
                        >
                          {label}
                        </span>
                      </div>

                      {!isAvailable && disabledReason && (
                        <span className="text-[10px] font-semibold text-text-muted bg-surface-disabled px-1.5 py-0.5 rounded-md shrink-0">
                          {formatDisabledReason(disabledReason)}
                        </span>
                      )}
                    </div>

                    <div
                      className={`text-[11px] sm:text-2xs font-semibold mt-1.5 sm:mt-2 pl-8 ${
                        !isAvailable ? "text-text-muted line-through decoration-border-strong" : "text-text-muted"
                      }`}
                    >
                      {sub}
                    </div>
                  </button>
                );
              })}
            </div>
            {(dateError || timeSlotError) && (
              <p role="alert" className="mt-2 text-2xs text-error flex items-center gap-1.5 font-medium animate-in fade-in duration-150">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{dateError || timeSlotError}</span>
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-elevated-surface border border-border-default">
              <div>
                <label
                  htmlFor="customDate"
                  className="block text-2xs font-semibold text-text-muted mb-1.5"
                >
                  {t("selectDateLabel")}
                </label>
                <input
                  id="customDate"
                  type="date"
                  min={minSelectableDate}
                  max={maxSelectableDate}
                  value={formData.date}
                  aria-invalid={Boolean(dateError)}
                  aria-describedby={dateError ? "custom-date-error" : undefined}
                  onChange={(e) => {
                    const newDate = e.target.value;
                    let nextSlot = formData.timeSlot;
                    if (newDate === todayStr && !isTimeWindowAvailableForDate(formData.timeSlot, todayStr)) {
                      if (isTimeWindowAvailableForDate("Morning (10:00 AM - 1:00 PM)", todayStr)) {
                        nextSlot = "Morning (10:00 AM - 1:00 PM)";
                      } else if (isTimeWindowAvailableForDate("Afternoon (1:00 PM - 4:00 PM)", todayStr)) {
                        nextSlot = "Afternoon (1:00 PM - 4:00 PM)";
                      } else if (isTimeWindowAvailableForDate("Evening (4:00 PM - 8:00 PM)", todayStr)) {
                        nextSlot = "Evening (4:00 PM - 8:00 PM)";
                      }
                    }
                    updateFormData({ date: newDate, timeSlot: nextSlot });
                  }}
                  className={`w-full h-11 rounded-xl border px-3 text-xs font-semibold text-tech-slate focus-visible:ring-2 focus-visible:outline-hidden ${
                    dateError
                      ? "border-error bg-error-light/40 focus-visible:ring-error"
                      : "border-border-default bg-clean-white focus-visible:ring-flash-orange"
                  }`}
                />
                {dateError && (
                  <p id="custom-date-error" className="mt-1 text-2xs text-error flex items-center gap-1 font-medium animate-in fade-in duration-150">
                    <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{dateError}</span>
                  </p>
                )}
              </div>
              <div>
                <label
                  htmlFor="customSlot"
                  className="block text-2xs font-semibold text-text-muted mb-1.5"
                >
                  {t("timeWindowLabel")}
                </label>
                <select
                  id="customSlot"
                  value={formData.timeSlot}
                  aria-invalid={Boolean(timeSlotError)}
                  aria-describedby={timeSlotError ? "custom-slot-error" : undefined}
                  onChange={(e) => updateFormData({ timeSlot: e.target.value })}
                  className={`w-full h-11 rounded-xl border px-3 text-xs font-semibold text-tech-slate cursor-pointer focus-visible:ring-2 focus-visible:outline-hidden ${
                    timeSlotError
                      ? "border-error bg-error-light/40 focus-visible:ring-error"
                      : "border-border-default bg-clean-white focus-visible:ring-flash-orange"
                  }`}
                >
                  <option
                    value="Morning (10:00 AM - 1:00 PM)"
                    disabled={formData.date === todayStr && !isTimeWindowAvailableForDate("Morning (10:00 AM - 1:00 PM)", todayStr)}
                  >
                    Morning (10:00 AM – 1:00 PM) {formData.date === todayStr && !isTimeWindowAvailableForDate("Morning (10:00 AM - 1:00 PM)", todayStr) ? t("passedBadge") : ""}
                  </option>
                  <option
                    value="Afternoon (1:00 PM - 4:00 PM)"
                    disabled={formData.date === todayStr && !isTimeWindowAvailableForDate("Afternoon (1:00 PM - 4:00 PM)", todayStr)}
                  >
                    Afternoon (1:00 PM – 4:00 PM) {formData.date === todayStr && !isTimeWindowAvailableForDate("Afternoon (1:00 PM - 4:00 PM)", todayStr) ? t("passedBadge") : ""}
                  </option>
                  <option
                    value="Evening (4:00 PM - 8:00 PM)"
                    disabled={formData.date === todayStr && !isTimeWindowAvailableForDate("Evening (4:00 PM - 8:00 PM)", todayStr)}
                  >
                    Evening (4:00 PM – 8:00 PM) {formData.date === todayStr && !isTimeWindowAvailableForDate("Evening (4:00 PM - 8:00 PM)", todayStr) ? t("passedBadge") : ""}
                  </option>
                </select>
                {timeSlotError && (
                  <p id="custom-slot-error" className="mt-1 text-2xs text-error flex items-center gap-1 font-medium animate-in fade-in duration-150">
                    <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{timeSlotError}</span>
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Section 3: Location Details (Doorstep Pickup Address OR Shop Drop-Off Details) */}
      {isWalkIn ? (
        <div className="space-y-3.5 pt-5 border-t border-border-default/70">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Store className="h-4 w-4 text-flash-orange shrink-0" aria-hidden="true" />
              <span className="text-xs font-bold text-tech-slate">
                {t("dropoffHubHeading")}
              </span>
            </div>
            <span className="text-2xs font-bold text-success-text bg-success-light border border-success-border px-2.5 py-0.5 rounded-full inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3 w-3 text-success" aria-hidden="true" />
              <span>{t("freeInspectionBadge")}</span>
            </span>
          </div>

          <div className="rounded-2xl border border-border-default bg-elevated-surface p-4 sm:p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="font-heading text-xs sm:text-sm font-bold text-tech-slate">
                  {contactConfig.brand} — {contactConfig.address.locality} Lab & Service Center
                </p>
                <p className="text-xs text-text-secondary mt-0.5">
                  {contactConfig.address.full} ({contactConfig.address.landmark})
                </p>
                <p className="text-2xs font-semibold text-text-muted mt-1">
                  {contactConfig.hours.display}
                </p>
              </div>
              <a
                href={contactConfig.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-clean-white border border-border-default px-3.5 py-2 text-xs font-bold text-tech-slate hover:border-flash-orange hover:text-flash-orange transition-colors shrink-0 self-start sm:self-center shadow-2xs"
              >
                <MapPin className="h-3.5 w-3.5 text-flash-orange" />
                <span>{t("getDirectionsBtn")}</span>
                <ExternalLink className="h-3 w-3 opacity-60" />
              </a>
            </div>

            <div className="pt-2.5 border-t border-border-default/70 text-2xs sm:text-xs text-text-secondary leading-relaxed">
              {t("dropoffAssurance")}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4 pt-5 border-t border-border-default/70">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-flash-orange shrink-0" aria-hidden="true" />
            <span className="text-xs font-bold text-tech-slate">
              {t("addressHeading")} <span className="text-flash-orange">*</span>
            </span>
          </div>

          {/* 2km Free Pickup Zone Quick Select Dropdown */}
          <div>
            <label
              htmlFor="areaSelect"
              className="block text-2xs font-semibold text-text-muted mb-1.5"
            >
              {t("areaSelectLabel")}
            </label>
            <div className="relative">
              <select
                id="areaSelect"
                value={areaSelectValue}
                onChange={handleAreaSelectChange}
                className="w-full h-11 appearance-none rounded-xl border border-border-default bg-elevated-surface pl-3.5 pr-9 text-xs sm:text-sm font-medium text-tech-slate focus:bg-clean-white focus-visible:ring-2 focus-visible:ring-flash-orange focus-visible:outline-hidden transition-colors cursor-pointer"
              >
                <option value="">{t("areaSelectPlaceholder")}</option>
                <optgroup label={t("freeZoneOptgroup")}>
                  {FREE_PICKUP_AREAS.map((areaName) => (
                    <option key={areaName} value={areaName}>
                      {areaName}
                    </option>
                  ))}
                </optgroup>
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted"
                aria-hidden="true"
              />
            </div>
          </div>

          {/* Pune Area / Locality + Pincode */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Locality / Area Text Input */}
            <div>
              <label
                htmlFor="area"
                className="block text-2xs font-semibold text-text-muted mb-1.5"
              >
                {t("areaLabel")} <span className="text-flash-orange">*</span>
              </label>
              <input
                id="area"
                type="text"
                required
                placeholder={t("areaPlaceholder")}
                value={formData.area}
                onChange={(e) => updateFormData({ area: e.target.value })}
                aria-invalid={Boolean(areaError)}
                aria-describedby={areaError ? "area-error" : undefined}
                className={`w-full h-11 rounded-xl border px-3.5 text-xs sm:text-sm font-medium text-tech-slate placeholder:text-text-muted focus:bg-clean-white focus-visible:ring-2 focus-visible:outline-hidden transition-colors ${
                  areaError
                    ? "border-error bg-error-light/40 focus-visible:ring-error"
                    : "border-border-default bg-elevated-surface focus-visible:ring-flash-orange"
                }`}
              />
              {areaError && (
                <p
                  id="area-error"
                  className="mt-1.5 text-2xs text-error flex items-center gap-1 font-medium animate-in fade-in duration-150"
                >
                  <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{areaError}</span>
                </p>
              )}
            </div>

            {/* Pincode Input */}
            <div>
              <label
                htmlFor="pincode"
                className="block text-2xs font-semibold text-text-muted mb-1.5"
              >
                {t("pincodeLabel")} <span className="text-flash-orange">*</span>
              </label>
              <input
                id="pincode"
                type="text"
                required
                inputMode="numeric"
                maxLength={6}
                placeholder={t("pincodePlaceholder")}
                value={formData.pincode}
                onChange={handlePincodeChange}
                aria-invalid={Boolean(pincodeError || isOutOfArea)}
                aria-describedby={
                  pincodeError
                    ? "pincode-error"
                    : isOutOfArea
                    ? "pincode-out-of-area"
                    : isPuneValid
                    ? "pincode-zone-status"
                    : undefined
                }
                className={`w-full h-11 rounded-xl border px-3.5 text-xs sm:text-sm font-medium text-tech-slate placeholder:text-text-muted focus:bg-clean-white focus-visible:ring-2 focus-visible:outline-hidden transition-colors ${
                  pincodeError || isOutOfArea
                    ? "border-error bg-error-light/40 focus-visible:ring-error"
                    : isPuneValid && isSelectedAreaFreeZone
                    ? "border-success bg-success-light/40 focus-visible:ring-success"
                    : isPuneValid
                    ? "border-flash-orange/60 bg-flash-orange/5 focus-visible:ring-flash-orange"
                    : "border-border-default bg-elevated-surface focus-visible:ring-flash-orange"
                }`}
              />
              {pincodeError && (
                <p
                  id="pincode-error"
                  className="mt-1.5 text-2xs text-error flex items-center gap-1 font-medium animate-in fade-in duration-150"
                >
                  <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{pincodeError}</span>
                </p>
              )}

              {/* Inline 2km Radius Pincode Status */}
              {isPuneValid && !pincodeError && (
                <p
                  id="pincode-zone-status"
                  className={`mt-1.5 text-2xs flex items-center gap-1 font-semibold animate-in fade-in duration-150 ${
                    isSelectedAreaFreeZone ? "text-success-text" : "text-flash-orange"
                  }`}
                >
                  {isSelectedAreaFreeZone ? (
                    <>
                      <CheckCircle2 className="h-3 w-3 shrink-0 text-success" aria-hidden="true" />
                      <span>{t("pincodeFreeZoneBadge")}</span>
                    </>
                  ) : (
                    <>
                      <Info className="h-3 w-3 shrink-0 text-flash-orange" aria-hidden="true" />
                      <span>{t("pincodeNominalZoneBadge")}</span>
                    </>
                  )}
                </p>
              )}

              {/* Real-time Out-of-Pune Service Area Notice */}
              {isOutOfArea && !pincodeError && (
                <div
                  id="pincode-out-of-area"
                  role="alert"
                  className="mt-1.5 rounded-xl bg-error-light border border-error-border p-2.5 flex items-start gap-2 text-2xs text-error animate-in fade-in duration-150"
                >
                  <AlertCircle className="h-3.5 w-3.5 text-error shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-bold">
                      {t("outOfAreaHeading", { pincode: cleanPincode })}
                    </p>
                    <p className="text-text-secondary mt-0.5 leading-snug">
                      {t("serviceUnavailableNotice", { pincode: cleanPincode })}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Dynamic Pickup Coverage Notice: 2km Free Zone vs Outside 2km (₹99+ Subject to Distance) */}
          {isSelectedAreaFreeZone && !isOutOfArea && (
            <div className="rounded-xl bg-success-light border border-success-border px-3.5 py-2.5 flex items-center gap-2 text-2xs sm:text-xs text-success-text font-semibold animate-in fade-in duration-150">
              <CheckCircle2 className="h-4 w-4 text-success shrink-0" aria-hidden="true" />
              <span>
                {t("freeZoneMatchedNotice", {
                  locality: formData.area.trim() || matchedLocality?.primaryArea || "Sadashiv Peth",
                })}
              </span>
            </div>
          )}

          {showNominalPickupGuidance && (
            <div className="rounded-xl bg-flash-orange/5 border border-flash-orange/30 p-3.5 sm:p-4 space-y-2.5 animate-in fade-in duration-150">
              <div className="flex items-start gap-2.5">
                <Info className="h-4 w-4 text-flash-orange shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1.5 text-2xs sm:text-xs text-text-secondary leading-relaxed flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-tech-slate">
                      {t("nominalPickupHeading", {
                        locality: displayNominalLocality,
                      })}
                    </p>
                    <span className="inline-flex items-center rounded-full bg-flash-orange/15 border border-flash-orange/30 px-2.5 py-0.5 text-[10px] font-extrabold text-flash-orange shrink-0">
                      {t("nominalChargePill")}
                    </span>
                  </div>
                  <p>
                    {t("nominalPickupBody", {
                      locality: displayNominalLocality,
                    })}
                  </p>
                </div>
              </div>
              <div className="pl-6.5 pt-0.5">
                <button
                  type="button"
                  onClick={() => updateFormData({ serviceMode: "walk_in" })}
                  className="inline-flex items-center gap-1.5 text-2xs sm:text-xs font-bold text-flash-orange hover:underline cursor-pointer"
                >
                  <Store className="h-3.5 w-3.5" />
                  <span>{t("switchToDropoffBtn")}</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          )}

          {/* Street Address Input */}
          <div>
            <label
              htmlFor="streetAddress"
              className="block text-2xs font-semibold text-text-muted mb-1.5"
            >
              {t("streetAddressLabel")} <span className="text-flash-orange">*</span>
            </label>
            <input
              id="streetAddress"
              type="text"
              required
              autoComplete="street-address"
              placeholder={t("streetAddressPlaceholder")}
              value={formData.streetAddress}
              onChange={(e) => updateFormData({ streetAddress: e.target.value })}
              aria-invalid={Boolean(addressError)}
              aria-describedby={addressError ? "address-error" : "address-hint"}
              className={`w-full h-11 rounded-xl border px-3.5 text-xs sm:text-sm font-medium text-tech-slate placeholder:text-text-muted focus:bg-clean-white focus-visible:ring-2 focus-visible:outline-hidden transition-colors ${
                addressError
                  ? "border-error bg-error-light/40 focus-visible:ring-error"
                  : "border-border-default bg-elevated-surface focus-visible:ring-flash-orange"
              }`}
            />
            {addressError ? (
              <p
                id="address-error"
                className="mt-1.5 text-2xs text-error flex items-center gap-1 font-medium animate-in fade-in duration-150"
              >
                <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{addressError}</span>
              </p>
            ) : (
              <p id="address-hint" className="mt-1.5 text-2xs text-text-muted leading-relaxed">
                {t("streetAddressHint")}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Section 4: Contact Details */}
      <div className="space-y-3 pt-5 border-t border-border-default/70">
        <div className="flex items-center gap-2">
          <Phone className="h-4 w-4 text-flash-orange shrink-0" aria-hidden="true" />
          <span className="text-xs font-bold text-tech-slate">
            {t("contactHeading")} <span className="text-flash-orange">*</span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="name"
              className="block text-2xs font-semibold text-text-muted mb-1.5"
            >
              {t("nameLabel")} <span className="text-flash-orange">*</span>
            </label>
            <input
              id="name"
              type="text"
              required
              autoComplete="name"
              placeholder={t("namePlaceholder")}
              value={formData.name}
              onChange={(e) => updateFormData({ name: e.target.value })}
              aria-invalid={Boolean(nameError)}
              aria-describedby={nameError ? "name-error" : undefined}
              className={`w-full h-11 rounded-xl border px-3.5 text-xs sm:text-sm font-medium text-tech-slate placeholder:text-text-muted focus:bg-clean-white focus-visible:ring-2 focus-visible:outline-hidden transition-colors ${
                nameError
                  ? "border-error bg-error-light/40 focus-visible:ring-error"
                  : "border-border-default bg-elevated-surface focus-visible:ring-flash-orange"
              }`}
            />
            {nameError && (
              <p id="name-error" className="mt-1 text-2xs text-error flex items-center gap-1 font-medium animate-in fade-in duration-150">
                <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{nameError}</span>
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="phone"
              className="block text-2xs font-semibold text-text-muted mb-1.5"
            >
              {t("phoneLabel")} <span className="text-flash-orange">*</span>
            </label>
            <div
              className={`relative flex h-11 rounded-xl border transition-colors focus-within:bg-clean-white focus-within:ring-2 ${
                phoneError
                  ? "border-error bg-error-light/40 focus-within:ring-error"
                  : "border-border-default bg-elevated-surface focus-within:ring-flash-orange"
              }`}
            >
              <span className="inline-flex items-center px-3 text-xs font-bold text-text-muted border-r border-border-default select-none">
                +91
              </span>
              <input
                id="phone"
                type="tel"
                required
                inputMode="tel"
                autoComplete="tel"
                spellCheck={false}
                maxLength={10}
                placeholder={t("phonePlaceholder")}
                value={formData.phone}
                onChange={handlePhoneChange}
                aria-invalid={Boolean(phoneError)}
                aria-describedby={phoneError ? "phone-error" : undefined}
                className="w-full bg-transparent px-3 text-xs sm:text-sm font-medium text-tech-slate placeholder:text-text-muted focus:outline-hidden"
              />
            </div>
            {phoneError && (
              <p id="phone-error" className="mt-1 text-2xs text-error flex items-center gap-1 font-medium animate-in fade-in duration-150">
                <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{phoneError}</span>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Pre-Confirmation Estimated Cost Summary */}
      <div className="rounded-2xl border border-border-default bg-elevated-surface/80 p-4 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-border-default/70">
          <h3 className="font-heading text-xs sm:text-sm font-extrabold text-tech-slate">
            {t("costSummaryTitle")}
          </h3>
          <span className="text-2xs sm:text-xs font-bold text-text-muted">
            {formData.brand}
            {formData.model ? ` ${formData.model}` : ""}
          </span>
        </div>

        <div className="space-y-2 text-xs">
          {selectedServices.length > 0 ? (
            pricingBreakdown.itemizedPrices.map((item) => (
              <div
                key={item.service.slug}
                className="flex items-center justify-between gap-3 text-tech-slate"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <CheckCircle2 className="h-3.5 w-3.5 text-flash-orange shrink-0" aria-hidden="true" />
                  <span className="font-medium truncate">{item.service.name}</span>
                  {item.isDiscounted && (
                    <span className="text-[10px] font-bold text-success shrink-0">
                      ({item.discountPercent}% Off)
                    </span>
                  )}
                </div>
                <div className="text-right shrink-0 tabular-nums">
                  <span className="font-mono font-bold">
                    ₹{item.discountedPrice.toLocaleString("en-IN")}
                  </span>
                  {item.isDiscounted && (
                    <span className="ml-1.5 text-2xs text-text-muted line-through">
                      ₹{item.originalPrice.toLocaleString("en-IN")}
                    </span>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="flex items-center justify-between gap-3 text-tech-slate">
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle2 className="h-3.5 w-3.5 text-success shrink-0" aria-hidden="true" />
                <span className="font-medium truncate">{t("freeInspectionRow")}</span>
              </div>
              <span className="font-mono font-bold text-success shrink-0">
                {t("pickupValFree")}
              </span>
            </div>
          )}

          {pricingBreakdown.comboDiscount > 0 && (
            <div className="flex items-center justify-between gap-3 text-xs text-text-muted pt-1">
              <span>{t("comboDiscountLabel")}</span>
              <span className="font-mono font-bold text-success tabular-nums shrink-0">
                -₹{pricingBreakdown.comboDiscount.toLocaleString("en-IN")}
              </span>
            </div>
          )}

          {/* Pickup / Drop-Off Logistics Row */}
          <div className="flex items-center justify-between gap-3 text-xs text-text-secondary pt-1">
            <span>
              {isWalkIn
                ? t("pickupRowDropoff")
                : isSelectedAreaFreeZone
                ? t("pickupRowFree2km")
                : t("pickupRowNominal")}
            </span>
            <span
              className={`font-semibold shrink-0 ${
                isWalkIn || isSelectedAreaFreeZone
                  ? "text-success-text font-bold"
                  : "text-flash-orange font-bold"
              }`}
            >
              {isWalkIn || isSelectedAreaFreeZone
                ? t("pickupValFree")
                : t("pickupValNominal")}
            </span>
          </div>
        </div>

        <div className="pt-3 border-t border-border-default flex items-center justify-between gap-3">
          <div>
            <span className="font-heading text-xs sm:text-sm font-bold text-tech-slate block">
              {t("totalCostLabel")}
            </span>
            <span className="text-[11px] text-text-muted font-medium">
              {t("totalCostNote")}
            </span>
          </div>
          <span className="font-heading text-lg sm:text-2xl font-black text-tech-slate tabular-nums shrink-0">
            {pricingBreakdown.estimatedTotal > 0
              ? `₹${pricingBreakdown.estimatedTotal.toLocaleString("en-IN")}`
              : "₹0"}
          </span>
        </div>
      </div>

      {/* Form Action Buttons (Sticky on Mobile with Live Total) */}
      <div className="sticky bottom-0 -mx-4 -mb-5 sm:mb-0 sm:mx-0 px-4 py-3.5 sm:p-0 sm:pt-6 sm:static bg-clean-white/95 backdrop-blur-md sm:bg-transparent border-t border-border-default/70 flex items-center justify-between gap-3 z-10 transition-all">
        <button
          type="button"
          onClick={goToPrevStage}
          className="h-11 inline-flex items-center gap-1.5 rounded-xl border border-border-default px-3.5 sm:px-4 text-xs sm:text-sm font-bold text-tech-slate hover:bg-surface-hover cursor-pointer transition-colors shrink-0"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">{t("backBtn")}</span>
          <span className="sm:hidden">{t("backShort")}</span>
        </button>

        <div className="sm:hidden text-left min-w-0 flex-1 pl-1">
          <span className="text-[10px] font-semibold text-text-muted block leading-tight">
            {t("totalCostLabel")}
          </span>
          <span className="font-heading text-sm font-black text-tech-slate tabular-nums">
            {pricingBreakdown.estimatedTotal > 0
              ? `₹${pricingBreakdown.estimatedTotal.toLocaleString("en-IN")}`
              : t("pickupValFree")}
          </span>
        </div>

        <button
          type="submit"
          disabled={isSubmitting || isOutOfArea}
          className="h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-flash-orange px-5 sm:px-8 text-xs sm:text-sm font-black text-clean-white shadow-md shadow-flash-orange/20 hover:bg-flash-orange-hover hover:shadow-lg active:scale-[0.99] transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-flash-orange focus-visible:outline-hidden disabled:opacity-60 disabled:cursor-not-allowed shrink-0"
        >
          <span>{isSubmitting ? t("confirmingBtn") : t("confirmBtn")}</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}

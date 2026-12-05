"use client";

import React, { useEffect, useRef } from "react";
import { AlertCircle, Phone, Loader2, ShieldAlert } from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import contactConfig from "@/config/contact";
import { formatIstDisplayDate } from "@/lib/date";
import type { BrandItem, ServiceItem } from "./types";
import {
  BookingWizardProvider,
  useBookingWizard,
} from "./BookingWizardContext";
import WizardProgress from "./WizardProgress";
import WizardDeviceSummary from "./WizardDeviceSummary";
import StageDeviceSelect from "./StageDeviceSelect";
import StageServiceSelect from "./StageServiceSelect";
import StageConfirmBooking from "./StageConfirmBooking";
import { FormLoadingState, FormSuccessState } from "@/components/ui/form-states";

function BookingWizardContent() {
  const t = useTranslations("RepairPage.status");
  const tSummary = useTranslations("RepairPage.summary");
  const tStage3 = useTranslations("RepairPage.stage3");
  const locale = useLocale();
  const {
    currentStage,
    errorMessage,
    setErrorMessage,
    tamperWarning,
    setTamperWarning,
    isSubmitting,
    isPrefilling,
    isLoadingModels,
    isSyncingUrl,
    bookingSuccess,
    formData,
    dynamicPrice,
    selectedService,
    selectedServices,
    resetWizard,
  } = useBookingWizard();

  const errorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (errorMessage && errorRef.current) {
      errorRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [errorMessage]);

  if (isPrefilling) {
    return (
      <div className="w-full max-w-7xl mx-auto">
        <div className="sm:rounded-3xl border-y sm:border border-border-default/90 bg-clean-white px-6 py-16 sm:py-24 sm:shadow-sm flex flex-col items-center justify-center text-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-flash-orange/10 border border-flash-orange/20">
            <Loader2
              className="h-6 w-6 animate-spin text-flash-orange"
              aria-hidden="true"
            />
          </div>
          <p className="font-heading text-sm sm:text-base font-extrabold text-tech-slate">
            {tSummary("prefillingTitle")}
          </p>
          <p className="text-xs text-text-muted max-w-sm">
            {tSummary("prefillingSubtitle")}
          </p>
        </div>
      </div>
    );
  }

  if (isSubmitting) {
    return (
      <FormLoadingState
        title={t("loadingTitle")}
        subtitle={t("loadingSubtitle")}
      />
    );
  }

  if (bookingSuccess) {
    const estimatedCost = dynamicPrice || selectedService?.startingPrice || 0;
    const confirmedDateStr = bookingSuccess.slotDate || formData.date;
    const formattedDate = formatIstDisplayDate(confirmedDateStr, locale);
    const confirmedTimeSlot = bookingSuccess.timeSlot || formData.timeSlot;
    const isWalkIn = formData.serviceMode === "walk_in";

    return (
      <FormSuccessState
        layout="wide"
        title={isWalkIn ? t("successTitleDropoff") : t("successTitle")}
        subtitle={isWalkIn ? t("successSubtitleDropoff") : t("successSubtitle")}
        referenceCode={bookingSuccess.bookingReference}
        referenceLabel={t("refLabel")}
        summaryDetails={[
          { label: t("summaryDevice"), value: `${formData.brand} ${formData.model}`.trim() },
          {
            label: t("summaryRepair"),
            value:
              selectedServices.length > 0
                ? selectedServices.map((s) => s.name).join(", ")
                : formData.issueDescription || t("defaultRepairDesc"),
          },
          { label: t("summarySlot"), value: `${formattedDate} • ${confirmedTimeSlot}` },
          {
            label: isWalkIn ? t("summaryDropoffHub") : t("summaryAddress"),
            value: isWalkIn
              ? contactConfig.address.full
              : formData.streetAddress?.trim()
              ? `${formData.streetAddress.trim()}, ${formData.area?.trim() ? `${formData.area.trim()}, ` : ""}Pune - ${formData.pincode?.trim() || ""}`
              : t("tobeConfirmedOnCall"),
          },
          ...(estimatedCost > 0
            ? [
                {
                  label: t("summaryEstimatedCost"),
                  value: `₹${estimatedCost.toLocaleString("en-IN")}`,
                },
              ]
            : []),
        ]}
        onReset={resetWizard}
        resetLabel={t("bookAnother")}
      />
    );
  }

  const showSyncSpinner = isSyncingUrl || isLoadingModels;

  return (
    <div className="w-full max-w-7xl mx-auto">
      {/* 3-Stage Progress Stepper */}
      <WizardProgress />

      {/* Fixed-height Live Feedback Strip (Data Loading / URL Param Sync Spinner) */}
      <div
        aria-live="polite"
        className="h-6 mb-2 px-3 sm:px-1 flex items-center justify-end"
      >
        <div
          className={`inline-flex items-center gap-1.5 rounded-full bg-clean-white border border-border-default/80 px-2.5 py-0.5 text-[11px] font-semibold text-text-muted shadow-2xs transition-opacity duration-200 ${
            showSyncSpinner ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        >
          <Loader2
            className="h-3 w-3 animate-spin text-flash-orange shrink-0"
            aria-hidden="true"
          />
          <span>
            {isLoadingModels ? tSummary("loadingModels") : tSummary("syncing")}
          </span>
        </div>
      </div>

      {/* Main Booking Card (full-bleed on mobile, spacious on desktop) */}
      <div className="sm:rounded-3xl border-y sm:border border-border-default/90 bg-clean-white px-4 py-5 sm:p-8 lg:p-10 sm:shadow-sm">
        {/* Tampered / Invalid URL Param Warning */}
        {tamperWarning && (
          <div
            role="status"
            aria-live="polite"
            className="mb-5 rounded-xl bg-warning-light border border-warning-border p-3.5 sm:p-4 flex items-start sm:items-center justify-between gap-3 text-xs sm:text-sm text-warning-text font-medium animate-in fade-in shadow-2xs"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <ShieldAlert className="h-4 w-4 shrink-0 text-warning mt-0.5 sm:mt-0" aria-hidden="true" />
              <span className="leading-snug">{tStage3("tamperWarning")}</span>
            </div>
            <button
              type="button"
              onClick={() => setTamperWarning(false)}
              className="text-xs font-bold text-warning-text hover:text-tech-slate cursor-pointer shrink-0 ml-2"
              aria-label="Dismiss notice"
            >
              Dismiss
            </button>
          </div>
        )}
        {/* Error Alert */}
        {errorMessage && (
          <div
            ref={errorRef}
            role="alert"
            aria-live="assertive"
            className="mb-5 rounded-xl bg-error-light border border-error-border p-3.5 sm:p-4 flex items-start sm:items-center justify-between gap-3 text-xs sm:text-sm text-error-text font-medium animate-in fade-in scroll-mt-24 shadow-2xs"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <AlertCircle className="h-4 w-4 shrink-0 text-error mt-0.5 sm:mt-0" aria-hidden="true" />
              <span className="leading-snug">{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMessage("")}
              className="text-xs font-bold text-error hover:text-error-text cursor-pointer shrink-0 ml-2"
              aria-label="Dismiss error"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Dynamic Selection Breadcrumb / Summary */}
        <WizardDeviceSummary />

        {/* Stage Content */}
        {currentStage === 1 && <StageDeviceSelect />}
        {currentStage === 2 && <StageServiceSelect />}
        {currentStage === 3 && <StageConfirmBooking />}
      </div>

      {/* Direct Phone Helpline Support */}
      <div className="mt-5 mb-2 text-center px-4">
        <p className="text-xs text-text-muted">
          {t("preferCall")}{" "}
          <a
            href={`tel:${contactConfig.phone.value}`}
            className="font-bold text-flash-orange hover:underline inline-flex items-center gap-1 font-mono ml-1"
          >
            <Phone className="h-3.5 w-3.5" />
            <span>{contactConfig.phone.display}</span>
          </a>
        </p>
      </div>
    </div>
  );
}

interface StepByStepBookingWizardProps {
  initialBrands?: BrandItem[];
  initialServices?: ServiceItem[];
}

export default function StepByStepBookingWizard({
  initialBrands = [],
  initialServices = [],
}: StepByStepBookingWizardProps) {
  return (
    <BookingWizardProvider
      initialBrands={initialBrands}
      initialServices={initialServices}
    >
      <BookingWizardContent />
    </BookingWizardProvider>
  );
}

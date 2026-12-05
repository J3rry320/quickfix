"use client";

import React, { useState, useEffect, useRef } from "react";
import { CheckCircle2, Check, Copy, MessageSquare, Phone, RotateCcw } from "lucide-react";
import contactConfig from "@/config/contact";

export interface FormSuccessSummaryItem {
  label: string;
  value: string;
}

export interface FormSuccessStateProps {
  title?: string;
  subtitle?: string;
  badgeLabel?: string;
  referenceCode?: string;
  referenceLabel?: string;
  summaryDetails?: FormSuccessSummaryItem[];
  onReset?: () => void;
  resetLabel?: string;
  whatsappUrl?: string;
  whatsappLabel?: string;
  phoneValue?: string;
  phoneDisplay?: string;
  layout?: "compact" | "wide";
  className?: string;
  autoScroll?: boolean;
}

export default function FormSuccessState({
  title = "Request Received Successfully!",
  subtitle = "Thank you! We have received your request and will contact you shortly.",
  badgeLabel,
  referenceCode,
  referenceLabel = "Booking Reference",
  summaryDetails,
  onReset,
  resetLabel = "Submit Another Request",
  whatsappUrl,
  whatsappLabel = "Chat on WhatsApp for Live ETA",
  phoneValue = contactConfig.phone.value,
  phoneDisplay = contactConfig.phone.display,
  layout = "compact",
  className = "",
  autoScroll = true,
}: FormSuccessStateProps) {
  const [copiedRef, setCopiedRef] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoScroll && containerRef.current) {
      containerRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [autoScroll]);

  const handleCopy = () => {
    if (!referenceCode) return;
    navigator.clipboard.writeText(referenceCode);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2500);
  };

  const defaultWhatsappUrl =
    whatsappUrl ||
    (referenceCode
      ? contactConfig.whatsapp.getBookingUrl(referenceCode)
      : contactConfig.whatsapp.getDefaultUrl("Hi QuickFix, I just submitted an inquiry on your website."));

  const isWide = layout === "wide";
  const hasSummary = Boolean(summaryDetails && summaryDetails.length > 0);

  const headerAndRefBlock = (
    <div className={isWide && hasSummary ? "lg:col-span-5 lg:col-start-1 lg:row-start-1" : ""}>
      <div
        className={`flex flex-col ${
          isWide && hasSummary ? "items-center lg:items-start text-center lg:text-left" : "items-center text-center"
        }`}
      >
        <div className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-success-light text-success mb-3 border border-success-border shadow-2xs">
          <CheckCircle2 className="h-7 w-7 sm:h-8 sm:w-8 stroke-[2.2]" aria-hidden="true" />
        </div>

        {badgeLabel && (
          <span className="mb-2 inline-flex items-center rounded-full bg-success-light px-3 py-0.5 text-[11px] font-bold text-success-text border border-success-border">
            {badgeLabel}
          </span>
        )}

        <h2 className="font-heading text-xl sm:text-2xl font-bold text-tech-slate tracking-tight">
          {title}
        </h2>

        {subtitle && (
          <p
            className={`mt-1.5 text-xs sm:text-sm text-text-muted font-body leading-relaxed ${
              isWide && hasSummary ? "max-w-md lg:max-w-none" : "max-w-sm mx-auto"
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>

      {/* Reference Code Card */}
      {referenceCode && (
        <div className="mt-4 rounded-2xl bg-mist-gray border border-border-default p-3 sm:p-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-3 text-left">
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted block leading-tight">
              {referenceLabel}
            </span>
            <span className="font-mono text-base sm:text-lg font-black text-tech-slate tracking-wider block truncate select-all leading-tight mt-0.5">
              {referenceCode}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy reference code"
            className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer shadow-2xs active:scale-95 ${
              copiedRef
                ? "bg-success-light text-success-text border border-success-border"
                : "bg-clean-white text-text-secondary border border-border-default hover:bg-surface-hover hover:text-tech-slate"
            }`}
          >
            {copiedRef ? (
              <>
                <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );

  const summaryBlock = hasSummary ? (
    <div
      className={`rounded-2xl bg-elevated-surface border border-border-default p-4 sm:p-5 text-left space-y-2.5 text-xs sm:text-[13px] ${
        isWide
          ? "mt-4 lg:mt-0 lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:row-span-2 self-stretch flex flex-col justify-center"
          : "my-4"
      }`}
    >
      {summaryDetails!.map((item, index) => (
        <div
          key={index}
          className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-0.5 sm:gap-4 border-b border-border-default/60 pb-2.5 last:border-b-0 last:pb-0"
        >
          <span className="text-text-muted font-medium shrink-0 text-[11px] sm:text-xs sm:pt-0.5">
            {item.label}
          </span>
          <span className="font-bold text-tech-slate text-left sm:text-right break-words sm:max-w-[68%] leading-snug">
            {item.value}
          </span>
        </div>
      ))}
    </div>
  ) : null;

  const actionsBlock = (
    <div
      className={`space-y-2.5 ${
        isWide && hasSummary
          ? "mt-4 lg:mt-0 lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:self-end"
          : "mt-5"
      }`}
    >
      <a
        href={defaultWhatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-whatsapp hover:bg-whatsapp-hover px-4 py-3 text-xs sm:text-sm font-bold text-clean-white shadow-xs transition-all active:scale-[0.99]"
      >
        <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{whatsappLabel}</span>
      </a>

      {(phoneValue || onReset) && (
        <div className={`grid gap-2.5 ${phoneValue && onReset ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"}`}>
          {phoneValue && (
            <a
              href={`tel:${phoneValue}`}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-tech-slate hover:bg-tech-slate-hover px-3 py-2.5 text-xs sm:text-sm font-bold text-clean-white shadow-xs transition-all active:scale-[0.99]"
            >
              <Phone className="h-3.5 w-3.5 text-flash-orange shrink-0" aria-hidden="true" />
              <span className="truncate">Call {phoneDisplay}</span>
            </a>
          )}

          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-border-default bg-clean-white hover:bg-surface-hover px-3 py-2.5 text-xs sm:text-sm font-bold text-text-secondary hover:text-tech-slate shadow-2xs transition-all cursor-pointer active:scale-[0.99]"
            >
              <RotateCcw className="h-3.5 w-3.5 text-text-muted shrink-0" />
              <span className="truncate">{resetLabel}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div
      ref={containerRef}
      role="status"
      aria-live="polite"
      className={`mx-auto w-full ${
        isWide
          ? "max-w-7xl sm:rounded-3xl border-y sm:border border-border-default/90 bg-clean-white px-4 py-5 sm:p-8 lg:p-10 sm:shadow-sm"
          : "max-w-lg rounded-3xl bg-clean-white border border-border-default/90 p-5 sm:p-8 shadow-lg text-center"
      } animate-in fade-in zoom-in-95 duration-200 scroll-mt-24 ${className}`}
    >
      {isWide && hasSummary ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-5 lg:items-start">
          {headerAndRefBlock}
          {summaryBlock}
          {actionsBlock}
        </div>
      ) : (
        <>
          {headerAndRefBlock}
          {summaryBlock}
          {actionsBlock}
        </>
      )}
    </div>
  );
}

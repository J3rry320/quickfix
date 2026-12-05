"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import contactConfig from "@/config/contact";
import {
  type SymptomDiagnosticItem,
} from "@/config/diagnostics-data";
import {
  AlertTriangle,
  ArrowRight,
  BatteryCharging,
  Camera,
  CheckCircle2,
  Clock,
  Cpu,
  Droplets,
  MessageSquare,
  ShieldCheck,
  Smartphone,
  Wrench,
  XCircle,
  Zap,
} from "lucide-react";

function renderSymptomIcon(
  iconName: SymptomDiagnosticItem["iconName"],
  className: string = "h-5 w-5"
) {
  switch (iconName) {
    case "screen":
      return <Smartphone className={className} />;
    case "water":
      return <Droplets className={className} />;
    case "battery":
      return <BatteryCharging className={className} />;
    case "dead":
      return <Cpu className={className} />;
    case "charging":
      return <Zap className={className} />;
    case "camera":
      return <Camera className={className} />;
    default:
      return <Wrench className={className} />;
  }
}

interface SymptomDiagnosticsClientProps {
  items: SymptomDiagnosticItem[];
}

export default function SymptomDiagnosticsClient({
  items,
}: SymptomDiagnosticsClientProps) {
  const t = useTranslations("DiagnosticsPage.checker");
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id || "");

  const activeSymptom =
    items.find((item) => item.id === selectedId) || items[0];

  if (!activeSymptom) return null;

  const bookHref = `/book-repair?service=${encodeURIComponent(
    activeSymptom.serviceSlug
  )}&notes=${encodeURIComponent(`Symptom Diagnosis: ${activeSymptom.title}`)}`;

  const whatsappHref = contactConfig.whatsapp.getDefaultUrl(
    `Hello QuickFix Pune, my phone has this issue: "${activeSymptom.title}". Please share doorstep pickup availability and repair estimate.`
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      {/* Left 5 Columns: Symptom Selector List */}
      <div className="lg:col-span-5 space-y-2.5">
        <div className="mb-3">
          <span className="text-xs font-extrabold uppercase tracking-wider text-flash-orange block">
            {t("step1Title")}
          </span>
          <p className="text-xs text-text-muted mt-0.5">
            {t("step1Sub")}
          </p>
        </div>

        {items.map((item) => {
          const isSelected = item.id === activeSymptom.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`w-full p-4 rounded-2xl border text-left transition-all flex items-start gap-3.5 cursor-pointer ${
                isSelected
                  ? "border-flash-orange bg-flash-orange/10 text-tech-slate shadow-xs ring-2 ring-flash-orange/20"
                  : "border-border-default bg-clean-white text-tech-slate hover:border-border-strong hover:bg-surface-hover"
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                  isSelected
                    ? "bg-flash-orange text-clean-white"
                    : "bg-mist-gray text-tech-slate"
                }`}
              >
                {renderSymptomIcon(item.iconName, "h-5 w-5")}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-flash-orange">
                    {item.badge}
                  </span>
                  <span className="text-xs font-black text-tech-slate tabular-nums">
                    {t("fromPrice", { price: item.startingPrice })}
                  </span>
                </div>
                <h3 className="font-heading text-xs sm:text-sm font-bold text-tech-slate mt-0.5 leading-snug">
                  {item.title}
                </h3>
              </div>
            </button>
          );
        })}
      </div>

      {/* Right 7 Columns: Live Diagnostic Report & Action Card */}
      <div className="lg:col-span-7 rounded-3xl border border-border-default bg-clean-white p-6 sm:p-8 shadow-sm space-y-6">
        {/* Top Report Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-border-default">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-flash-orange/10 text-flash-orange">
              {renderSymptomIcon(activeSymptom.iconName, "h-6 w-6")}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1 rounded-full bg-warning-light px-2.5 py-0.5 text-[11px] font-extrabold text-warning-text border border-warning-border">
                  <AlertTriangle className="h-3 w-3" />
                  <span>{activeSymptom.urgencyLevel}</span>
                </span>
                <span className="text-2xs font-bold text-text-muted">
                  {t("labVerified")}
                </span>
              </div>
              <h2 className="font-heading text-lg sm:text-xl font-black text-tech-slate leading-snug">
                {activeSymptom.title}
              </h2>
            </div>
          </div>
        </div>

        {/* Technical Cause */}
        <div className="rounded-2xl bg-mist-gray/70 border border-border-default p-4 sm:p-5">
          <h4 className="font-heading text-xs font-extrabold uppercase tracking-wider text-tech-slate mb-1.5">
            {t("whyTitle")}
          </h4>
          <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
            {activeSymptom.rootCause}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-text-muted mr-1">
              {t("commonlySeen")}
            </span>
            {activeSymptom.affectedBrands.map((brand) => (
              <span
                key={brand}
                className="rounded-lg bg-clean-white border border-border-default px-2.5 py-0.5 text-[11px] font-semibold text-tech-slate"
              >
                {brand}
              </span>
            ))}
          </div>
        </div>

        {/* Emergency Do's and Don'ts Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-success-light/60 border border-success-border p-4 space-y-2.5">
            <h4 className="font-heading text-xs font-extrabold uppercase tracking-wider text-success-text flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
              <span>{t("dosTitle")}</span>
            </h4>
            <ul className="space-y-2 text-xs text-tech-slate leading-relaxed">
              {activeSymptom.dos.map((d, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="font-bold text-success">•</span>
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-error-light/60 border border-error-border p-4 space-y-2.5">
            <h4 className="font-heading text-xs font-extrabold uppercase tracking-wider text-error-text flex items-center gap-1.5">
              <XCircle className="h-4 w-4 text-error shrink-0" />
              <span>{t("dontsTitle")}</span>
            </h4>
            <ul className="space-y-2 text-xs text-tech-slate leading-relaxed">
              {activeSymptom.donts.map((d, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="font-bold text-error">•</span>
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Recommended Fix & Instant Booking Box */}
        <div className="rounded-2xl bg-tech-slate text-clean-white p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-electric-amber-on-dark block">
                {t("solutionBadge")}
              </span>
              <h3 className="font-heading text-base sm:text-lg font-extrabold text-clean-white mt-0.5">
                {activeSymptom.recommendedService}
              </h3>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-text-on-dark-muted block">{t("startsFrom")}</span>
              <span className="font-heading text-xl sm:text-2xl font-black text-clean-white tabular-nums">
                ₹{activeSymptom.startingPrice.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-text-on-dark-muted pt-2 border-t border-border-on-dark">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-electric-amber-on-dark" />
              <span>{t("labTime", { mins: activeSymptom.turnaroundMins })}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-success-on-dark" />
              <span>{t("warranty")}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 text-flash-orange-on-dark" />
              <span>{t("zeroPasscode")}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <Link
              href={bookHref}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-flash-orange px-5 py-3.5 text-xs sm:text-sm font-extrabold text-clean-white shadow-lg hover:bg-flash-orange-hover transition-all"
            >
              <span>{t("bookIssueBtn")}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-whatsapp px-5 py-3.5 text-xs sm:text-sm font-extrabold text-clean-white hover:bg-whatsapp-hover transition-all"
            >
              <MessageSquare className="h-4 w-4" />
              <span>{t("askEngineerBtn")}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { calculateComboPricing } from "@/lib/pricing/comboDiscount";
import {
  ArrowRight,
  Check,
  Clock,
  Search,
  Smartphone,
  Sparkles,
} from "lucide-react";

export interface EstimatorBrand {
  _id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  isPopular?: boolean;
}

export interface EstimatorService {
  _id: string;
  name: string;
  slug: string;
  description: string;
  startingPrice: number;
  estimatedTimeMinutes: number;
  warrantyDays: number;
}

export interface EstimatorModel {
  _id: string;
  name: string;
  slug: string;
  imageUrl?: string;
  releaseYear?: number;
  isPopular?: boolean;
  servicePricing?: Array<{
    service: { _id?: string; slug?: string; name?: string } | string;
    price: number;
    estimatedTimeMinutes?: number;
  }>;
}

interface RepairEstimatorClientProps {
  initialBrands: EstimatorBrand[];
  initialServices: EstimatorService[];
  initialPopularModels: Array<EstimatorModel & { brand?: EstimatorBrand | string }>;
}

export default function RepairEstimatorClient({
  initialBrands,
  initialServices,
  initialPopularModels,
}: RepairEstimatorClientProps) {
  const t = useTranslations("EstimatePage.calculator");
  const searchParams = useSearchParams();
  const initialBrandParam = searchParams?.get("brand") || "";
  const initialModelParam = searchParams?.get("model") || "";
  const initialServiceParam = searchParams?.get("service") || "";
  const pendingModelParamRef = useRef<string>(initialModelParam);

  const [selectedBrand, setSelectedBrand] = useState<EstimatorBrand | null>(() => {
    if (initialBrandParam && initialBrands.length > 0) {
      const match = initialBrands.find(
        (b) =>
          b.slug.toLowerCase() === initialBrandParam.toLowerCase() ||
          b.name.toLowerCase() === initialBrandParam.toLowerCase()
      );
      if (match) return match;
    }
    return initialBrands[0] || null;
  });

  const [models, setModels] = useState<EstimatorModel[]>([]);
  const [isLoadingModels, setIsLoadingModels] = useState<boolean>(false);
  const [modelSearch, setModelSearch] = useState<string>("");
  const [selectedModel, setSelectedModel] = useState<EstimatorModel | null>(null);
  const [selectedServiceSlugs, setSelectedServiceSlugs] = useState<string[]>(() => {
    if (initialServiceParam && initialServices.length > 0) {
      const tokens = initialServiceParam
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      const matched = initialServices
        .filter((s) => tokens.includes(s.slug.toLowerCase()))
        .map((s) => s.slug);
      if (matched.length > 0) return matched;
    }
    return initialServices[0] ? [initialServices[0].slug] : ["screen-replacement"];
  });

  // Load models when brand changes
  useEffect(() => {
    if (!selectedBrand) return;
    let active = true;

    async function fetchBrandModels() {
      setIsLoadingModels(true);
      try {
        const query = selectedBrand?._id
          ? `brand=${encodeURIComponent(selectedBrand._id)}`
          : `brand=${encodeURIComponent(selectedBrand?.slug || "")}`;
        const res = await fetch(`/api/models?${query}`);
        if (res.ok) {
          const json = await res.json();
          if (active && json.success && Array.isArray(json.data?.models)) {
            const loaded: EstimatorModel[] = json.data.models;
            setModels(loaded);

            const targetModelParam = pendingModelParamRef.current;
            pendingModelParamRef.current = "";
            if (targetModelParam) {
              const found = loaded.find(
                (m) =>
                  m.slug.toLowerCase() === targetModelParam.toLowerCase() ||
                  m.name.toLowerCase() === targetModelParam.toLowerCase()
              );
              if (found) {
                setSelectedModel(found);
                return;
              }
            }
            setSelectedModel(loaded[0] || null);
            return;
          }
        }
      } catch (err) {
        console.error("Failed to fetch models for estimator:", err);
      } finally {
        if (active) setIsLoadingModels(false);
      }

      // Fallback from initialPopularModels
      if (active) {
        const fallback = initialPopularModels.filter((m) => {
          if (typeof m.brand === "object" && m.brand) {
            return m.brand.slug === selectedBrand?.slug;
          }
          return false;
        });
        setModels(fallback);
        setSelectedModel(fallback[0] || null);
      }
    }

    fetchBrandModels();
    return () => {
      active = false;
    };
  }, [selectedBrand, initialPopularModels]);

  const filteredModels = useMemo(() => {
    if (!modelSearch.trim()) return models;
    const q = modelSearch.trim().toLowerCase();
    return models.filter((m) => m.name.toLowerCase().includes(q));
  }, [models, modelSearch]);

  const toggleService = (slug: string) => {
    setSelectedServiceSlugs((prev) => {
      if (prev.includes(slug)) {
        if (prev.length === 1) return prev; // Keep at least 1 selected
        return prev.filter((s) => s !== slug);
      }
      return [...prev, slug];
    });
  };

  // Compute per-service price for the selected model
  const getPriceForService = React.useCallback(
    (service: EstimatorService): { price: number; time: number } => {
      let price = service.startingPrice;
      let time = service.estimatedTimeMinutes || 30;

      if (selectedModel?.servicePricing) {
        const custom = selectedModel.servicePricing.find((sp) => {
          if (typeof sp.service === "object" && sp.service !== null) {
            return (
              sp.service.slug === service.slug || sp.service._id === service._id
            );
          }
          return sp.service === service._id;
        });
        if (custom?.price) price = custom.price;
        if (custom?.estimatedTimeMinutes) time = custom.estimatedTimeMinutes;
      }

      return { price, time };
    },
    [selectedModel]
  );

  const selectedServiceItems = useMemo(() => {
    return initialServices
      .filter((s) => selectedServiceSlugs.includes(s.slug))
      .map((s) => {
        const { price, time } = getPriceForService(s);
        return {
          ...s,
          computedPrice: price,
          computedTime: time,
        };
      });
  }, [initialServices, selectedServiceSlugs, getPriceForService]);

  // Intelligent tiered multi-repair combo pricing matching checkout & backend
  const comboPricing = useMemo(
    () =>
      calculateComboPricing(
        selectedServiceItems.map((item) => ({
          ...item,
          basePrice: item.computedPrice,
        }))
      ),
    [selectedServiceItems]
  );

  const comboDiscount = comboPricing.comboDiscount;
  const finalEstimate = comboPricing.estimatedTotal;

  // Allow rate card rows below to select a service in the calculator and scroll up smoothly
  useEffect(() => {
    const handleExternalServiceSelect = (e: Event) => {
      const custom = e as CustomEvent<{ slug?: string }>;
      const slug = custom.detail?.slug;
      if (!slug) return;
      if (initialServices.some((s) => s.slug === slug)) {
        setSelectedServiceSlugs([slug]);
      }
    };
    window.addEventListener("quickfix:estimate-select-service", handleExternalServiceSelect);
    return () => {
      window.removeEventListener("quickfix:estimate-select-service", handleExternalServiceSelect);
    };
  }, [initialServices]);

  const maxTurnaround = useMemo(
    () =>
      selectedServiceItems.length > 0
        ? Math.max(...selectedServiceItems.map((s) => s.computedTime))
        : 30,
    [selectedServiceItems]
  );

  // Keep estimator URL params synced so language switches preserve estimate & context
  useEffect(() => {
    if (typeof window === "undefined" || isLoadingModels) return;
    const params = new URLSearchParams();
    if (selectedBrand) params.set("brand", selectedBrand.slug);
    if (selectedModel) params.set("model", selectedModel.slug);
    if (selectedServiceSlugs.length > 0) {
      params.set("service", selectedServiceSlugs.join(","));
    }
    const nextQuery = params.toString();
    const currentQuery = window.location.search.replace(/^\?/, "");
    if (nextQuery !== currentQuery) {
      const nextUrl = nextQuery
        ? `${window.location.pathname}?${nextQuery}`
        : window.location.pathname;
      window.history.replaceState(null, "", nextUrl);
      window.dispatchEvent(new CustomEvent("quickfix:url-updated"));
    }
  }, [selectedBrand, selectedModel, selectedServiceSlugs, isLoadingModels]);

  // Build prefilled /book-repair redirect URL
  const bookRepairHref = useMemo(() => {
    const params = new URLSearchParams();
    if (selectedBrand) params.set("brand", selectedBrand.slug);
    if (selectedModel) params.set("model", selectedModel.slug);
    if (selectedServiceItems.length > 0) {
      params.set(
        "service",
        selectedServiceItems.map((s) => s.slug).join(",")
      );
    }
    if (selectedServiceItems.length > 1) {
      const extraNames = selectedServiceItems.map((s) => s.name).join(" + ");
      params.set(
        "notes",
        `Multi-repair estimate bundle: ${extraNames} (Est. ₹${finalEstimate.toLocaleString("en-IN")})`
      );
    }
    const qs = params.toString();
    return qs ? `/book-repair?${qs}` : "/book-repair";
  }, [selectedBrand, selectedModel, selectedServiceItems, finalEstimate]);

  const displayDeviceTitle = useMemo(() => {
    if (!selectedBrand) return t("standardRate");
    if (!selectedModel) return `${selectedBrand.name} ${t("standardRate")}`;
    const bName = selectedBrand.name.trim();
    const mName = selectedModel.name.trim();
    if (mName.toLowerCase().startsWith(bName.toLowerCase())) {
      return mName;
    }
    return `${bName} ${mName}`;
  }, [selectedBrand, selectedModel, t]);

  return (
    <div id="calculator" className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start scroll-mt-24">
      {/* Left 7 Columns: Interactive Brand + Model + Multi-Issue Selector */}
      <div className="lg:col-span-7 rounded-3xl border border-border-default bg-clean-white p-5 sm:p-7 shadow-xs space-y-7">
        {/* Step 1: Select Brand */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="text-xs sm:text-sm font-heading font-extrabold text-tech-slate flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-flash-orange text-clean-white text-xs font-black">
                1
              </span>
              <span>{t("step1Title")}</span>
            </label>
            <span className="text-2xs font-semibold text-text-muted">
              {t("brandsSupported", { count: initialBrands.length })}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
            {initialBrands.map((brand) => {
              const isSelected = selectedBrand?.slug === brand.slug;
              return (
                <button
                  key={brand.slug}
                  type="button"
                  onClick={() => {
                    setSelectedBrand(brand);
                    setModelSearch("");
                  }}
                  className={`p-2.5 sm:p-3 rounded-xl border text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    isSelected
                      ? "border-flash-orange bg-flash-orange-subtle text-flash-orange font-extrabold shadow-2xs ring-2 ring-flash-orange/20"
                      : "border-border-default bg-clean-white text-tech-slate hover:border-border-strong hover:bg-surface-hover"
                  }`}
                >
                  {brand.logoUrl && (
                    <Image
                      src={brand.logoUrl}
                      alt={brand.name}
                      width={18}
                      height={18}
                      className="h-4.5 w-4.5 object-contain shrink-0"
                    />
                  )}
                  <span className="truncate">{brand.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Select Model */}
        <div className="pt-5 border-t border-border-default/70">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <label
              htmlFor="estimator-model-search"
              className="text-xs sm:text-sm font-heading font-extrabold text-tech-slate flex items-center gap-2"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-flash-orange text-clean-white text-xs font-black shadow-xs">
                2
              </span>
              <span>{t("step2Title", { brand: selectedBrand?.name || "Device" })}</span>
            </label>

            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-muted pointer-events-none" />
              <input
                id="estimator-model-search"
                type="text"
                value={modelSearch}
                onChange={(e) => setModelSearch(e.target.value)}
                placeholder={t("searchPlaceholder", { brand: selectedBrand?.name || "" })}
                className="w-full h-9.5 rounded-xl border border-border-default bg-clean-white pl-9 pr-3 text-xs font-medium text-tech-slate placeholder:text-text-muted focus:border-flash-orange focus:ring-2 focus:ring-flash-orange/20 focus:outline-hidden transition-all"
              />
            </div>
          </div>

          {isLoadingModels ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-12 rounded-xl bg-surface-hover animate-pulse border border-border-default"
                />
              ))}
            </div>
          ) : filteredModels.length === 0 ? (
            <div className="rounded-2xl bg-mist-gray/70 border border-border-default p-4 text-center">
              <p className="text-xs font-bold text-tech-slate">
                {t("noModelTitle", { brand: selectedBrand?.name || "" })}
              </p>
              <p className="text-2xs text-text-muted mt-1">
                {t("noModelDesc", { brand: selectedBrand?.name || "" })}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">
              {filteredModels.slice(0, 24).map((m) => {
                const isSelected = selectedModel?.slug === m.slug;
                return (
                  <button
                    key={m.slug}
                    type="button"
                    onClick={() => setSelectedModel(m)}
                    className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2 cursor-pointer ${
                      isSelected
                        ? "border-flash-orange bg-flash-orange-subtle text-tech-slate ring-2 ring-flash-orange/20 font-bold shadow-2xs"
                        : "border-border-default bg-clean-white text-tech-slate hover:border-border-strong hover:bg-surface-hover"
                    }`}
                  >
                    <div className="h-8 w-8 rounded-lg bg-mist-gray border border-border-default/60 shrink-0 flex items-center justify-center overflow-hidden p-0.5">
                      {m.imageUrl ? (
                        <Image
                          src={m.imageUrl}
                          alt={m.name}
                          width={30}
                          height={30}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <Smartphone className="h-4 w-4 text-text-muted" />
                      )}
                    </div>
                    <span className="text-xs font-bold leading-tight truncate flex-1">
                      {m.name}
                    </span>
                    {isSelected && (
                      <Check className="h-3.5 w-3.5 text-flash-orange shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Step 3: Select 1 or Multiple Issues */}
        <div className="pt-5 border-t border-border-default/70">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="text-xs sm:text-sm font-heading font-extrabold text-tech-slate flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-flash-orange text-clean-white text-xs font-black shadow-xs">
                3
              </span>
              <span>{t("step3Title")}</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-success-light px-2.5 py-0.5 text-2xs font-bold text-success-text border border-success-border">
              <Sparkles className="h-3 w-3 text-success" />
              <span>{t("comboBadge")}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {initialServices.map((srv) => {
              const isSelected = selectedServiceSlugs.includes(srv.slug);
              const { price, time } = getPriceForService(srv);

              return (
                <button
                  key={srv.slug}
                  type="button"
                  onClick={() => toggleService(srv.slug)}
                  className={`p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
                    isSelected
                      ? "border-flash-orange bg-flash-orange-subtle/70 text-tech-slate shadow-2xs ring-2 ring-flash-orange/20"
                      : "border-border-default bg-clean-white text-tech-slate hover:border-border-strong hover:bg-surface-hover"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-heading text-xs sm:text-sm font-bold text-tech-slate truncate">
                      {srv.name}
                    </p>
                    <p className="text-2xs text-text-muted mt-0.5 flex items-center gap-1.5">
                      <Clock className="h-3 w-3 text-flash-orange shrink-0" />
                      <span>{t("minsWarranty", { time, days: srv.warrantyDays || 90 })}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="font-heading text-xs sm:text-sm font-black text-tech-slate tabular-nums">
                      ₹{price.toLocaleString("en-IN")}
                    </span>
                    <div
                      className={`h-5 w-5 rounded-md flex items-center justify-center border transition-colors ${
                        isSelected
                          ? "bg-flash-orange border-flash-orange text-clean-white"
                          : "border-border-strong bg-clean-white"
                      }`}
                    >
                      {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right 5 Columns: Instant Transparent Estimate & Direct Prefilled Booking CTA */}
      <div className="lg:col-span-5 lg:sticky lg:top-24 rounded-3xl bg-clean-white text-tech-slate p-6 sm:p-7 shadow-sm border border-border-default space-y-5">
        <div className="flex items-center justify-between border-b border-border-default/60 pb-3.5">
          <h3 className="font-heading text-lg sm:text-xl font-bold text-tech-slate">
            {displayDeviceTitle}
          </h3>

          {selectedModel && selectedBrand && (
            <Link
              href={`/brands/${selectedBrand.slug}/${selectedModel.slug}`}
              className="text-xs font-semibold text-text-muted hover:text-flash-orange transition-colors"
            >
              {t("modelDetailsLink")}
            </Link>
          )}
        </div>

        {/* Selected Breakdown */}
        <div className="space-y-2 py-1">
          {comboPricing.items.map((entry) => (
            <div
              key={entry.item.slug}
              className="flex items-center justify-between gap-2 text-xs sm:text-sm text-text-secondary"
            >
              <span className="truncate">
                {entry.item.name}
                {entry.isDiscounted && (
                  <span className="ml-1.5 text-[11px] font-bold text-success">
                    ({entry.discountPercent}% Off)
                  </span>
                )}
              </span>
              <span className="font-heading font-semibold text-tech-slate tabular-nums shrink-0">
                ₹{entry.discountedPrice.toLocaleString("en-IN")}
                {entry.isDiscounted && (
                  <span className="ml-1.5 text-[11px] font-normal text-text-muted line-through">
                    ₹{entry.originalPrice.toLocaleString("en-IN")}
                  </span>
                )}
              </span>
            </div>
          ))}

          <div className="flex items-center justify-between text-xs text-text-secondary">
            <span>{t("freePickup")}</span>
            <span className="font-semibold text-success">{t("freeVal")}</span>
          </div>

          {comboDiscount > 0 && (
            <div className="flex items-center justify-between text-xs text-flash-orange font-medium">
              <span>{t("comboDiscountLabel")}</span>
              <span className="font-heading font-semibold tabular-nums">-₹{comboDiscount.toLocaleString("en-IN")}</span>
            </div>
          )}
        </div>

        {/* Total Price Box */}
        <div className="rounded-2xl bg-mist-gray/60 p-4 sm:p-5 flex items-center justify-between">
          <div>
            <span className="text-2xs uppercase tracking-wider font-bold text-text-muted block">
              {t("totalCostLabel")}
            </span>
            <span className="text-2xs text-text-secondary mt-0.5 block">
              {t("payAfterNote")}
            </span>
          </div>
          <div className="text-right">
            <span className="font-heading text-2xl sm:text-3xl font-black text-tech-slate tabular-nums tracking-tight">
              ₹{finalEstimate.toLocaleString("en-IN")}
            </span>
          </div>
        </div>

        {/* Key Details: Estimated Time & Warranty */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-border-default/80 p-3 bg-clean-white">
            <span className="text-[11px] text-text-muted block">{t("labTimeLabel")}</span>
            <span className="font-bold text-tech-slate mt-0.5 block">{t("labTimeVal", { mins: maxTurnaround })}</span>
          </div>
          <div className="rounded-xl border border-border-default/80 p-3 bg-clean-white">
            <span className="text-[11px] text-text-muted block">{t("warrantyBoxLabel")}</span>
            <span className="font-bold text-tech-slate mt-0.5 block">{t("warrantyBoxVal")}</span>
          </div>
        </div>

        {/* Primary Redirect Action */}
        <div className="space-y-2 pt-1">
          <Link
            href={bookRepairHref}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-flash-orange px-6 py-3.5 text-sm font-bold text-clean-white shadow-md shadow-flash-orange/20 hover:bg-flash-orange-hover active:scale-[0.99] transition-all"
          >
            <span>{t("lockPriceBtn")}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>

          <p className="text-2xs text-text-muted text-center leading-relaxed">
            {t("redirectHint")}
          </p>
        </div>
      </div>
    </div>
  );
}

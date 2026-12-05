"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";
import { useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";
import {
  BrandItem,
  ModelItem,
  ServiceItem,
  BookingSuccessData,
  BookingFormData,
  QuickSlot,
  MultiServicePricingBreakdown,
} from "./types";
import { calculateComboPricing } from "@/lib/pricing/comboDiscount";
import {
  stageDeviceSchema,
  stageServiceSchema,
  stageConfirmSchema,
  formatZodIssues,
} from "@/lib/validations/booking";
import {
  getIstDateString,
  getIstMinutesFromMidnight,
  CUTOFFS,
} from "@/lib/date";
import { LOCALITIES_CATALOG } from "@/config/catalogue-data";
import { isPunePincode, lookupPuneLocality } from "@/lib/pune-pincodes";

const DRAFT_STORAGE_KEY = "quickfix_booking_draft_v1";

const ALLOWED_URL_KEYS = new Set([
  "brand",
  "model",
  "service",
  "inspection",
  "notes",
  "mode",
  "slot",
  "date",
  "time",
  "timeSlot",
  "area",
  "pincode",
  "stage",
]);

const ALLOWED_CUSTOM_TIME_WINDOWS = new Set([
  "Morning (10:00 AM - 1:00 PM)",
  "Afternoon (1:00 PM - 4:00 PM)",
  "Evening (4:00 PM - 8:00 PM)",
]);

const UNSAFE_PARAM_PATTERN = /<|>|javascript:|vbscript:|data:|on\w+\s*=|[\u0000-\u001F\u007F]/i;
const SAFE_AREA_PATTERN = /^[a-zA-Z0-9\s.,'()/-]+$/;

function sanitizeUrlParamValue(
  raw: string | null,
  maxLength: number
): { value: string; tampered: boolean } {
  if (raw === null) return { value: "", tampered: false };
  const trimmed = raw.trim();
  if (!trimmed) return { value: "", tampered: false };
  if (UNSAFE_PARAM_PATTERN.test(trimmed)) {
    return {
      value: trimmed.replace(/[<>\u0000-\u001F\u007F]/g, "").slice(0, maxLength),
      tampered: true,
    };
  }
  if (trimmed.length > maxLength) {
    return { value: trimmed.slice(0, maxLength), tampered: true };
  }
  return { value: trimmed, tampered: false };
}

function isValidIsoCalendarDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export const QUICK_SLOTS: QuickSlot[] = [
  {
    id: "today-express",
    dateOffset: 0,
    slot: "Express (Within 45 Mins)",
    label: "Express Dispatch",
    sub: "Within 45 mins",
  },
  {
    id: "today-afternoon",
    dateOffset: 0,
    slot: "Afternoon (1:00 PM - 4:00 PM)",
    label: "Today Afternoon",
    sub: "1:00 PM – 4:00 PM",
  },
  {
    id: "today-evening",
    dateOffset: 0,
    slot: "Evening (4:00 PM - 8:00 PM)",
    label: "Today Evening",
    sub: "4:00 PM – 8:00 PM",
  },
  {
    id: "tomorrow-morning",
    dateOffset: 1,
    slot: "Morning (10:00 AM - 1:00 PM)",
    label: "Tomorrow Morning",
    sub: "10:00 AM – 1:00 PM",
  },
];

function slugifyModel(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function matchBrandFromQuery(query: string, brandsList: BrandItem[]): BrandItem | null {
  const clean = query.trim().toLowerCase();
  if (!clean || brandsList.length === 0) return null;
  return (
    brandsList.find(
      (b) => b.slug.toLowerCase() === clean || b.name.toLowerCase() === clean
    ) || null
  );
}

function matchModelFromQuery(
  query: string,
  modelsList: ModelItem[]
): { modelObj: ModelItem | null; modelName: string; matchedInCatalog: boolean } {
  const trimmed = query.trim();
  if (!trimmed) return { modelObj: null, modelName: "", matchedInCatalog: false };
  const clean = trimmed.toLowerCase();

  const exact = modelsList.find(
    (m) => m.slug.toLowerCase() === clean || m.name.toLowerCase() === clean
  );
  if (exact) {
    return { modelObj: exact, modelName: exact.name, matchedInCatalog: true };
  }

  // Allow normalized slug match (e.g. "iphone 15 pro" vs "iphone-15-pro")
  const slugified = slugifyModel(trimmed);
  if (slugified) {
    const bySlug = modelsList.find((m) => m.slug.toLowerCase() === slugified);
    if (bySlug) {
      return { modelObj: bySlug, modelName: bySlug.name, matchedInCatalog: true };
    }
  }

  return {
    modelObj: null,
    modelName: "",
    matchedInCatalog: false,
  };
}

function matchServicesFromQuery(
  query: string,
  servicesList: ServiceItem[]
): { matched: ServiceItem[]; invalidTokens: number } {
  if (!query.trim() || servicesList.length === 0) {
    return { matched: [], invalidTokens: 0 };
  }
  const tokens = query
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 10);

  const matched: ServiceItem[] = [];
  let invalidTokens = 0;

  for (const token of tokens) {
    const serviceKeyword = token.split("-")[0];
    const found =
      servicesList.find((s) => s.slug.toLowerCase() === token) ||
      servicesList.find((s) => s.name.toLowerCase() === token) ||
      servicesList.find((s) => s.name.toLowerCase().includes(token)) ||
      (serviceKeyword.length >= 4
        ? servicesList.find((s) => s.slug.toLowerCase().includes(serviceKeyword))
        : undefined);

    if (found) {
      if (!matched.some((ms) => ms.slug === found.slug)) {
        matched.push(found);
      }
    } else {
      invalidTokens++;
    }
  }
  return { matched, invalidTokens };
}

function resolveAreaAndPincode(
  rawArea: string,
  rawPincode: string
): { area: string; pincode: string } {
  let area = rawArea.trim();
  let pincode = rawPincode.replace(/\D/g, "").slice(0, 6);

  if (area) {
    const cleanArea = area.toLowerCase();
    const locMatch = LOCALITIES_CATALOG.find(
      (l) => l.name.toLowerCase() === cleanArea || l.slug.toLowerCase() === cleanArea
    );
    if (locMatch) {
      area = locMatch.name;
      if (!pincode) {
        pincode = locMatch.pincode;
      }
    }
  }

  if (!area && pincode.length === 6 && isPunePincode(pincode)) {
    const loc = lookupPuneLocality(pincode);
    if (loc?.primaryArea) {
      area = loc.primaryArea;
    }
  }

  return { area, pincode };
}

interface BookingWizardContextType {
  // Stage
  currentStage: 1 | 2 | 3;
  setStage: (stage: 1 | 2 | 3) => void;
  goToNextStage: () => void;
  goToPrevStage: () => void;

  // Catalog State
  brands: BrandItem[];
  popularBrands: BrandItem[];
  otherBrands: BrandItem[];
  models: ModelItem[];
  popularModels: ModelItem[];
  filteredModels: ModelItem[];
  services: ServiceItem[];
  isLoadingCatalog: boolean;
  isLoadingModels: boolean;
  isPrefilling: boolean;
  isSyncingUrl: boolean;

  // Selections
  selectedBrand: BrandItem | null;
  selectedModel: ModelItem | null;
  selectedServices: ServiceItem[];
  selectedService: ServiceItem | null;
  isFreeInspection: boolean;
  modelInput: string;
  dynamicPrice: number | null;
  pricingBreakdown: MultiServicePricingBreakdown;
  hasPreFilled: boolean;

  // Slot & Form
  selectedSlotId: string;
  useCustomSlot: boolean;
  formData: BookingFormData;
  todayStr: string;
  tomorrowStr: string;
  minSelectableDate: string;
  maxSelectableDate: string;
  currentTimeInMinutes: number | null;
  isSlotAvailable: (slotId: string) => boolean;
  getSlotDisabledReason: (slotId: string) => string | null;
  isTimeWindowAvailableForDate: (timeWindow: string, dateStr: string) => boolean;

  // Status & Validation
  errorMessage: string;
  setErrorMessage: (msg: string) => void;
  tamperWarning: boolean;
  setTamperWarning: (val: boolean) => void;
  fieldErrors: Record<string, string>;
  isSubmitting: boolean;
  bookingSuccess: BookingSuccessData | null;

  // Actions
  handleSelectBrand: (brand: BrandItem) => void;
  handleSelectModel: (model: ModelItem | string) => void;
  toggleService: (service: ServiceItem) => void;
  isServiceSelected: (slug: string) => boolean;
  clearServices: () => void;
  handleSelectService: (service: ServiceItem) => void;
  selectFreeInspectionAndProceed: () => void;
  setModelInput: (val: string) => void;
  updateFormData: (partial: Partial<BookingFormData>) => void;
  handleSelectQuickSlot: (slot: QuickSlot) => void;
  setUseCustomSlot: (useCustom: boolean) => void;
  submitBooking: () => Promise<void>;
  resetWizard: () => void;
}

const BookingWizardContext = createContext<BookingWizardContextType | null>(null);

interface BookingWizardProviderProps {
  children: React.ReactNode;
  initialBrands?: BrandItem[];
  initialServices?: ServiceItem[];
}

export function BookingWizardProvider({
  children,
  initialBrands = [],
  initialServices = [],
}: BookingWizardProviderProps) {
  const locale = useLocale();
  const searchParams = useSearchParams();

  // Track initialization & URL sync state to prevent loops or glitches
  const hasInitializedRef = useRef<boolean>(false);
  const lastSyncedQueryRef = useRef<string | null>(null);
  const prevExternalQueryRef = useRef<string>(searchParams?.toString() || "");
  const fetchedModelsBrandRef = useRef<string | null>(null);
  const modelsRef = useRef<ModelItem[]>([]);
  const brandsRef = useRef<BrandItem[]>(initialBrands);
  const servicesRef = useRef<ServiceItem[]>(initialServices);
  const urlSyncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const debouncedTextSyncRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasInteractedModeRef = useRef<boolean>(false);
  const hasInteractedSlotRef = useRef<boolean>(false);

  const initialQueryBrand = searchParams?.get("brand") || "";
  const needsInitialFetch =
    initialBrands.length === 0 ||
    initialServices.length === 0 ||
    Boolean(initialQueryBrand.trim());

  // 3-Stage flow: 1 = Device (Brand + Model), 2 = Service, 3 = Details & Schedule
  const [currentStage, setCurrentStage] = useState<1 | 2 | 3>(1);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [tamperWarning, setTamperWarning] = useState<boolean>(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [bookingSuccess, setBookingSuccess] = useState<BookingSuccessData | null>(null);

  // Catalog state
  const [brands, setBrands] = useState<BrandItem[]>(initialBrands);
  const [models, setModels] = useState<ModelItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>(initialServices);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState<boolean>(
    initialBrands.length === 0 || initialServices.length === 0
  );
  const [isLoadingModels, setIsLoadingModels] = useState<boolean>(false);
  const [isPrefilling, setIsPrefilling] = useState<boolean>(needsInitialFetch);
  const [isSyncingUrl, setIsSyncingUrl] = useState<boolean>(false);

  // Selection state
  const [selectedBrand, setSelectedBrand] = useState<BrandItem | null>(null);
  const [selectedModel, setSelectedModel] = useState<ModelItem | null>(null);
  const [selectedServices, setSelectedServices] = useState<ServiceItem[]>([]);
  const selectedService = selectedServices[0] || null;
  const [isFreeInspection, setIsFreeInspection] = useState<boolean>(false);
  const [modelInput, setModelInput] = useState<string>("");
  const [hasPreFilled, setHasPreFilled] = useState<boolean>(false);

  // Dynamic IST Dates (Asia/Kolkata timezone, initialized with prerender-safe defaults for cacheComponents and synchronized on mount)
  const [todayStr, setTodayStr] = useState<string>("2026-09-23");
  const [tomorrowStr, setTomorrowStr] = useState<string>("2026-09-24");
  const [maxSelectableDate, setMaxSelectableDate] = useState<string>("2026-10-23");
  const [currentTimeInMinutes, setCurrentTimeInMinutes] = useState<number | null>(null);

  useEffect(() => {
    const updateTimeAndDates = () => {
      setTodayStr(getIstDateString(0));
      setTomorrowStr(getIstDateString(1));
      setMaxSelectableDate(getIstDateString(30));
      setCurrentTimeInMinutes(getIstMinutesFromMidnight());
    };
    updateTimeAndDates();
    const interval = setInterval(updateTimeAndDates, 60000);
    return () => clearInterval(interval);
  }, []);

  // Time-based availability checks
  const isSlotAvailable = useCallback(
    (slotId: string): boolean => {
      if (currentTimeInMinutes === null) return true;
      switch (slotId) {
        case "today-express":
          return currentTimeInMinutes <= CUTOFFS.EXPRESS_MINUTES;
        case "today-afternoon":
          return currentTimeInMinutes < CUTOFFS.AFTERNOON_MINUTES;
        case "today-evening":
          return currentTimeInMinutes < CUTOFFS.EVENING_MINUTES;
        case "tomorrow-morning":
          return true;
        default:
          return true;
      }
    },
    [currentTimeInMinutes]
  );

  const getSlotDisabledReason = useCallback(
    (slotId: string): string | null => {
      if (currentTimeInMinutes === null) return null;
      switch (slotId) {
        case "today-express":
          return currentTimeInMinutes > CUTOFFS.EXPRESS_MINUTES ? "Closed for today" : null;
        case "today-afternoon":
          return currentTimeInMinutes >= CUTOFFS.AFTERNOON_MINUTES ? "Slot passed" : null;
        case "today-evening":
          return currentTimeInMinutes >= CUTOFFS.EVENING_MINUTES ? "Slot passed" : null;
        default:
          return null;
      }
    },
    [currentTimeInMinutes]
  );

  const isTimeWindowAvailableForDate = useCallback(
    (timeWindow: string, dateStr: string): boolean => {
      if (dateStr !== todayStr || currentTimeInMinutes === null) return true;
      const windowLower = timeWindow.toLowerCase();
      if (windowLower.includes("morning")) {
        return currentTimeInMinutes < CUTOFFS.MORNING_MINUTES;
      }
      if (windowLower.includes("afternoon")) {
        return currentTimeInMinutes < CUTOFFS.AFTERNOON_MINUTES;
      }
      if (windowLower.includes("evening")) {
        return currentTimeInMinutes < CUTOFFS.EVENING_MINUTES;
      }
      return true;
    },
    [currentTimeInMinutes, todayStr]
  );

  const minSelectableDate = useMemo(() => {
    if (currentTimeInMinutes !== null && currentTimeInMinutes > CUTOFFS.EXPRESS_MINUTES) {
      return tomorrowStr;
    }
    return todayStr;
  }, [currentTimeInMinutes, todayStr, tomorrowStr]);

  // Slot state
  const [selectedSlotId, setSelectedSlotId] = useState<string>("today-express");
  const [useCustomSlot, setUseCustomSlotState] = useState<boolean>(false);

  // Form State
  const [formData, setFormData] = useState<BookingFormData>(() => {
    const initialMode =
      searchParams?.get("mode") === "walk_in"
        ? "walk_in"
        : searchParams?.get("mode") === "pickup_drop"
        ? "pickup_drop"
        : "doorstep";
    const { area, pincode } = resolveAreaAndPincode(
      searchParams?.get("area") || "",
      searchParams?.get("pincode") || ""
    );

    return {
      brand: "",
      model: "",
      selectedServiceSlugs: [],
      issueDescription: "",
      additionalNotes: searchParams?.get("notes") || "",
      serviceMode: initialMode,
      date: "2026-09-23",
      timeSlot: "Express (Within 45 Mins)",
      area,
      streetAddress: "",
      pincode,
      name: "",
      phone: "",
    };
  });

  // Trigger brief spinner feedback when URL params are appended/updated
  const triggerUrlSyncFeedback = useCallback(() => {
    setIsSyncingUrl(true);
    if (urlSyncTimerRef.current) {
      clearTimeout(urlSyncTimerRef.current);
    }
    urlSyncTimerRef.current = setTimeout(() => {
      setIsSyncingUrl(false);
    }, 350);
  }, []);

  useEffect(() => {
    return () => {
      if (urlSyncTimerRef.current) clearTimeout(urlSyncTimerRef.current);
      if (debouncedTextSyncRef.current) clearTimeout(debouncedTextSyncRef.current);
    };
  }, []);

  // Build and apply URL params cleanly via window.history.replaceState
  const syncUrlFromState = useCallback(
    (snapshot: {
      brandSlug: string;
      modelParam: string;
      serviceSlugs: string[];
      freeInspection: boolean;
      notes: string;
      mode: BookingFormData["serviceMode"];
      slotId: string;
      customSlot: boolean;
      date: string;
      timeSlot: string;
      area: string;
      pincode: string;
      stage: 1 | 2 | 3;
    }) => {
      if (typeof window === "undefined") return;

      const params = new URLSearchParams();

      if (snapshot.brandSlug) params.set("brand", snapshot.brandSlug);
      if (snapshot.modelParam) params.set("model", snapshot.modelParam);
      if (snapshot.serviceSlugs.length > 0) {
        params.set("service", snapshot.serviceSlugs.join(","));
      } else if (snapshot.freeInspection) {
        params.set("inspection", "1");
      }

      if (snapshot.notes.trim()) {
        params.set("notes", snapshot.notes.trim());
      }

      if (
        snapshot.mode === "walk_in" ||
        snapshot.mode === "pickup_drop" ||
        hasInteractedModeRef.current ||
        snapshot.stage === 3
      ) {
        params.set("mode", snapshot.mode);
      }

      if (hasInteractedSlotRef.current) {
        if (snapshot.customSlot) {
          params.set("slot", "custom");
          if (snapshot.date) params.set("date", snapshot.date);
          if (snapshot.timeSlot) params.set("time", snapshot.timeSlot);
        } else if (snapshot.slotId) {
          params.set("slot", snapshot.slotId);
        }
      }

      if (snapshot.area.trim()) {
        params.set("area", snapshot.area.trim());
      }
      if (snapshot.pincode.trim()) {
        params.set("pincode", snapshot.pincode.trim());
      }

      const hasAnySelection = Boolean(
        snapshot.brandSlug ||
          snapshot.modelParam ||
          snapshot.serviceSlugs.length > 0 ||
          snapshot.freeInspection ||
          snapshot.area.trim() ||
          snapshot.pincode.trim() ||
          snapshot.mode !== "doorstep"
      );

      if (snapshot.stage > 1 || hasAnySelection) {
        params.set("stage", String(snapshot.stage));
      }

      const nextQuery = params.toString();
      const currentQuery = window.location.search.replace(/^\?/, "");

      if (nextQuery === currentQuery) {
        lastSyncedQueryRef.current = nextQuery;
        prevExternalQueryRef.current = nextQuery;
        return;
      }

      lastSyncedQueryRef.current = nextQuery;
      prevExternalQueryRef.current = nextQuery;
      const nextUrl = nextQuery
        ? `${window.location.pathname}?${nextQuery}`
        : window.location.pathname;
      window.history.replaceState(null, "", nextUrl);
      triggerUrlSyncFeedback();
    },
    [triggerUrlSyncFeedback]
  );

  // Persist non-URL draft fields (and user-typed custom model) when edited
  useEffect(() => {
    if (!hasInitializedRef.current || bookingSuccess) return;
    try {
      const isCustomModel =
        Boolean(selectedBrand?.slug && formData.model.trim()) &&
        !modelsRef.current.some(
          (m) =>
            m.name.toLowerCase() === formData.model.trim().toLowerCase() ||
            m.slug.toLowerCase() === (selectedModel?.slug || "").toLowerCase()
        );
      if (formData.name || formData.phone || formData.streetAddress || isCustomModel) {
        sessionStorage.setItem(
          DRAFT_STORAGE_KEY,
          JSON.stringify({
            name: formData.name,
            phone: formData.phone,
            streetAddress: formData.streetAddress,
            customModelBrandSlug: isCustomModel ? selectedBrand?.slug : "",
            customModelName: isCustomModel ? formData.model.trim() : "",
          })
        );
      }
    } catch {
      // Ignore storage write errors
    }
  }, [
    formData.name,
    formData.phone,
    formData.streetAddress,
    formData.model,
    selectedBrand?.slug,
    selectedModel?.slug,
    bookingSuccess,
  ]);

  // Apply URL searchParams into wizard state with strict tampering checks & sanitization
  const applyParamsToWizard = useCallback(
    async (
      params: URLSearchParams,
      loadedBrands: BrandItem[],
      loadedServices: ServiceItem[],
      isInitialRun: boolean
    ) => {
      let hasTamperedParams = false;

      // 0. Check for unknown / injected URL keys (e.g. price, discount, total, admin)
      for (const key of params.keys()) {
        if (!ALLOWED_URL_KEYS.has(key)) {
          hasTamperedParams = true;
        }
      }

      const brandParsed = sanitizeUrlParamValue(params.get("brand"), 60);
      const modelParsed = sanitizeUrlParamValue(params.get("model"), 80);
      const serviceParsed = sanitizeUrlParamValue(params.get("service"), 300);
      const notesParsed = sanitizeUrlParamValue(params.get("notes"), 500);
      const modeParsed = sanitizeUrlParamValue(params.get("mode"), 20);
      const areaParsed = sanitizeUrlParamValue(params.get("area"), 100);
      const pincodeRaw = params.get("pincode");
      const slotParsed = sanitizeUrlParamValue(params.get("slot"), 30);
      const dateParsed = sanitizeUrlParamValue(params.get("date"), 10);
      const timeParsed = sanitizeUrlParamValue(
        params.get("time") ?? params.get("timeSlot"),
        80
      );
      const stageParsed = sanitizeUrlParamValue(params.get("stage"), 2);
      const inspectionRaw = params.get("inspection");

      if (
        brandParsed.tampered ||
        modelParsed.tampered ||
        serviceParsed.tampered ||
        notesParsed.tampered ||
        modeParsed.tampered ||
        areaParsed.tampered ||
        slotParsed.tampered ||
        dateParsed.tampered ||
        timeParsed.tampered ||
        stageParsed.tampered
      ) {
        hasTamperedParams = true;
      }

      if (inspectionRaw !== null && inspectionRaw !== "1" && inspectionRaw !== "") {
        hasTamperedParams = true;
      }

      const qBrand = brandParsed.value;
      const qModel = modelParsed.value;
      const qService = serviceParsed.value;
      const qInspection = inspectionRaw === "1";
      const qNotes = notesParsed.value;
      const qMode = modeParsed.value;
      const qSlot = slotParsed.value;
      const qDate = dateParsed.value;
      const qTime = timeParsed.value;
      const qStageRaw = stageParsed.value;

      // Validate area characters
      let qArea = areaParsed.value;
      if (qArea && !SAFE_AREA_PATTERN.test(qArea)) {
        qArea = "";
        hasTamperedParams = true;
      }

      // Validate pincode characters/length
      let qPincode = "";
      if (pincodeRaw !== null && pincodeRaw.trim() !== "") {
        const trimmedPin = pincodeRaw.trim();
        if (!/^\d{1,6}$/.test(trimmedPin)) {
          hasTamperedParams = true;
        }
        qPincode = trimmedPin.replace(/\D/g, "").slice(0, 6);
      }

      // Read persisted non-URL draft fields (name, phone, streetAddress, customModel)
      let draftName = "";
      let draftPhone = "";
      let draftStreetAddress = "";
      let draftCustomBrandSlug = "";
      let draftCustomModelName = "";
      if (isInitialRun) {
        try {
          const rawDraft = sessionStorage.getItem(DRAFT_STORAGE_KEY);
          if (rawDraft) {
            const parsed = JSON.parse(rawDraft) as Partial<
              Pick<BookingFormData, "name" | "phone" | "streetAddress">
            > & {
              customModelBrandSlug?: string;
              customModelName?: string;
            };
            draftName = parsed.name || "";
            draftPhone = parsed.phone || "";
            draftStreetAddress = parsed.streetAddress || "";
            draftCustomBrandSlug = parsed.customModelBrandSlug || "";
            draftCustomModelName = parsed.customModelName || "";
          }
        } catch {
          // Ignore storage read errors
        }
      }

      // 1. Resolve Brand against DB
      const matchedBrand = qBrand ? matchBrandFromQuery(qBrand, loadedBrands) : null;
      if (qBrand && !matchedBrand) {
        hasTamperedParams = true;
      }

      let brandModels: ModelItem[] = [];
      let matchedModelObj: ModelItem | null = null;
      let matchedModelName = "";

      if (matchedBrand) {
        if (
          fetchedModelsBrandRef.current === matchedBrand.slug &&
          modelsRef.current.length > 0
        ) {
          brandModels = modelsRef.current;
        } else {
          try {
            const query = matchedBrand._id
              ? `brand=${encodeURIComponent(matchedBrand._id)}`
              : `brand=${encodeURIComponent(matchedBrand.slug)}`;
            const mRes = await fetch(`/api/models?${query}`);
            if (mRes.ok) {
              const mJson = await mRes.json();
              if (mJson.success && Array.isArray(mJson.data?.models)) {
                brandModels = mJson.data.models;
              }
            }
          } catch (err) {
            console.error("Failed to pre-fetch models for brand:", err);
          }
        }
        fetchedModelsBrandRef.current = matchedBrand.slug;

        if (qModel) {
          const matched = matchModelFromQuery(qModel, brandModels);
          if (matched.matchedInCatalog) {
            matchedModelObj = matched.modelObj;
            matchedModelName = matched.modelName;
          } else if (
            draftCustomBrandSlug === matchedBrand.slug &&
            draftCustomModelName &&
            (draftCustomModelName.toLowerCase() === qModel.toLowerCase() ||
              slugifyModel(draftCustomModelName) === qModel.toLowerCase())
          ) {
            // Legitimate user-typed custom model preserved across language switch
            matchedModelObj = {
              name: draftCustomModelName,
              slug: slugifyModel(draftCustomModelName),
            };
            matchedModelName = draftCustomModelName;
          } else {
            hasTamperedParams = true;
          }
        }
      } else {
        if (qModel) {
          hasTamperedParams = true;
        }
        fetchedModelsBrandRef.current = null;
      }

      // 2. Resolve Services & Free Inspection against DB
      const { matched: matchedServices, invalidTokens } = qService
        ? matchServicesFromQuery(qService, loadedServices)
        : { matched: [], invalidTokens: 0 };
      if (invalidTokens > 0) {
        hasTamperedParams = true;
      }

      const resolvedFreeInspection =
        matchedServices.length === 0 &&
        (qInspection || (!qService && qMode === "walk_in" && qStageRaw === "3"));

      // 3. Resolve Mode
      let resolvedMode: BookingFormData["serviceMode"] = "doorstep";
      if (qMode) {
        if (qMode === "walk_in" || qMode === "pickup_drop" || qMode === "doorstep") {
          resolvedMode = qMode;
          hasInteractedModeRef.current = true;
        } else {
          hasTamperedParams = true;
        }
      }

      const { area: resolvedArea, pincode: resolvedPincode } = resolveAreaAndPincode(
        qArea,
        qPincode
      );

      // 4. Resolve Slot / Custom Date & Time with IST cutoff & calendar bounds validation
      const todayIst = getIstDateString(0);
      const tomorrowIst = getIstDateString(1);
      const maxIst = getIstDateString(30);
      const istNow = getIstMinutesFromMidnight();
      const isExpressAvail = istNow <= CUTOFFS.EXPRESS_MINUTES;
      const isMorningAvail = istNow < CUTOFFS.MORNING_MINUTES;
      const isAfternoonAvail = istNow < CUTOFFS.AFTERNOON_MINUTES;
      const isEveningAvail = istNow < CUTOFFS.EVENING_MINUTES;

      const earliestSlot: QuickSlot = isExpressAvail
        ? QUICK_SLOTS[0]
        : isAfternoonAvail
        ? QUICK_SLOTS[1]
        : isEveningAvail
        ? QUICK_SLOTS[2]
        : QUICK_SLOTS[3];

      let nextSlotId = earliestSlot.id;
      let nextUseCustom = false;
      let nextDate = earliestSlot.dateOffset === 0 ? todayIst : tomorrowIst;
      let nextTimeSlot = earliestSlot.slot;

      const isQuickSlotStillValid = (slotId: string) => {
        if (slotId === "today-express") return isExpressAvail;
        if (slotId === "today-afternoon") return isAfternoonAvail;
        if (slotId === "today-evening") return isEveningAvail;
        if (slotId === "tomorrow-morning") return true;
        return false;
      };

      const isCustomWindowStillValid = (windowStr: string, dateStr: string) => {
        if (!ALLOWED_CUSTOM_TIME_WINDOWS.has(windowStr)) return false;
        if (dateStr !== todayIst) return true;
        const lower = windowStr.toLowerCase();
        if (lower.includes("morning")) return isMorningAvail;
        if (lower.includes("afternoon")) return isAfternoonAvail;
        if (lower.includes("evening")) return isEveningAvail;
        return false;
      };

      if (qSlot === "custom" || qDate || qTime) {
        const minDateIst = isExpressAvail ? todayIst : tomorrowIst;
        const validDate =
          isValidIsoCalendarDate(qDate) && qDate >= minDateIst && qDate <= maxIst;
        const validWindow = isCustomWindowStillValid(
          qTime,
          validDate ? qDate : minDateIst
        );

        if (qSlot && qSlot !== "custom" && !QUICK_SLOTS.some((s) => s.id === qSlot)) {
          hasTamperedParams = true;
        } else if ((qDate && !validDate) || (qTime && !validWindow)) {
          hasTamperedParams = true;
        }

        if (validDate && validWindow) {
          hasInteractedSlotRef.current = true;
          nextUseCustom = true;
          nextDate = qDate;
          nextTimeSlot = qTime;
        }
      } else if (qSlot) {
        const foundQuick = QUICK_SLOTS.find((s) => s.id === qSlot);
        if (foundQuick && isQuickSlotStillValid(foundQuick.id)) {
          hasInteractedSlotRef.current = true;
          nextSlotId = foundQuick.id;
          nextDate = foundQuick.dateOffset === 0 ? todayIst : tomorrowIst;
          nextTimeSlot = foundQuick.slot;
        } else {
          hasTamperedParams = true;
        }
      }

      // 5. Resolve Stage with strict clamping against verified DB selections
      const canStage2 = Boolean(matchedBrand && matchedModelName);
      const canStage3 = Boolean(
        canStage2 && (matchedServices.length > 0 || resolvedFreeInspection)
      );

      let targetStage: 1 | 2 | 3 = 1;
      if (qStageRaw) {
        if (qStageRaw === "1" || qStageRaw === "2" || qStageRaw === "3") {
          const requested = Number(qStageRaw) as 1 | 2 | 3;
          if (requested === 3 && canStage3) {
            targetStage = 3;
          } else if (requested === 3 && !canStage3) {
            targetStage = canStage2 ? 2 : 1;
            hasTamperedParams = true;
          } else if (requested === 2 && canStage2) {
            targetStage = 2;
          } else if (requested === 2 && !canStage2) {
            targetStage = 1;
            hasTamperedParams = true;
          } else {
            targetStage = 1;
          }
        } else {
          hasTamperedParams = true;
        }
      } else if (canStage3) {
        targetStage = 3;
      } else if (canStage2) {
        targetStage = 2;
      } else {
        targetStage = 1;
      }

      const issueDesc =
        matchedServices.length > 0
          ? matchedServices.map((s) => s.name).join(", ")
          : resolvedFreeInspection
          ? "Free Shop Drop-Off Inspection — Technician to inspect and discuss next repairs"
          : "";

      // Batch state updates
      modelsRef.current = brandModels;
      setSelectedBrand(matchedBrand);
      setModels(brandModels);
      setSelectedModel(matchedModelObj);
      setModelInput(matchedModelName);
      setSelectedServices(matchedServices);
      setIsFreeInspection(resolvedFreeInspection);
      setSelectedSlotId(nextSlotId);
      setUseCustomSlotState(nextUseCustom);
      setCurrentStage(targetStage);
      setTamperWarning(hasTamperedParams);
      setHasPreFilled(Boolean(matchedBrand || matchedServices.length > 0 || resolvedArea || resolvedMode !== "doorstep"));

      setFormData((prev) => ({
        ...prev,
        brand: matchedBrand ? matchedBrand.name : "",
        model: matchedModelName,
        selectedServiceSlugs: matchedServices.map((s) => s.slug),
        issueDescription: issueDesc,
        additionalNotes: qNotes,
        serviceMode: resolvedMode,
        date: nextDate,
        timeSlot: nextTimeSlot,
        area: resolvedArea,
        pincode: resolvedPincode,
        ...(isInitialRun
          ? {
              name: prev.name || draftName,
              phone: prev.phone || draftPhone,
              streetAddress: prev.streetAddress || draftStreetAddress,
            }
          : {}),
      }));

      // Normalize URL after prefill so canonical & sanitized params replace any tampered/legacy values
      if (isInitialRun || hasTamperedParams) {
        const modelParam = matchedModelObj?.slug || matchedModelName;
        const hasAnyInput = Boolean(
          matchedBrand ||
            modelParam ||
            matchedServices.length > 0 ||
            resolvedFreeInspection ||
            resolvedArea ||
            resolvedPincode ||
            qNotes ||
            resolvedMode !== "doorstep" ||
            hasInteractedSlotRef.current
        );
        if (hasAnyInput || hasTamperedParams) {
          syncUrlFromState({
            brandSlug: matchedBrand?.slug || "",
            modelParam,
            serviceSlugs: matchedServices.map((s) => s.slug),
            freeInspection: resolvedFreeInspection,
            notes: qNotes,
            mode: resolvedMode,
            slotId: nextSlotId,
            customSlot: nextUseCustom,
            date: nextDate,
            timeSlot: nextTimeSlot,
            area: resolvedArea,
            pincode: resolvedPincode,
            stage: targetStage,
          });
        }
      }
    },
    [syncUrlFromState]
  );

  // Keep refs updated for external searchParams synchronization
  useEffect(() => {
    modelsRef.current = models;
  }, [models]);

  useEffect(() => {
    brandsRef.current = brands;
  }, [brands]);

  useEffect(() => {
    servicesRef.current = services;
  }, [services]);

  // 1. Initial Mount Load & Prefill
  useEffect(() => {
    if (hasInitializedRef.current) return;
    let isSubscribed = true;

    async function init() {
      try {
        let loadedBrands = initialBrands;
        let loadedServices = initialServices;

        if (loadedBrands.length === 0 || loadedServices.length === 0) {
          setIsLoadingCatalog(true);
          const [brandRes, serviceRes] = await Promise.all([
            loadedBrands.length === 0 ? fetch("/api/brands").catch(() => null) : null,
            loadedServices.length === 0 ? fetch("/api/services").catch(() => null) : null,
          ]);

          if (brandRes && brandRes.ok) {
            const brandJson = await brandRes.json();
            if (brandJson.success && Array.isArray(brandJson.data?.brands)) {
              loadedBrands = brandJson.data.brands;
            }
          }

          if (serviceRes && serviceRes.ok) {
            const serviceJson = await serviceRes.json();
            if (serviceJson.success && Array.isArray(serviceJson.data?.services)) {
              loadedServices = serviceJson.data.services;
            }
          }

          if (!isSubscribed) return;
          brandsRef.current = loadedBrands;
          servicesRef.current = loadedServices;
          setBrands(loadedBrands);
          setServices(loadedServices);
        }

        const initialParams = new URLSearchParams(searchParams?.toString() || "");
        prevExternalQueryRef.current = initialParams.toString();
        await applyParamsToWizard(initialParams, loadedBrands, loadedServices, true);

        if (isSubscribed) {
          hasInitializedRef.current = true;
        }
      } catch (err) {
        console.error("Failed to initialize booking wizard:", err);
      } finally {
        if (isSubscribed) {
          setIsLoadingCatalog(false);
          setIsPrefilling(false);
        }
      }
    }

    init();

    return () => {
      isSubscribed = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Watch for EXTERNAL searchParams changes (e.g. browser Back/Forward or external <Link>)
  useEffect(() => {
    if (!hasInitializedRef.current) return;
    const incomingQuery = searchParams?.toString() || "";
    if (
      incomingQuery === prevExternalQueryRef.current ||
      incomingQuery === lastSyncedQueryRef.current
    ) {
      return;
    }

    prevExternalQueryRef.current = incomingQuery;
    lastSyncedQueryRef.current = incomingQuery;
    const params = new URLSearchParams(incomingQuery);
    setIsPrefilling(true);
    applyParamsToWizard(
      params,
      brandsRef.current,
      servicesRef.current,
      false
    ).finally(() => {
      setIsPrefilling(false);
    });
  }, [searchParams, applyParamsToWizard]);

  // 2. Load Models dynamically from DB when Brand changes via user selection
  useEffect(() => {
    if (!selectedBrand) return;
    if (fetchedModelsBrandRef.current === selectedBrand.slug) {
      return;
    }

    const currentBrand = selectedBrand;
    let isSubscribed = true;

    async function loadModels() {
      setIsLoadingModels(true);
      try {
        const query = currentBrand._id
          ? `brand=${encodeURIComponent(currentBrand._id)}`
          : `brand=${encodeURIComponent(currentBrand.slug)}`;
        const res = await fetch(`/api/models?${query}`).catch(() => null);

        let loadedModels: ModelItem[] = [];
        if (res && res.ok) {
          const json = await res.json();
          if (json.success && Array.isArray(json.data?.models)) {
            loadedModels = json.data.models;
          }
        }

        if (isSubscribed) {
          fetchedModelsBrandRef.current = currentBrand.slug;
          setModels(loadedModels);
        }
      } catch (err) {
        console.error("Failed to load models from DB:", err);
      } finally {
        if (isSubscribed) {
          setIsLoadingModels(false);
        }
      }
    }

    loadModels();

    return () => {
      isSubscribed = false;
    };
  }, [selectedBrand]);

  // 3. Synchronize discrete selections immediately to URL params
  const modelParamValue = selectedModel?.slug || formData.model.trim();
  const serviceSlugsKey = useMemo(
    () => selectedServices.map((s) => s.slug).join(","),
    [selectedServices]
  );

  useEffect(() => {
    if (!hasInitializedRef.current || bookingSuccess) return;

    syncUrlFromState({
      brandSlug: selectedBrand?.slug || "",
      modelParam: modelParamValue,
      serviceSlugs: selectedServices.map((s) => s.slug),
      freeInspection: isFreeInspection,
      notes: formData.additionalNotes || "",
      mode: formData.serviceMode,
      slotId: selectedSlotId,
      customSlot: useCustomSlot,
      date: formData.date,
      timeSlot: formData.timeSlot,
      area: formData.area,
      pincode: formData.pincode,
      stage: currentStage,
    });
    // Text inputs (notes, area, pincode) are synced via the debounced effect below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    selectedBrand?.slug,
    modelParamValue,
    serviceSlugsKey,
    isFreeInspection,
    formData.serviceMode,
    selectedSlotId,
    useCustomSlot,
    formData.date,
    formData.timeSlot,
    currentStage,
    bookingSuccess,
  ]);

  // 4. Synchronize text-entry params (notes, area, pincode) with gentle debounce
  useEffect(() => {
    if (!hasInitializedRef.current || bookingSuccess) return;

    if (debouncedTextSyncRef.current) {
      clearTimeout(debouncedTextSyncRef.current);
    }

    debouncedTextSyncRef.current = setTimeout(() => {
      syncUrlFromState({
        brandSlug: selectedBrand?.slug || "",
        modelParam: modelParamValue,
        serviceSlugs: selectedServices.map((s) => s.slug),
        freeInspection: isFreeInspection,
        notes: formData.additionalNotes || "",
        mode: formData.serviceMode,
        slotId: selectedSlotId,
        customSlot: useCustomSlot,
        date: formData.date,
        timeSlot: formData.timeSlot,
        area: formData.area,
        pincode: formData.pincode,
        stage: currentStage,
      });
    }, 220);

    return () => {
      if (debouncedTextSyncRef.current) {
        clearTimeout(debouncedTextSyncRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.additionalNotes, formData.area, formData.pincode]);

  const handleSelectQuickSlot = useCallback(
    (slotItem: QuickSlot) => {
      hasInteractedSlotRef.current = true;
      setSelectedSlotId(slotItem.id);
      setUseCustomSlotState(false);

      const slotDate = slotItem.dateOffset === 0 ? todayStr : tomorrowStr;
      setFormData((prev) => ({
        ...prev,
        date: slotDate,
        timeSlot: slotItem.slot,
      }));
    },
    [todayStr, tomorrowStr]
  );

  const setUseCustomSlot = useCallback(
    (useCustom: boolean) => {
      hasInteractedSlotRef.current = true;
      setUseCustomSlotState(useCustom);
      if (useCustom) {
        setFormData((prev) =>
          prev.date < minSelectableDate
            ? { ...prev, date: minSelectableDate }
            : prev
        );
      }
    },
    [minSelectableDate]
  );

  // Auto-switch to earliest available slot and keep formData.date synchronized on time updates
  useEffect(() => {
    if (currentTimeInMinutes === null) return;

    const timer = setTimeout(() => {
      if (useCustomSlot) {
        if (formData.date < minSelectableDate) {
          setFormData((prev) => ({
            ...prev,
            date: minSelectableDate,
          }));
        }
        return;
      }

      const isExpressAvail = currentTimeInMinutes <= CUTOFFS.EXPRESS_MINUTES;
      const isAfternoonAvail = currentTimeInMinutes < CUTOFFS.AFTERNOON_MINUTES;
      const isEveningAvail = currentTimeInMinutes < CUTOFFS.EVENING_MINUTES;

      const earliestAvailableSlot: QuickSlot = isExpressAvail
        ? QUICK_SLOTS[0]
        : isAfternoonAvail
        ? QUICK_SLOTS[1]
        : isEveningAvail
        ? QUICK_SLOTS[2]
        : QUICK_SLOTS[3];

      const isCurrentlySelectedValid =
        (selectedSlotId === "today-express" && isExpressAvail) ||
        (selectedSlotId === "today-afternoon" && isAfternoonAvail) ||
        (selectedSlotId === "today-evening" && isEveningAvail) ||
        selectedSlotId === "tomorrow-morning";

      const targetSlot = isCurrentlySelectedValid
        ? QUICK_SLOTS.find((s) => s.id === selectedSlotId) || earliestAvailableSlot
        : earliestAvailableSlot;

      const targetDate = targetSlot.dateOffset === 0 ? todayStr : tomorrowStr;

      if (!isCurrentlySelectedValid) {
        setSelectedSlotId(targetSlot.id);
      }

      setFormData((prev) => {
        if (prev.date !== targetDate || prev.timeSlot !== targetSlot.slot) {
          return {
            ...prev,
            date: targetDate,
            timeSlot: targetSlot.slot,
          };
        }
        return prev;
      });
    }, 0);

    return () => clearTimeout(timer);
  }, [
    currentTimeInMinutes,
    selectedSlotId,
    useCustomSlot,
    minSelectableDate,
    todayStr,
    tomorrowStr,
    formData.date,
  ]);

  // Brand categorization (Popular vs All from DB)
  const { popularBrands, otherBrands } = useMemo(() => {
    const popular = brands.filter((b) => b.isPopular);
    const popList = popular.length > 0 ? popular : brands.slice(0, 8);
    const others = brands.filter((b) => !popList.some((p) => p.slug === b.slug));
    return { popularBrands: popList, otherBrands: others };
  }, [brands]);

  // Popular models vs filtered list
  const popularModels = useMemo(() => {
    const pop = models.filter((m) => m.isPopular);
    return pop.length > 0 ? pop.slice(0, 8) : models.slice(0, 8);
  }, [models]);

  const filteredModels = useMemo(() => {
    if (!modelInput.trim()) return [];
    return models.filter((m) =>
      m.name.toLowerCase().includes(modelInput.trim().toLowerCase())
    );
  }, [models, modelInput]);

  // Helper to get base price for a service considering the selected model
  const getServiceBasePrice = useCallback(
    (service: ServiceItem): number => {
      let price = service.startingPrice;
      if (selectedModel?.servicePricing) {
        const custom = selectedModel.servicePricing.find((sp) => {
          if (typeof sp.service === "object" && sp.service !== null) {
            return (
              sp.service.slug === service.slug ||
              sp.service._id === service._id
            );
          }
          return sp.service === service._id;
        });
        if (custom?.price) price = custom.price;
      }
      return price;
    },
    [selectedModel]
  );

  // Multi-service pricing breakdown with intelligent shared-labor combo savings
  const pricingBreakdown = useMemo<MultiServicePricingBreakdown>(() => {
    if (selectedServices.length === 0) {
      return {
        subtotal: 0,
        comboDiscount: 0,
        estimatedTotal: 0,
        itemizedPrices: [],
      };
    }

    const summary = calculateComboPricing(
      selectedServices.map((service) => ({
        service,
        slug: service.slug,
        name: service.name,
        basePrice: getServiceBasePrice(service),
      }))
    );

    return {
      subtotal: summary.subtotal,
      comboDiscount: summary.comboDiscount,
      estimatedTotal: summary.estimatedTotal,
      itemizedPrices: summary.items.map((entry) => ({
        service: entry.item.service,
        originalPrice: entry.originalPrice,
        discountedPrice: entry.discountedPrice,
        discountAmount: entry.discountAmount,
        discountPercent: entry.discountPercent,
        isSecondary: entry.isSecondary,
        isDiscounted: entry.isDiscounted,
      })),
    };
  }, [selectedServices, getServiceBasePrice]);

  const dynamicPrice = useMemo(() => {
    return pricingBreakdown.estimatedTotal > 0 ? pricingBreakdown.estimatedTotal : null;
  }, [pricingBreakdown]);

  // Selection actions
  const handleSelectBrand = useCallback(
    (brand: BrandItem) => {
      if (selectedBrand?.slug === brand.slug) {
        return;
      }
      fetchedModelsBrandRef.current = null;
      setSelectedBrand(brand);
      setSelectedModel(null);
      setModels([]);
      setModelInput("");
      setErrorMessage("");
      setFormData((prev) => ({
        ...prev,
        brand: brand.name,
        model: "",
      }));
    },
    [selectedBrand?.slug]
  );

  const handleSelectModel = useCallback(
    (model: ModelItem | string) => {
      if (typeof model === "string") {
        const trimmed = model.trim();
        if (!trimmed) {
          setSelectedModel(null);
          setModelInput("");
          setFormData((prev) => ({ ...prev, model: "" }));
          setErrorMessage("");
          return;
        }
        const matched = models.find(
          (m) =>
            m.name.toLowerCase() === trimmed.toLowerCase() ||
            m.slug.toLowerCase() === trimmed.toLowerCase()
        );
        setSelectedModel(
          matched || {
            name: trimmed,
            slug: slugifyModel(trimmed) || trimmed.toLowerCase(),
          }
        );
        setModelInput(matched ? matched.name : trimmed);
        setFormData((prev) => ({ ...prev, model: matched ? matched.name : trimmed }));
      } else {
        setSelectedModel(model);
        setModelInput(model.name);
        setFormData((prev) => ({ ...prev, model: model.name }));
      }
      setErrorMessage("");
    },
    [models]
  );

  const toggleService = useCallback((service: ServiceItem) => {
    setIsFreeInspection(false);
    setSelectedServices((prev) => {
      const exists = prev.some(
        (s) => s.slug === service.slug || (s._id && s._id === service._id)
      );
      const updated = exists
        ? prev.filter(
            (s) => s.slug !== service.slug && (!s._id || s._id !== service._id)
          )
        : [...prev, service];

      setFormData((f) => ({
        ...f,
        selectedServiceSlugs: updated.map((s) => s.slug),
        issueDescription: updated.map((s) => s.name).join(", "),
      }));
      return updated;
    });
    setErrorMessage("");
  }, []);

  const isServiceSelected = useCallback(
    (slug: string) => selectedServices.some((s) => s.slug === slug),
    [selectedServices]
  );

  const clearServices = useCallback(() => {
    setSelectedServices([]);
    setIsFreeInspection(false);
    setFormData((f) => ({
      ...f,
      selectedServiceSlugs: [],
      issueDescription: "",
    }));
  }, []);

  const handleSelectService = useCallback(
    (service: ServiceItem) => {
      toggleService(service);
    },
    [toggleService]
  );

  const updateFormData = useCallback((partial: Partial<BookingFormData>) => {
    if (partial.serviceMode !== undefined) {
      hasInteractedModeRef.current = true;
    }
    if (partial.date !== undefined || partial.timeSlot !== undefined) {
      hasInteractedSlotRef.current = true;
    }

    setFormData((prev) => ({ ...prev, ...partial }));
    setFieldErrors((prev) => {
      const keys = Object.keys(partial);
      let hasChanged = false;
      const next = { ...prev };
      for (const k of keys) {
        if (next[k]) {
          delete next[k];
          hasChanged = true;
        }
      }
      return hasChanged ? next : prev;
    });
  }, []);

  // Focus management helper for accessible stage transitions
  const focusStageHeading = useCallback(() => {
    setTimeout(() => {
      const heading = document.getElementById("stage-heading");
      if (heading) {
        heading.focus();
      }
    }, 60);
  }, []);

  const selectFreeInspectionAndProceed = useCallback(() => {
    hasInteractedModeRef.current = true;
    setErrorMessage("");
    setTamperWarning(false);
    setFieldErrors({});
    setSelectedServices([]);
    setIsFreeInspection(true);
    setFormData((prev) => ({
      ...prev,
      serviceMode: "walk_in",
      selectedServiceSlugs: [],
      issueDescription:
        "Free Shop Drop-Off Inspection — Technician to inspect and discuss next repairs",
    }));
    setCurrentStage(3);
    window.scrollTo({ top: 80, behavior: "smooth" });
    focusStageHeading();
  }, [focusStageHeading]);

  // Stage Navigation
  const setStage = useCallback(
    (stage: 1 | 2 | 3) => {
      setErrorMessage("");
      setFieldErrors({});
      setCurrentStage(stage);
      window.scrollTo({ top: 80, behavior: "smooth" });
      focusStageHeading();
    },
    [focusStageHeading]
  );

  const goToNextStage = useCallback(() => {
    setErrorMessage("");
    setTamperWarning(false);
    setFieldErrors({});

    if (currentStage === 1) {
      // Commit uncommitted typed model input seamlessly on Continue
      const effectiveModel = formData.model.trim() || modelInput.trim();
      if (!formData.model.trim() && modelInput.trim()) {
        handleSelectModel(modelInput.trim());
      }

      const parseRes = stageDeviceSchema.safeParse({
        brand: formData.brand,
        model: effectiveModel,
      });

      if (!parseRes.success) {
        const issues = formatZodIssues(parseRes.error.issues);
        setFieldErrors(issues);
        setErrorMessage(
          parseRes.error.issues[0]?.message || "Please complete device selection."
        );
        return;
      }

      setCurrentStage(2);
      window.scrollTo({ top: 80, behavior: "smooth" });
      focusStageHeading();
    } else if (currentStage === 2) {
      const selectedSlugs = selectedServices.map((s) => s.slug);
      const parseRes = stageServiceSchema.safeParse({
        selectedServiceSlugs: selectedSlugs,
        issueDescription: formData.issueDescription,
        additionalNotes: formData.additionalNotes,
      });

      if (!parseRes.success) {
        const issues = formatZodIssues(parseRes.error.issues);
        setFieldErrors(issues);
        setErrorMessage(
          parseRes.error.issues[0]?.message ||
            "Please select at least one repair service."
        );
        return;
      }

      setCurrentStage(3);
      window.scrollTo({ top: 80, behavior: "smooth" });
      focusStageHeading();
    }
  }, [
    currentStage,
    formData.brand,
    formData.model,
    formData.issueDescription,
    formData.additionalNotes,
    modelInput,
    handleSelectModel,
    selectedServices,
    focusStageHeading,
  ]);

  const goToPrevStage = useCallback(() => {
    setErrorMessage("");
    setTamperWarning(false);
    setFieldErrors({});
    if (currentStage > 1) {
      setCurrentStage((prev) => (prev - 1) as 1 | 2 | 3);
      window.scrollTo({ top: 80, behavior: "smooth" });
      focusStageHeading();
    }
  }, [currentStage, focusStageHeading]);

  // Submission handler with Zod validation
  const submitBooking = useCallback(async () => {
    setErrorMessage("");
    setTamperWarning(false);
    setFieldErrors({});

    const cleanPhone = formData.phone.replace(/\D/g, "");
    const cleanAddress = formData.streetAddress?.trim() || "";
    const cleanPincode = formData.pincode?.replace(/\D/g, "") || "";
    const cleanArea = formData.area?.trim() || "";
    const activeServiceMode = formData.serviceMode || "doorstep";

    const parseRes = stageConfirmSchema.safeParse({
      serviceMode: activeServiceMode,
      name: formData.name,
      phone: cleanPhone,
      area: cleanArea,
      streetAddress: cleanAddress,
      pincode: cleanPincode,
      date: formData.date,
      timeSlot: formData.timeSlot,
    });

    if (!parseRes.success) {
      const issues = formatZodIssues(parseRes.error.issues);
      setFieldErrors(issues);
      setErrorMessage(
        parseRes.error.issues[0]?.message || "Please complete all required fields."
      );

      const firstKey = parseRes.error.issues[0]?.path[0];
      if (typeof firstKey === "string") {
        setTimeout(() => {
          const el = document.querySelector(
            `#${firstKey}Input, #${firstKey}, input[name="${firstKey}"]`
          ) as HTMLElement;
          el?.focus?.();
        }, 50);
      }
      return;
    }

    setIsSubmitting(true);

    try {
      const servicesPayload = pricingBreakdown.itemizedPrices.map((item) => ({
        serviceId: item.service._id ? String(item.service._id) : undefined,
        name: item.service.name,
        slug: item.service.slug,
        price: item.discountedPrice,
      }));

      const finalPrice = pricingBreakdown.estimatedTotal;
      const issuesText =
        selectedServices.map((s) => s.name).join(", ") ||
        formData.issueDescription.trim() ||
        "Free Shop Drop-Off Inspection & Diagnostic";
      const finalIssueDesc = formData.additionalNotes?.trim()
        ? `${issuesText} - Notes: ${formData.additionalNotes.trim()}`
        : issuesText;

      const isWalkIn = activeServiceMode === "walk_in";
      const payloadArea = isWalkIn
        ? cleanArea || "Sadashiv Peth (Shop Drop-Off)"
        : cleanArea;
      const payloadAddress = isWalkIn
        ? cleanAddress ||
          "Shop No. 3, Purva Plaza, Near SP College, Sadashiv Peth (Free Inspection Drop-Off)"
        : cleanAddress;
      const payloadPincode = isWalkIn
        ? /^\d{6}$/.test(cleanPincode)
          ? cleanPincode
          : "411030"
        : cleanPincode;

      const payload = {
        customer: {
          name: formData.name.trim(),
          phone: cleanPhone,
        },
        device: {
          brand: formData.brand.trim() || "Smartphone",
          model: formData.model.trim(),
        },
        services: servicesPayload,
        service: selectedServices[0]?._id
          ? String(selectedServices[0]._id)
          : undefined,
        pricing: {
          estimatedPrice: finalPrice > 0 ? finalPrice : undefined,
          paymentStatus: "unpaid" as const,
        },
        issueDescription: finalIssueDesc,
        serviceMode: activeServiceMode,
        address: {
          area: payloadArea,
          streetAddress: payloadAddress,
          pincode: payloadPincode,
          city: "Pune",
        },
        preferredSlot: {
          date: formData.date,
          timeSlot: formData.timeSlot,
        },
        locale,
      };

      const res = await fetch("/api/repair-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-quickfix-csrf": "quickfix-valid",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        if (data.error?.details && typeof data.error.details === "object") {
          const serverErrors: Record<string, string> = {};
          for (const [key, msg] of Object.entries(data.error.details)) {
            const fieldName = key.split(".").pop() || key;
            serverErrors[fieldName] = String(msg);
          }
          setFieldErrors(serverErrors);
        }
        throw new Error(
          data.error?.message ||
            "Failed to schedule repair. Please call our helpline."
        );
      }

      try {
        sessionStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // Ignore
      }

      setBookingSuccess({
        bookingReference: data.data.bookingReference,
        message: data.data.message,
        slotDate: formData.date,
        timeSlot: formData.timeSlot,
      });
      window.scrollTo({ top: 60, behavior: "smooth" });
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Failed to schedule repair. Please call our helpline."
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [formData, locale, selectedServices, pricingBreakdown]);

  const resetWizard = useCallback(() => {
    hasInteractedModeRef.current = false;
    hasInteractedSlotRef.current = false;
    fetchedModelsBrandRef.current = null;
    lastSyncedQueryRef.current = "";
    prevExternalQueryRef.current = "";

    try {
      sessionStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore
    }

    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", window.location.pathname);
    }

    setBookingSuccess(null);
    setCurrentStage(1);
    setSelectedBrand(null);
    setSelectedModel(null);
    setModels([]);
    setSelectedServices([]);
    setIsFreeInspection(false);
    setHasPreFilled(false);
    setModelInput("");
    setErrorMessage("");
    setTamperWarning(false);
    setFieldErrors({});
    setUseCustomSlotState(false);

    const isAllTodayClosed =
      currentTimeInMinutes !== null && currentTimeInMinutes > CUTOFFS.EXPRESS_MINUTES;
    const defaultSlot = isAllTodayClosed ? QUICK_SLOTS[3] : QUICK_SLOTS[0];
    const initialDate = isAllTodayClosed ? tomorrowStr : todayStr;

    setSelectedSlotId(defaultSlot.id);
    setFormData({
      brand: "",
      model: "",
      selectedServiceSlugs: [],
      issueDescription: "",
      additionalNotes: "",
      serviceMode: "doorstep",
      date: initialDate,
      timeSlot: defaultSlot.slot,
      area: "",
      streetAddress: "",
      pincode: "",
      name: "",
      phone: "",
    });
  }, [currentTimeInMinutes, todayStr, tomorrowStr]);

  const value = useMemo(
    () => ({
      currentStage,
      setStage,
      goToNextStage,
      goToPrevStage,
      brands,
      popularBrands,
      otherBrands,
      models,
      popularModels,
      filteredModels,
      services,
      isLoadingCatalog,
      isLoadingModels,
      isPrefilling,
      isSyncingUrl,
      selectedBrand,
      selectedModel,
      selectedServices,
      selectedService,
      isFreeInspection,
      modelInput,
      dynamicPrice,
      pricingBreakdown,
      hasPreFilled,
      selectedSlotId,
      useCustomSlot,
      formData,
      todayStr,
      tomorrowStr,
      minSelectableDate,
      maxSelectableDate,
      currentTimeInMinutes,
      isSlotAvailable,
      getSlotDisabledReason,
      isTimeWindowAvailableForDate,
      errorMessage,
      setErrorMessage,
      tamperWarning,
      setTamperWarning,
      fieldErrors,
      isSubmitting,
      bookingSuccess,
      handleSelectBrand,
      handleSelectModel,
      toggleService,
      isServiceSelected,
      clearServices,
      handleSelectService,
      selectFreeInspectionAndProceed,
      setModelInput,
      updateFormData,
      handleSelectQuickSlot,
      setUseCustomSlot,
      submitBooking,
      resetWizard,
    }),
    [
      currentStage,
      setStage,
      goToNextStage,
      goToPrevStage,
      brands,
      popularBrands,
      otherBrands,
      models,
      popularModels,
      filteredModels,
      services,
      isLoadingCatalog,
      isLoadingModels,
      isPrefilling,
      isSyncingUrl,
      selectedBrand,
      selectedModel,
      selectedServices,
      selectedService,
      isFreeInspection,
      modelInput,
      dynamicPrice,
      pricingBreakdown,
      hasPreFilled,
      selectedSlotId,
      useCustomSlot,
      formData,
      todayStr,
      tomorrowStr,
      minSelectableDate,
      maxSelectableDate,
      currentTimeInMinutes,
      isSlotAvailable,
      getSlotDisabledReason,
      isTimeWindowAvailableForDate,
      errorMessage,
      tamperWarning,
      fieldErrors,
      isSubmitting,
      bookingSuccess,
      handleSelectBrand,
      handleSelectModel,
      toggleService,
      isServiceSelected,
      clearServices,
      handleSelectService,
      selectFreeInspectionAndProceed,
      updateFormData,
      handleSelectQuickSlot,
      setUseCustomSlot,
      submitBooking,
      resetWizard,
    ]
  );

  return (
    <BookingWizardContext.Provider value={value}>
      {children}
    </BookingWizardContext.Provider>
  );
}

export function useBookingWizard() {
  const context = useContext(BookingWizardContext);
  if (!context) {
    throw new Error("useBookingWizard must be used within a BookingWizardProvider");
  }
  return context;
}

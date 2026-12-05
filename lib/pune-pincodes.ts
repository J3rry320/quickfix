import localitiesData from "@/config/localities.json";

export interface LocalityInfo {
  name: string;
  primaryArea: string;
  zone?: string;
  dispatchTime?: string;
  landmark?: string;
  isFreePickupZone?: boolean;
}

/**
 * The 15 localities inside the 2km radius of the Sadashiv Peth shop
 * where doorstep pickup and return is 100% free (₹0 pickup charge).
 */
export const FREE_PICKUP_AREAS = [
  "Sadashiv Peth",
  "Navi Peth",
  "Narayan Peth",
  "Shaniwar Peth",
  "Budhwar Peth",
  "Shukrawar Peth",
  "Kasba Peth",
  "Deccan Gymkhana",
  "Erandwane",
  "Dattawadi",
  "Parvati Paytha",
  "Swargate",
  "Lokmanya Nagar",
  "Rajendra Nagar",
  "Mandai",
] as const;

const FREE_PICKUP_AREA_SET = new Set(
  FREE_PICKUP_AREAS.map((a) => a.toLowerCase())
);

/**
 * Checks whether a given area/locality name belongs to the 2km Free Doorstep Pickup Zone
 * around the Sadashiv Peth shop.
 */
export function isFreePickupLocality(areaName: string | undefined | null): boolean {
  if (!areaName) return false;
  const clean = areaName.trim().toLowerCase();
  if (!clean) return false;

  if (FREE_PICKUP_AREA_SET.has(clean)) {
    return true;
  }

  for (const freeArea of FREE_PICKUP_AREAS) {
    const lowerFree = freeArea.toLowerCase();
    if (clean === lowerFree || clean.includes(lowerFree)) {
      return true;
    }
  }

  return false;
}

// Peripheral / PMRDA Pune district pincodes explicitly serviced in QuickFix coverage
const EXTRA_PUNE_PINCODES = new Set(["412101", "412207", "412105"]);

// Pincodes covering the 2km Free Doorstep Pickup Zone around Sadashiv Peth
export const FREE_PICKUP_PINCODES = new Set<string>(
  localitiesData
    .filter((loc) => Boolean(loc.isFreePickupZone) && Boolean(loc.pincode))
    .map((loc) => loc.pincode)
);

const FREE_PICKUP_AREA_PINCODE_MAP = new Map<string, string>(
  localitiesData
    .filter((loc) => Boolean(loc.isFreePickupZone) && Boolean(loc.pincode))
    .map((loc) => [loc.name.toLowerCase(), loc.pincode])
);

/**
 * Checks whether a 6-digit pincode belongs to the 2km Free Doorstep Pickup Zone
 * around the Sadashiv Peth hub (411030, 411002, 411004, 411009, 411011, 411042).
 */
export function isFreePickupPincode(pincode: string | undefined | null): boolean {
  if (!pincode) return false;
  const clean = pincode.trim();
  if (!/^\d{6}$/.test(clean)) return false;
  return FREE_PICKUP_PINCODES.has(clean);
}

/**
 * Returns the canonical 6-digit pincode for a locality inside the 2km free pickup zone.
 */
export function getFreePickupAreaPincode(areaName: string | undefined | null): string | null {
  if (!areaName) return null;
  return FREE_PICKUP_AREA_PINCODE_MAP.get(areaName.trim().toLowerCase()) || null;
}

/**
 * Validates whether the combined area & pincode fall within the 2km free pickup radius.
 * When a 6-digit pincode is provided, it must be both a valid Pune pincode and inside FREE_PICKUP_PINCODES.
 * If an area name is provided, it must also match a 2km free pickup locality.
 */
export function isFreePickupZoneMatch(
  areaName: string | undefined | null,
  pincode: string | undefined | null
): boolean {
  const cleanPin = (pincode || "").replace(/\D/g, "").trim();
  const cleanArea = (areaName || "").trim();

  if (cleanPin.length === 6) {
    if (!isFreePickupPincode(cleanPin)) {
      return false;
    }
    if (cleanArea.length >= 2) {
      return isFreePickupLocality(cleanArea);
    }
    return true;
  }

  return isFreePickupLocality(cleanArea);
}

// Pre-map pincodes to primary locality names from config
const PINCODE_LOCALITY_MAP = new Map<string, LocalityInfo>();

for (const loc of localitiesData) {
  if (loc.pincode) {
    if (!PINCODE_LOCALITY_MAP.has(loc.pincode)) {
      PINCODE_LOCALITY_MAP.set(loc.pincode, {
        name: loc.name,
        primaryArea: loc.name,
        zone: loc.zone,
        dispatchTime: loc.dispatchTime,
        landmark: loc.landmark,
        isFreePickupZone: Boolean(loc.isFreePickupZone),
      });
    } else {
      // Merge multi-area pincodes (e.g. 411030 for Sadashiv Peth / Navi Peth / Narayan Peth)
      const existing = PINCODE_LOCALITY_MAP.get(loc.pincode)!;
      const parts = existing.name.split(" / ");
      if (!parts.includes(loc.name) && parts.length < 3) {
        existing.name = `${existing.name} / ${loc.name}`;
      }
      if (loc.isFreePickupZone) {
        existing.isFreePickupZone = true;
      }
    }
  }
}

/**
 * Checks whether a given 6-digit Indian PIN code belongs to the Pune & PCMC service region.
 * Pune Urban & PCMC PIN codes strictly start with 411 (411001 to 411099).
 * Also includes verified Pune Metropolitan peripheral postal zones (e.g. 412207 Wagholi, 412101 Ravet).
 */
export function isPunePincode(pincode: string | undefined | null): boolean {
  if (!pincode) return false;
  const clean = pincode.trim();
  if (!/^\d{6}$/.test(clean)) return false;

  // Standard Pune City & PCMC division starts with 411
  if (/^411\d{3}$/.test(clean)) {
    return true;
  }

  // Peripheral Pune coverage
  return EXTRA_PUNE_PINCODES.has(clean) || PINCODE_LOCALITY_MAP.has(clean);
}

/**
 * Looks up the corresponding Pune locality name, zone, and dispatch time for a given pincode.
 */
export function lookupPuneLocality(pincode: string | undefined | null): LocalityInfo | null {
  if (!pincode) return null;
  const clean = pincode.trim();
  if (!/^\d{6}$/.test(clean)) return null;

  return PINCODE_LOCALITY_MAP.get(clean) || null;
}

/**
 * Inspects any entered address string to check if an out-of-Pune 6-digit pincode is present.
 */
export function extractAndValidatePincodeInText(text: string): {
  foundPincode: string | null;
  isPune: boolean;
} {
  if (!text) return { foundPincode: null, isPune: true };
  const match = text.match(/\b\d{6}\b/);
  if (!match) return { foundPincode: null, isPune: true };

  const code = match[0];
  return {
    foundPincode: code,
    isPune: isPunePincode(code),
  };
}

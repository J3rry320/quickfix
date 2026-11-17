import localitiesData from "@/config/localities.json";

export interface LocalityInfo {
  name: string;
  zone?: string;
  dispatchTime?: string;
  landmark?: string;
}

// Peripheral / PMRDA Pune district pincodes explicitly serviced in QuickFix coverage
const EXTRA_PUNE_PINCODES = new Set(["412101", "412207", "412105"]);

// Pre-map pincodes to primary locality names from config
const PINCODE_LOCALITY_MAP = new Map<string, LocalityInfo>();

for (const loc of localitiesData) {
  if (loc.pincode) {
    if (!PINCODE_LOCALITY_MAP.has(loc.pincode)) {
      PINCODE_LOCALITY_MAP.set(loc.pincode, {
        name: loc.name,
        zone: loc.zone,
        dispatchTime: loc.dispatchTime,
        landmark: loc.landmark,
      });
    } else {
      // Merge multi-area pincodes (e.g. 411045 for Baner / Balewadi)
      const existing = PINCODE_LOCALITY_MAP.get(loc.pincode)!;
      if (!existing.name.includes(loc.name)) {
        existing.name = `${existing.name} / ${loc.name}`;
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

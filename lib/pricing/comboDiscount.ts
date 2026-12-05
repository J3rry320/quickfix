export type ComboDiscountTier =
  | "primary"
  | "oem_major"
  | "oem_bundle_credit"
  | "shared_opening"
  | "shared_labor"
  | "add_on";

export interface ComboPricingInput {
  slug: string;
  name: string;
  basePrice: number;
}

export interface ComboPricingResultItem<T extends ComboPricingInput> {
  item: T;
  originalPrice: number;
  discountedPrice: number;
  discountAmount: number;
  discountPercent: number;
  tier: ComboDiscountTier;
  isSecondary: boolean;
  isDiscounted: boolean;
}

export interface ComboPricingSummary<T extends ComboPricingInput> {
  subtotal: number;
  comboDiscount: number;
  estimatedTotal: number;
  items: ComboPricingResultItem<T>[];
}

interface DiscountRule {
  tier: Exclude<ComboDiscountTier, "primary" | "oem_bundle_credit">;
  percent: number;
}

/**
 * Determine the combo discount tier and percentage for a secondary repair
 * based on shared-disassembly labor and OEM component margin economics.
 */
export function getSecondaryComboRule(
  slug: string,
  name: string,
  basePrice: number
): DiscountRule {
  const key = `${slug} ${name}`.toLowerCase();

  // 1. Camera glass / lens protector (check before generic camera & glass rules):
  // Negligible part cost and zero extra teardown when the phone is already open.
  if (
    (key.includes("camera") && (key.includes("glass") || key.includes("protector"))) ||
    key.includes("lens-protector") ||
    key.includes("lens protector") ||
    key.includes("camera-glass") ||
    key.includes("camera glass")
  ) {
    return { tier: "add_on", percent: 20 };
  }

  // 2. High-part-cost / separate-assembly OEM repairs:
  // Protects provider margins on expensive OEM modules and specialized bench work.
  if (
    key.includes("screen") ||
    key.includes("display") ||
    key.includes("oled") ||
    key.includes("lcd") ||
    key.includes("touchscreen") ||
    key.includes("back-glass") ||
    key.includes("back glass") ||
    key.includes("back-panel") ||
    key.includes("back panel") ||
    key.includes("housing") ||
    key.includes("frame") ||
    key.includes("motherboard") ||
    key.includes("logic board") ||
    key.includes("chip") ||
    key.includes("camera") ||
    key.includes("ois")
  ) {
    return { tier: "oem_major", percent: 0 };
  }

  // 3. Shared-labor flex, charging & audio repairs:
  // Low component cost and directly accessible once the primary repair opens the device.
  if (
    key.includes("charg") ||
    key.includes("port") ||
    key.includes("dock") ||
    key.includes("jack") ||
    key.includes("usb") ||
    key.includes("flex") ||
    key.includes("speaker") ||
    key.includes("earpiece") ||
    key.includes("mic") ||
    key.includes("audio") ||
    key.includes("ringer") ||
    key.includes("button") ||
    key.includes("vibrator")
  ) {
    return { tier: "shared_labor", percent: 15 };
  }

  // 4. Moderate-part-cost repairs with shared opening labor (battery, liquid cleaning):
  if (
    key.includes("battery") ||
    key.includes("cell") ||
    key.includes("water") ||
    key.includes("liquid") ||
    key.includes("moisture") ||
    key.includes("ultrasonic")
  ) {
    return { tier: "shared_opening", percent: 10 };
  }

  // 5. Fallback for any other custom catalog service
  return basePrice <= 1000
    ? { tier: "shared_labor", percent: 15 }
    : { tier: "shared_opening", percent: 10 };
}

function roundDiscountToNearest10(basePrice: number, percent: number): number {
  if (percent <= 0 || basePrice <= 0) return 0;
  return Math.round((basePrice * (percent / 100)) / 10) * 10;
}

/**
 * Compute deterministic multi-repair combo pricing shared across the estimator,
 * booking wizard, and server-side booking API.
 *
 * - Highest-priced repair is the primary repair (0% off).
 * - Secondary repairs receive tiered discounts based on shared-labor economics
 *   (20% on minor lens/glass add-ons, 15% on flex/charging/audio, 10% on battery/liquid,
 *   0% on high-cost OEM assemblies like display, back glass, motherboard, or camera module).
 * - If 2+ major OEM repairs are booked with no shared-labor add-ons, a modest 5%
 *   (max ₹250) multi-repair bundle credit is applied to the first secondary item.
 */
export function calculateComboPricing<T extends ComboPricingInput>(
  rawItems: T[]
): ComboPricingSummary<T> {
  if (rawItems.length === 0) {
    return {
      subtotal: 0,
      comboDiscount: 0,
      estimatedTotal: 0,
      items: [],
    };
  }

  const sorted = [...rawItems].sort((a, b) => {
    if (b.basePrice !== a.basePrice) return b.basePrice - a.basePrice;
    return a.slug.localeCompare(b.slug);
  });

  let subtotal = 0;
  let comboDiscount = 0;

  const items: ComboPricingResultItem<T>[] = sorted.map((item, index) => {
    subtotal += item.basePrice;

    if (index === 0) {
      return {
        item,
        originalPrice: item.basePrice,
        discountedPrice: item.basePrice,
        discountAmount: 0,
        discountPercent: 0,
        tier: "primary",
        isSecondary: false,
        isDiscounted: false,
      };
    }

    const rule = getSecondaryComboRule(item.slug, item.name, item.basePrice);
    const discountAmount = Math.min(
      item.basePrice,
      roundDiscountToNearest10(item.basePrice, rule.percent)
    );
    const discountedPrice = Math.max(0, item.basePrice - discountAmount);
    comboDiscount += discountAmount;

    return {
      item,
      originalPrice: item.basePrice,
      discountedPrice,
      discountAmount,
      discountPercent: discountAmount > 0 ? rule.percent : 0,
      tier: rule.tier,
      isSecondary: true,
      isDiscounted: discountAmount > 0,
    };
  });

  // Ensure a 2+ major OEM combo still receives a small bundle credit when no add-on qualified
  if (items.length >= 2 && comboDiscount === 0 && items[1].originalPrice > 0) {
    const second = items[1];
    const credit = Math.min(
      250,
      second.originalPrice,
      roundDiscountToNearest10(second.originalPrice, 5)
    );
    if (credit > 0) {
      const effectivePercent = Math.round((credit / second.originalPrice) * 100);
      items[1] = {
        ...second,
        discountedPrice: Math.max(0, second.originalPrice - credit),
        discountAmount: credit,
        discountPercent: effectivePercent,
        tier: "oem_bundle_credit",
        isDiscounted: true,
      };
      comboDiscount = credit;
    }
  }

  const estimatedTotal = Math.max(0, subtotal - comboDiscount);

  return {
    subtotal,
    comboDiscount,
    estimatedTotal,
    items,
  };
}

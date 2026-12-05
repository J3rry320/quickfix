import { cacheLife, cacheTag } from "next/cache";
import { Types } from "mongoose";
import { connectDb } from "@/lib/mongodb";
import { Brand } from "@/models/Brand";
import { RepairService } from "@/models/RepairService";
import { DeviceModel } from "@/models/DeviceModel";
import localitiesData from "@/config/localities.json";

export interface DbBrandItem {
  _id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  isPopular: boolean;
  displayOrder: number;
}

export interface DbServiceItem {
  _id: string;
  name: string;
  slug: string;
  description: string;
  estimatedTimeMinutes: number;
  startingPrice: number;
  warrantyDays: number;
  isPopular: boolean;
  commonIssues: string[];
  icon?: string;
  image?: string;
}

export interface DbPopulatedModelServicePrice {
  service: DbServiceItem;
  price: number;
  estimatedTimeMinutes: number;
}

export interface DbDeviceModelItem {
  _id: string;
  name: string;
  slug: string;
  brand: string | DbBrandItem;
  releaseYear?: number;
  imageUrl?: string;
  isPopular: boolean;
  servicePricing: DbPopulatedModelServicePrice[];
}

export interface LocalityItem {
  slug: string;
  name: string;
  zone: string;
  dispatchTime: string;
  pincode: string;
  landmark: string;
  popularNeighborhoods: string[];
  isFreePickupZone?: boolean;
}

export const LOCALITIES_CATALOG: LocalityItem[] = localitiesData as LocalityItem[];

/**
 * Fetch all active brands from MongoDB ordered by displayOrder and name
 */
export async function getDbBrands(): Promise<DbBrandItem[]> {
  "use cache";
  cacheLife("days");
  cacheTag("brands");

  try {
    await connectDb();
    const brands = await Brand.find({ isActive: true })
      .sort({ displayOrder: 1, name: 1 })
      .lean();
    return JSON.parse(JSON.stringify(brands));
  } catch (err) {
    console.error("Error fetching brands from db:", err);
    return [];
  }
}

/**
 * Fetch single brand by slug from MongoDB
 */
export async function getDbBrandBySlug(slug: string): Promise<DbBrandItem | null> {
  "use cache";
  cacheLife("days");
  cacheTag("brands", `brand-${slug}`);

  try {
    await connectDb();
    const brand = await Brand.findOne({ slug: slug.toLowerCase(), isActive: true }).lean();
    if (!brand) return null;
    return JSON.parse(JSON.stringify(brand));
  } catch (err) {
    console.error("Error fetching brand by slug from db:", err);
    return null;
  }
}

/**
 * Fetch all active services from MongoDB ordered by isPopular and name
 */
export async function getDbServices(): Promise<DbServiceItem[]> {
  "use cache";
  cacheLife("days");
  cacheTag("services");

  try {
    await connectDb();
    const services = await RepairService.find({ isActive: true })
      .sort({ isPopular: -1, name: 1 })
      .lean();
    return JSON.parse(JSON.stringify(services));
  } catch (err) {
    console.error("Error fetching services from db:", err);
    return [];
  }
}

const SERVICE_SLUG_ALIASES: Record<string, string[]> = {
  "screen-replacement": ["screen-replacement", "display-replacement", "screen-repair"],
  "battery-replacement": ["battery-replacement", "battery-repair"],
  "charging-port": ["charging-port", "charging-port-repair", "charging-jack-repair"],
  "charging-port-repair": ["charging-port-repair", "charging-port", "charging-jack-repair"],
  "front-rear-camera": ["front-rear-camera", "camera-lens-repair", "camera-lens", "camera-repair"],
  "camera-lens-repair": ["camera-lens-repair", "front-rear-camera", "camera-lens", "camera-repair"],
  "camera-lens": ["camera-lens", "front-rear-camera", "camera-lens-repair", "camera-repair"],
  "motherboard-chip-level": ["motherboard-chip-level", "motherboard-repair", "chip-level-repair"],
  "motherboard-repair": ["motherboard-repair", "motherboard-chip-level", "chip-level-repair"],
  "water-damage-rescue": ["water-damage-rescue", "water-damage-repair", "liquid-damage-repair"],
  "back-glass-repair": ["back-glass-repair", "back-panel-replacement", "back-glass"],
};

const FALLBACK_SERVICES_BY_SLUG: Record<string, DbServiceItem> = {
  "screen-replacement": {
    _id: "fallback-screen-replacement",
    name: "Screen & Display Replacement",
    slug: "screen-replacement",
    description:
      "OEM-grade OLED/LCD display and touchscreen digitizer replacement with vivid color calibration and zero data loss.",
    estimatedTimeMinutes: 30,
    startingPrice: 899,
    warrantyDays: 90,
    isPopular: true,
    commonIssues: [
      "Cracked or shattered front glass",
      "Green, pink, or white vertical lines on OLED screen",
      "Black ink spots, dead pixels, or bleeding display",
      "Unresponsive touch or ghost touch inputs",
      "Blank screen while phone still vibrates or rings",
    ],
  },
  "battery-replacement": {
    _id: "fallback-battery-replacement",
    name: "OEM Battery Replacement",
    slug: "battery-replacement",
    description:
      "Certified high-capacity OEM battery replacement with thermal protection, IC calibration, and 100% battery health recognition.",
    estimatedTimeMinutes: 25,
    startingPrice: 699,
    warrantyDays: 90,
    isPopular: true,
    commonIssues: [
      "Battery draining rapidly within a few hours",
      "Unexpected shutdown at 15%–30% charge",
      "Swollen battery pushing out the screen or back panel",
      "Phone overheating during normal use or charging",
      "Battery health degraded below 80%",
    ],
  },
  "charging-port": {
    _id: "fallback-charging-port",
    name: "Charging Port & Dock Repair",
    slug: "charging-port",
    description:
      "Precision microsoldering and OEM Type-C or Lightning charging flex replacement for loose cables, slow charging, or dead ports.",
    estimatedTimeMinutes: 30,
    startingPrice: 499,
    warrantyDays: 90,
    isPopular: true,
    commonIssues: [
      "Charging cable feels loose or falls out easily",
      "Phone only charges when cable is held at an angle",
      "Fast charging (Warp/SuperVOOC/PD) stopped working",
      "Moisture or debris detected in USB port alert",
      "Primary microphone or bottom speaker not working on flex",
    ],
  },
  "front-rear-camera": {
    _id: "fallback-front-rear-camera",
    name: "Front & Rear Camera Repair",
    slug: "front-rear-camera",
    description:
      "Original camera sensor module replacement, optical image stabilization (OIS) fix, and sapphire camera lens glass restoration.",
    estimatedTimeMinutes: 35,
    startingPrice: 599,
    warrantyDays: 90,
    isPopular: false,
    commonIssues: [
      "Blurry photos or inability to autofocus",
      "Camera shaking, buzzing, or vibrating (OIS failure)",
      "Black screen when opening the camera app",
      "Cracked or scratched rear camera lens glass",
      "Dust spots or fog inside the camera module",
    ],
  },
  "motherboard-chip-level": {
    _id: "fallback-motherboard-chip-level",
    name: "Motherboard & Chip-Level Repair",
    slug: "motherboard-chip-level",
    description:
      "Master-level BGA IC reballing, power management IC replacement, short-circuit isolation, and dead-phone revival in our ESD-safe Pune lab.",
    estimatedTimeMinutes: 60,
    startingPrice: 999,
    warrantyDays: 90,
    isPopular: true,
    commonIssues: [
      "Phone completely dead and not turning on",
      "Stuck on Apple/Android boot logo (boot loop)",
      "No network signal, Wi-Fi greyed out, or baseband issue",
      "Audio IC failure (no sound during calls)",
      "Severe motherboard overheating and short-circuit drain",
    ],
  },
  "water-damage-rescue": {
    _id: "fallback-water-damage-rescue",
    name: "Water & Liquid Damage Rescue",
    slug: "water-damage-rescue",
    description:
      "Emergency ultrasonic PCB chemical cleaning, corrosion removal, connector restoration, and short-circuit recovery for water-damaged phones.",
    estimatedTimeMinutes: 60,
    startingPrice: 799,
    warrantyDays: 90,
    isPopular: false,
    commonIssues: [
      "Phone dropped in water or exposed to heavy Pune monsoon rain",
      "Display flickering or green tint after moisture exposure",
      "Touchscreen or Face ID/fingerprint sensor stopped working after spill",
      "Corrosion on battery and display flex connectors",
      "Phone won't boot after liquid contact",
    ],
  },
  "back-glass-repair": {
    _id: "fallback-back-glass-repair",
    name: "Back Glass & Housing Replacement",
    slug: "back-glass-repair",
    description:
      "Laser-assisted rear glass removal and OEM factory-finish back panel replacement with waterproof adhesive seal.",
    estimatedTimeMinutes: 45,
    startingPrice: 799,
    warrantyDays: 90,
    isPopular: false,
    commonIssues: [
      "Shattered or spiderweb-cracked rear glass panel",
      "Bent or dented aluminum/titanium middle frame",
      "Peeling or loose back cover exposing wireless charging coil",
      "Sharp glass splinters around the camera island",
    ],
  },
};

/**
 * Fetch single service by slug from MongoDB (with alias resolution and fallback)
 */
export async function getDbServiceBySlug(slug: string): Promise<DbServiceItem | null> {
  "use cache";
  cacheLife("days");
  cacheTag("services", `service-${slug}`);

  const cleanSlug = slug.toLowerCase().trim();
  const candidateSlugs = SERVICE_SLUG_ALIASES[cleanSlug] || [cleanSlug];

  try {
    await connectDb();
    let service = await RepairService.findOne({
      slug: { $in: candidateSlugs },
      isActive: true,
    }).lean();

    if (!service) {
      // Fallback keyword match on slug if DB uses slightly different naming
      const keyword = cleanSlug.split("-")[0];
      if (keyword && keyword.length >= 4) {
        service = await RepairService.findOne({
          slug: { $regex: keyword, $options: "i" },
          isActive: true,
        }).lean();
      }
    }

    if (service) {
      return JSON.parse(JSON.stringify(service));
    }
  } catch (err) {
    console.error("Error fetching service by slug from db:", err);
  }

  // Check static fallback catalog for known canonical or alias slugs
  for (const cand of candidateSlugs) {
    if (FALLBACK_SERVICES_BY_SLUG[cand]) {
      return { ...FALLBACK_SERVICES_BY_SLUG[cand], slug: cleanSlug };
    }
  }

  return null;
}

/**
 * Fetch all models for a specific brand slug from MongoDB with brand and service pricing populated
 */
export async function getDbModelsForBrand(
  brandSlug: string
): Promise<Array<DbDeviceModelItem & { brand: DbBrandItem }>> {
  "use cache";
  cacheLife("days");
  cacheTag("models", `models-${brandSlug}`);

  try {
    await connectDb();
    const brand = await Brand.findOne({ slug: brandSlug.toLowerCase(), isActive: true }).lean();
    if (!brand) return [];

    const models = await DeviceModel.find({ brand: brand._id, isActive: true })
      .populate("brand", "name slug logoUrl")
      .populate("servicePricing.service", "name slug startingPrice warrantyDays")
      .sort({ isPopular: -1, releaseYear: -1, name: 1 })
      .lean();
    return JSON.parse(JSON.stringify(models));
  } catch (err) {
    console.error("Error fetching models for brand from db:", err);
    return [];
  }
}

/**
 * Fetch popular smartphone models across brands with brand and service pricing populated
 */
export async function getPopularDbModels(
  limit: number = 24
): Promise<Array<DbDeviceModelItem & { brand: DbBrandItem }>> {
  "use cache";
  cacheLife("days");
  cacheTag("models", "popular-models");

  try {
    await connectDb();
    let models = await DeviceModel.find({ isActive: true, isPopular: true })
      .populate("brand", "name slug logoUrl")
      .populate("servicePricing.service", "name slug startingPrice warrantyDays")
      .sort({ releaseYear: -1, name: 1 })
      .limit(limit)
      .lean();

    // If fewer than 10 models are flagged popular, backfill with active models
    if (models.length < 10) {
      const remainingLimit = limit - models.length;
      const existingIds = models.map((m: { _id: unknown }) => m._id as Types.ObjectId);
      const backfill = await DeviceModel.find({
        isActive: true,
        _id: { $nin: existingIds },
      })
        .populate("brand", "name slug logoUrl")
        .populate("servicePricing.service", "name slug startingPrice warrantyDays")
        .sort({ releaseYear: -1, name: 1 })
        .limit(remainingLimit)
        .lean();
      models = [...models, ...backfill];
    }

    return JSON.parse(JSON.stringify(models));
  } catch (err) {
    console.error("Error fetching popular db models:", err);
    return [];
  }
}

/**
 * Fetch a specific device model by brand slug and model slug with populated service pricing
 */
export async function getDbModelBySlug(
  brandSlug: string,
  modelSlug: string
): Promise<{ brand: DbBrandItem; model: DbDeviceModelItem } | null> {
  "use cache";
  cacheLife("days");
  cacheTag("models", `model-${modelSlug}`);

  try {
    await connectDb();
    const brand = await Brand.findOne({ slug: brandSlug.toLowerCase(), isActive: true }).lean();
    if (!brand) return null;

    const model = await DeviceModel.findOne({
      brand: brand._id,
      slug: modelSlug.toLowerCase(),
      isActive: true,
    })
      .populate("servicePricing.service")
      .lean();

    if (!model) return null;

    return JSON.parse(
      JSON.stringify({
        brand,
        model,
      })
    );
  } catch (err) {
    console.error("Error fetching model by slug from db:", err);
    return null;
  }
}

/**
 * Fetch all active models with brand populated
 */
export async function getAllDbModels(): Promise<Array<DbDeviceModelItem & { brand: DbBrandItem }>> {
  "use cache";
  cacheLife("days");
  cacheTag("models");

  try {
    await connectDb();
    const models = await DeviceModel.find({ isActive: true })
      .populate("brand", "name slug logoUrl")
      .sort({ isPopular: -1, name: 1 })
      .lean();
    return JSON.parse(JSON.stringify(models));
  } catch (err) {
    console.error("Error fetching all db models:", err);
    return [];
  }
}

/**
 * Fetch brands that have models supporting a specific service
 */
export async function getBrandsForService(serviceSlug: string): Promise<DbBrandItem[]> {
  "use cache";
  cacheLife("days");
  cacheTag("brands", "services");

  try {
    await connectDb();
    const service = await RepairService.findOne({ slug: serviceSlug.toLowerCase(), isActive: true }).lean();
    if (!service) return getDbBrands();

    const brandIds = await DeviceModel.find({
      isActive: true,
      "servicePricing.service": service._id,
    }).distinct("brand");

    if (!brandIds || brandIds.length === 0) {
      return getDbBrands();
    }

    const brands = await Brand.find({ _id: { $in: brandIds }, isActive: true })
      .sort({ displayOrder: 1, name: 1 })
      .lean();

    return JSON.parse(JSON.stringify(brands));
  } catch (err) {
    console.error("Error fetching brands for service:", err);
    return [];
  }
}

/**
 * Static Params Helpers for dynamic routes
 */
export async function getStaticBrandSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("days");
  cacheTag("brands");

  try {
    await connectDb();
    const brands = await Brand.find({ isActive: true }).select("slug").lean();
    if (brands.length > 0) return brands.map((b) => b.slug);
    return ["apple", "samsung", "oneplus", "xiaomi", "google-pixel"];
  } catch (err) {
    console.warn("Unable to fetch static brand slugs at build time, using fallback:", err);
    return ["apple", "samsung", "oneplus", "xiaomi", "google-pixel"];
  }
}

export async function getStaticServiceSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("days");
  cacheTag("services");

  const defaultSlugs = [
    "screen-replacement",
    "battery-replacement",
    "charging-port",
    "front-rear-camera",
    "motherboard-chip-level",
    "water-damage-rescue",
    "back-glass-repair",
  ];

  try {
    await connectDb();
    const services = await RepairService.find({ isActive: true }).select("slug").lean();
    if (services.length > 0) {
      const merged = new Set([...services.map((s) => s.slug), ...defaultSlugs]);
      return Array.from(merged);
    }
    return defaultSlugs;
  } catch (err) {
    console.warn("Unable to fetch static service slugs at build time, using fallback:", err);
    return defaultSlugs;
  }
}

export async function getStaticModelParams(): Promise<Array<{ slug: string; modelSlug: string }>> {
  "use cache";
  cacheLife("days");
  cacheTag("models");

  try {
    await connectDb();
    const models = await DeviceModel.find({ isActive: true })
      .populate("brand", "slug")
      .select("slug brand")
      .lean();

    const mapped = models
      .filter((m) => m.brand && typeof (m.brand as unknown as { slug?: string }).slug === "string")
      .map((m) => ({
        slug: (m.brand as unknown as { slug: string }).slug,
        modelSlug: m.slug,
      }));

    if (mapped.length > 0) return mapped;
    return [{ slug: "apple", modelSlug: "iphone-14" }];
  } catch (err) {
    console.warn("Unable to fetch static model params at build time, using fallback:", err);
    return [{ slug: "apple", modelSlug: "iphone-14" }];
  }
}

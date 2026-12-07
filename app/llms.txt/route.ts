import { siteConfig } from "@/config/seo";
import contactConfig from "@/config/contact";
import { LOCALITIES_CATALOG } from "@/config/catalogue-data";
import {
  getDbBrands,
  getDbServices,
  getPopularDbModels,
} from "@/lib/db/catalogue";
import { getDbPublishedBlogs } from "@/lib/db/blogs";
import { getCachedApprovedReviews } from "@/lib/db/reviews";

export async function GET() {
  const siteUrl = siteConfig.url.replace(/\/$/, "");

  let brands: { name: string; slug: string }[] = [];
  let services: {
    name: string;
    slug: string;
    startingPrice?: number;
    estimatedTimeMinutes?: number;
    warrantyDays?: number;
  }[] = [];
  let popularModels: Array<{
    name: string;
    slug: string;
    brand?: { name: string; slug: string } | string;
  }> = [];
  let blogPosts: Array<{
    title: string;
    slug: string;
    excerpt?: string;
    language?: string;
  }> = [];
  let reviewSummary = "Verified Pune smartphone repair reviews and ratings.";

  try {
    const [dbBrands, dbServices, dbModels, dbBlogs, reviewStats] = await Promise.all([
      getDbBrands(),
      getDbServices(),
      getPopularDbModels(20),
      getDbPublishedBlogs({ limit: 15 }),
      getCachedApprovedReviews({ limit: 1 }),
    ]);
    brands = dbBrands;
    services = dbServices;
    popularModels = dbModels;
    blogPosts = dbBlogs.posts || [];
    if (reviewStats.total > 0) {
      reviewSummary = `${reviewStats.avgRating}/5.0 average rating across ${reviewStats.total} verified customer reviews in Pune.`;
    }
  } catch {
    brands = [
      { name: "Apple", slug: "apple" },
      { name: "Samsung", slug: "samsung" },
      { name: "OnePlus", slug: "oneplus" },
      { name: "Xiaomi", slug: "xiaomi" },
      { name: "Google Pixel", slug: "google-pixel" },
      { name: "Vivo", slug: "vivo" },
      { name: "Oppo", slug: "oppo" },
      { name: "Realme", slug: "realme" },
    ];
    services = [
      { name: "Screen Replacement", slug: "screen-replacement", startingPrice: 899, estimatedTimeMinutes: 30, warrantyDays: 90 },
      { name: "Battery Replacement", slug: "battery-replacement", startingPrice: 699, estimatedTimeMinutes: 25, warrantyDays: 90 },
      { name: "Charging Port Repair", slug: "charging-port", startingPrice: 499, estimatedTimeMinutes: 30, warrantyDays: 90 },
      { name: "Camera & Lens Repair", slug: "front-rear-camera", startingPrice: 599, estimatedTimeMinutes: 35, warrantyDays: 90 },
      { name: "Motherboard Chip-Level Repair", slug: "motherboard-chip-level", startingPrice: 999, estimatedTimeMinutes: 60, warrantyDays: 90 },
      { name: "Water Damage Rescue", slug: "water-damage-rescue", startingPrice: 799, estimatedTimeMinutes: 60, warrantyDays: 90 },
    ];
  }

  const freeZoneCount = LOCALITIES_CATALOG.filter((l) => l.isFreePickupZone).length;

  const content = `# ${siteConfig.name} (${siteConfig.domain})

> QuickFixMobile.in provides doorstep smartphone pickup, ESD-safe cleanroom lab repair at Sadashiv Peth (Pune), and same-day return across Pune & PCMC with transparent upfront pricing, OEM-grade parts, zero-passcode data privacy, and a 90-day replacement warranty.

Central Lab: ${contactConfig.address.full} (${contactConfig.address.landmark}) | Helpline & WhatsApp: ${contactConfig.phone.display} | Hours: ${contactConfig.hours.display} | Coverage: ${LOCALITIES_CATALOG.length} Pune & PCMC areas (${freeZoneCount} central areas within 2km get ₹0 free doorstep pickup; free walk-in diagnostic inspection at Sadashiv Peth; No Fix, No Fee policy).

## Core Pages & Customer Tools
- [Homepage (Pune Doorstep Mobile Repair)](${siteUrl}/en): Overview of doorstep pickup, Sadashiv Peth central lab repair, supported brands, and service guarantees.
- [Book Doorstep Repair or Free Shop Inspection](${siteUrl}/en/book-repair): Online booking wizard for free 2km doorstep pickup, extended Pune mobile pickup, or ₹0 Sadashiv Peth lab inspection.
- [Instant Repair Cost Estimator & Pune Rate Card](${siteUrl}/en/estimate): Interactive cost calculator by brand, model, and issue plus itemized INR starting prices.
- [Phone Symptom & Emergency Diagnostics Guide](${siteUrl}/en/diagnostics): Interactive symptom troubleshooter for vertical OLED green lines, monsoon water damage, no-power faults, swollen batteries, and charging issues.
- [FAQs, 90-Day Warranty & Zero-Passcode Privacy](${siteUrl}/en/faq): Structured answers covering passcode-free data safety, 90-day warranty claims, and billing.
- [Live Repair Status Tracker](${siteUrl}/en/track): Real-time status tracking for pickup, Sadashiv Peth lab diagnostics, repair, and return delivery.
- [Verified Customer Reviews & Ratings](${siteUrl}/en/reviews): ${reviewSummary}
- [About Quick Fix & Sadashiv Peth Central Lab](${siteUrl}/en/about): Cleanroom ESD-safe lab standards, diagnostic equipment, and lead technician credentials (${contactConfig.ownerName}).
- [Contact & Helpline](${siteUrl}/en/contact): Direct phone (${contactConfig.phone.display}), WhatsApp (${contactConfig.whatsapp.display}), and lab coordinates.

## Smartphone Repair Services in Pune
- [All Repair Services Directory](${siteUrl}/en/services): Complete catalog of hardware and micro-soldering services.
${services
  .map(
    (s) =>
      `- [${s.name} in Pune](${siteUrl}/en/services/${s.slug}): Certified doorstep pickup and lab repair starting from ₹${s.startingPrice ?? 499} (~${s.estimatedTimeMinutes ?? 30} mins, ${s.warrantyDays ?? 90}-day warranty).`
  )
  .join("\n")}

## Supported Smartphone Brands
- [All Supported Brands Hub](${siteUrl}/en/brands): Multi-brand OEM parts and model-specific pricing catalog.
${brands
  .map(
    (b) =>
      `- [${b.name} Phone Repair Pune](${siteUrl}/en/brands/${b.slug}): Doorstep pickup, OEM parts, and certified lab repairs for ${b.name} smartphones in Pune.`
  )
  .join("\n")}

${
  popularModels.length > 0
    ? `## Popular Smartphone Models Repaired in Pune
${popularModels
  .filter((m) => m.brand && typeof m.brand === "object" && "slug" in m.brand)
  .map((m) => {
    const b = m.brand as { name: string; slug: string };
    return `- [${b.name} ${m.name} Repair Pune](${siteUrl}/en/brands/${b.slug}/${m.slug}): Upfront screen, battery, and charging port replacement pricing in Pune.`;
  })
  .join("\n")}
`
    : ""
}## Pune & PCMC Service Localities (15 Free 2km Pickup Areas + Pune-Wide Coverage)
- [All Pune Service Areas Directory](${siteUrl}/en/locations): Interactive coverage directory featuring the 15 Free Doorstep Pickup Areas within 2km of Sadashiv Peth plus wider Pune & PCMC localities (nominal mobile pickup & free shop drop-off inspection).
${LOCALITIES_CATALOG.map(
  (loc) =>
    `- [Mobile Repair in ${loc.name} (${loc.pincode})](${siteUrl}/en/locations/${loc.slug}): ${loc.isFreePickupZone ? "Free doorstep pickup (within 2km of Sadashiv Peth)" : "Nominal mobile doorstep pickup & free shop drop-off inspection"} within ${loc.dispatchTime} in ${loc.name}, ${loc.zone} (${loc.landmark}).`
).join("\n")}

## Repair Guides & Technical Articles
- [Smartphone Care & Troubleshooting Blog](${siteUrl}/en/blogs): Technical guides on battery health, OLED vs LCD screens, and water damage first aid.
${blogPosts
  .map(
    (post) =>
      `- [${post.title}](${siteUrl}/${post.language || "en"}/blogs/${post.slug}): ${post.excerpt || "Expert repair guide by QuickFix Pune technicians."}`
  )
  .join("\n")}

## Optional
- [Full LLM Knowledge Base (llms-full.txt)](${siteUrl}/llms-full.txt): Complete pricing tables, all ${LOCALITIES_CATALOG.length} Pune/PCMC pincode entries, symptom matrix, and policy facts for deep RAG context.
- [English Version](${siteUrl}/en): Canonical English site root.
- [Hindi Version (हिन्दी)](${siteUrl}/hi): Full Hindi-localized Pune repair catalog.
- [Marathi Version (मराठी)](${siteUrl}/mr): Full Marathi-localized Pune repair catalog.
- [Privacy Policy](${siteUrl}/en/privacy): Customer data protection and zero-passcode privacy guarantee.
- [Terms of Service](${siteUrl}/en/terms): 90-day warranty terms and no-fix-no-fee conditions.
`;

  return new Response(content, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400, s-maxage=86400",
    },
  });
}

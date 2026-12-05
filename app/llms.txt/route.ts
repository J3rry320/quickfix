import { siteConfig } from "@/config/seo";
import contactConfig from "@/config/contact";
import { LOCALITIES_CATALOG } from "@/config/catalogue-data";
import {
  getDbBrands,
  getDbServices,
  getPopularDbModels,
} from "@/lib/db/catalogue";
import { getDbPublishedBlogs } from "@/lib/db/blogs";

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
  let blogPosts: Array<{ title: string; slug: string; excerpt?: string }> = [];

  try {
    const [dbBrands, dbServices, dbModels, dbBlogs] = await Promise.all([
      getDbBrands(),
      getDbServices(),
      getPopularDbModels(20),
      getDbPublishedBlogs({ limit: 15 }),
    ]);
    brands = dbBrands;
    services = dbServices;
    popularModels = dbModels;
    blogPosts = dbBlogs.posts || [];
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

  const content = `# ${siteConfig.name} (${siteConfig.domain})

> Pune's premier certified doorstep smartphone pickup, ESD-safe central lab repair, and same-day return service. 90-day replacement warranty, genuine OEM-grade parts, transparent upfront pricing, zero passcode/data access policy, free doorstep pickup within 2km of Sadashiv Peth (15 areas), nominal mobile pickup across Pune, and free device drop-off inspection at our Sadashiv Peth center. Central lab located at ${contactConfig.address.full} (Helpline & WhatsApp: ${contactConfig.phone.display}).

## Core Pages & Customer Tools
- [Homepage (Pune Doorstep Mobile Repair)](${siteUrl}/en): Overview of doorstep pickup, certified lab repair in Sadashiv Peth, supported brands, and Pune coverage.
- [Book Doorstep Repair or Free Shop Inspection Online](${siteUrl}/en/book-repair): 60-second online booking wizard for free doorstep pickup within 2km of Sadashiv Peth, nominal mobile pickup across Pune, or free shop drop-off inspection.
- [Instant Repair Cost Estimator & Pune Rate Card](${siteUrl}/en/estimate): Interactive price calculator by brand, model, and issue plus Pune smartphone repair rate card matrix.
- [Phone Symptom & Emergency Diagnostics Guide](${siteUrl}/en/diagnostics): Interactive symptom troubleshooter for green line displays, monsoon water damage, dead phones, swollen batteries, and charging issues.
- [FAQs, 90-Day Warranty & Zero-Passcode Privacy Hub](${siteUrl}/en/faq): Complete answers on doorstep pickup safety, warranty claims, no-fix-no-fee policy, and data security.
- [Live Repair Status Tracker](${siteUrl}/en/track): Real-time tracking of device pickup, Sadashiv Peth lab diagnosis, repair progress, and doorstep delivery.
- [Verified Customer Reviews & Ratings](${siteUrl}/en/reviews): 4.9/5 average rating across 1,450+ verified Pune smartphone repairs.
- [About Quick Fix & Sadashiv Peth Central Lab](${siteUrl}/en/about): Founded by ${contactConfig.ownerName}; cleanroom ESD-safe lab standards and technician credentials.
- [Contact & Emergency Helpline](${siteUrl}/en/contact): Direct phone (${contactConfig.phone.display}), WhatsApp (${contactConfig.whatsapp.display}), and Sadashiv Peth hub directions.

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
      `- [${post.title}](${siteUrl}/en/blogs/${post.slug}): ${post.excerpt || "Expert repair guide by QuickFix Pune technicians."}`
  )
  .join("\n")}

## Multilingual Availability
- [English Version](${siteUrl}/en)
- [Hindi Version (हिन्दी)](${siteUrl}/hi)
- [Marathi Version (मराठी)](${siteUrl}/mr)

## Full Context Document for RAG & AI Agents
- [Full LLM Knowledge Base (llms-full.txt)](${siteUrl}/llms-full.txt): Detailed pricing matrices, pincode coverage tables, symptom diagnosis guide, and policies.

## Legal & Policies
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

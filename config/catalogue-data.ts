/**
 * Centralized SEO & Catalogue Data for QuickFixMobile.in (Pune)
 *
 * NOTE: Services, Brands, and Models are dynamically loaded from MongoDB.
 * Only Localities are loaded from config (config/localities.json).
 */

import localitiesData from "./localities.json";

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

export const LOCALITIES_CATALOG: LocalityItem[] =
  localitiesData as LocalityItem[];

export const FREE_PICKUP_LOCALITIES: LocalityItem[] =
  LOCALITIES_CATALOG.filter((loc) => Boolean(loc.isFreePickupZone));

// Note: Database queries and models are strictly in @/lib/db/catalogue (server-only).
// This config file contains only client-safe static metadata and process definitions.

/** Standard 4-step doorstep pickup / shop drop-off and lab repair process across Pune */
export const STANDARD_REPAIR_PROCESS = [
  {
    step: "01",
    title: "Schedule Pickup or Shop Drop-Off",
    desc: "Book free doorstep pickup within 2km of Sadashiv Peth, nominal-fee mobile pickup across Pune, or walk into our Sadashiv Peth lab for a free inspection.",
  },
  {
    step: "02",
    title: "Free Inspection & Handover",
    desc: "Our technician inspects your device condition, discusses the required repairs transparently, and issues an official handover receipt.",
  },
  {
    step: "03",
    title: "Certified Lab Repair",
    desc: "Your phone is serviced in our central Sadashiv Peth ESD-safe lab with genuine OEM parts and zero passcode access.",
  },
  {
    step: "04",
    title: "Same-Day Return & Pay",
    desc: "Test touch, display, and features personally upon return or pickup before paying, backed by a 90-day warranty.",
  },
];

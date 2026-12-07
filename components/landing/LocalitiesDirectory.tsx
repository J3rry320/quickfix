import { useTranslations } from "next-intl";
import {
  MapPin,
  Navigation,
  Zap,
  ShieldCheck,
  ArrowRight,
  Store,
  CheckCircle2,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { SectionHeader } from "@/components/ui";
import contactConfig from "@/config/contact";
import {
  LOCALITIES_CATALOG,
  FREE_PICKUP_LOCALITIES,
  LocalityItem,
} from "@/config/catalogue-data";

export default function LocalitiesDirectory() {
  const t = useTranslations("Localities");

  // Other Pune zones outside the 2km free pickup radius
  const zonesList = [
    { id: "central-pune", title: t("centralPune"), name: "Central Pune", defaultSla: "20-25 Mins" },
    { id: "west-pune", title: t("westPune"), name: "West Pune", defaultSla: "25-35 Mins" },
    { id: "east-pune", title: t("eastPune"), name: "East Pune", defaultSla: "30-40 Mins" },
    { id: "south-pune", title: t("southPune"), name: "South Pune", defaultSla: "25-35 Mins" },
    { id: "pcmc-north", title: t("pcmcNorth"), name: "PCMC / North", defaultSla: "35-40 Mins" },
  ];

  const nonFreeLocalities = LOCALITIES_CATALOG.filter(
    (loc) => !loc.isFreePickupZone
  );

  return (
    <section
      id="pune-locations"
      className="py-10 sm:py-16 lg:py-20 bg-mist-gray/60 border-b border-border-default"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          title={t("title")}
          subtitle={t("subtitle")}
          className="mb-8 sm:mb-10"
        />

        {/* 1. Highlighted 2km Radius Free Doorstep Pickup Card (Sadashiv Peth Hub + 14 Areas) */}
        <div className="mb-8 rounded-2xl sm:rounded-3xl bg-clean-white border-2 border-flash-orange/35 p-5 sm:p-7 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 mb-5 border-b border-border-default/70">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="font-heading text-lg sm:text-xl font-extrabold text-tech-slate">
                  {t("freeZoneTitle")}
                </h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-success-light border border-success-border px-2.5 py-0.5 text-2xs font-bold text-success-text">
                  <CheckCircle2 className="h-3 w-3 text-success" />
                  <span>{t("freeZoneBadge")}</span>
                </span>
              </div>
              <p className="text-xs sm:text-sm text-text-secondary max-w-3xl">
                {t("freeZoneSubtitle")}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href="/book-repair"
                className="inline-flex items-center justify-center rounded-xl bg-flash-orange px-5 py-2.5 text-xs font-bold text-clean-white shadow-xs hover:bg-flash-orange-hover transition-all"
              >
                <span>{t("bookFreePickupBtn")}</span>
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Link>
              <Link
                href="/book-repair?mode=walk_in"
                rel="nofollow"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-mist-gray border border-border-default px-4 py-2.5 text-xs font-bold text-tech-slate hover:border-flash-orange hover:text-flash-orange transition-all"
              >
                <Store className="h-3.5 w-3.5 text-flash-orange" />
                <span>{t("freeDropoffBtn")}</span>
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {FREE_PICKUP_LOCALITIES.map((loc: LocalityItem) => (
              <Link
                key={loc.slug}
                href={`/locations/${loc.slug}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-mist-gray/70 px-3 py-1.5 text-xs font-semibold text-tech-slate border border-border-default hover:border-flash-orange hover:bg-flash-orange/5 hover:text-flash-orange transition-all"
              >
                <MapPin className="h-3.5 w-3.5 text-flash-orange shrink-0" />
                <span>{loc.name}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* 2. Other Pune & PCMC Zones (Nominal Mobile Pickup OR Free Shop Drop-Off Inspection) */}
        <div className="mb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h3 className="font-heading text-base sm:text-lg font-extrabold text-tech-slate">
              {t("otherPuneTitle")}
            </h3>
            <p className="text-xs text-text-secondary">
              {t("otherPuneSubtitle")}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {zonesList.map((zone) => {
            const zoneLocalities = nonFreeLocalities.filter(
              (loc) =>
                loc.zone.toLowerCase().includes(zone.name.toLowerCase()) ||
                loc.zone.toLowerCase().includes(zone.id.replace("-", " "))
            );

            if (zoneLocalities.length === 0) return null;

            return (
              <div
                key={zone.id}
                className="rounded-2xl bg-clean-white border border-border-default p-5 sm:p-6 shadow-xs flex flex-col justify-between hover:border-flash-orange/50 hover:shadow-md transition-all group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3 pb-2.5 border-b border-border-default/60">
                    <div className="flex items-center gap-2">
                      <Navigation className="h-4 w-4 text-flash-orange shrink-0" />
                      <h4 className="font-heading text-sm sm:text-base font-bold text-tech-slate">
                        {zone.title || zone.name}
                      </h4>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-mist-gray px-2.5 py-0.5 text-2xs font-bold text-text-secondary border border-border-default shrink-0">
                      <Zap className="h-3 w-3 text-flash-orange" />
                      {zone.defaultSla}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {zoneLocalities.map((loc: LocalityItem) => (
                      <Link
                        key={loc.slug}
                        href={`/locations/${loc.slug}`}
                        className="inline-block rounded-md bg-mist-gray px-2 py-0.5 text-2xs sm:text-xs font-medium text-tech-slate border border-border-default hover:border-flash-orange/50 hover:text-flash-orange transition-colors"
                      >
                        {loc.name}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-border-default/60 flex items-center justify-between text-2xs sm:text-xs">
                  <span className="font-semibold text-text-muted flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-flash-orange" />
                    {t("otherZoneOptionBadge")}
                  </span>
                  <Link
                    href="/book-repair"
                    className="font-bold text-flash-orange group-hover:underline inline-flex items-center gap-0.5"
                  >
                    {t("bookHere")}
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Hub and Free Shop Drop-Off Inspection Banner */}
        <div className="mt-8 rounded-2xl bg-clean-white border border-border-default p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-flash-orange/10 text-flash-orange shrink-0">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-tech-slate">
                {t("hubLabel")}: {contactConfig.address.full}
              </p>
              <p className="text-2xs sm:text-xs text-text-muted">
                {t("hubDropoffNote")}
              </p>
            </div>
          </div>
          <Link
            href="/book-repair"
            className="inline-flex items-center justify-center rounded-xl bg-flash-orange px-5 py-2.5 text-xs font-bold text-clean-white shadow-xs hover:bg-flash-orange-hover active:scale-95 transition-all shrink-0"
          >
            <span>{t("checkAvailability")}</span>
            <ArrowRight className="ml-1.5 h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

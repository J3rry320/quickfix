import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { cacheLife, cacheTag } from "next/cache";
import {
  Navigation,
  Zap,
} from "lucide-react";
import { routing } from "@/i18n/routing";
import { getLocationsHubSeoMetadata, siteConfig } from "@/config/seo";
import { getBreadcrumbSchema, getItemListSchema } from "@/config/jsonld";
import { LOCALITIES_CATALOG } from "@/config/catalogue-data";
import contactConfig from "@/config/contact";
import { getDbServices, getDbBrands } from "@/lib/db/catalogue";
import JsonLd from "@/components/seo/JsonLd";
import {
  Container,
  Section,
  CTABlock,
  PageHero,
  CoverageMapView,
  HeroActions,
} from "@/components/ui";
import { ServiceCard } from "@/components/services";
import DoorstepPickupAssurance from "@/components/landing/DoorstepPickupAssurance";
import BrandsShowcase from "@/components/landing/BrandsShowcase";
import LocationsDirectoryClient from "@/components/locations/LocationsDirectoryClient";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return getLocationsHubSeoMetadata({ locale });
}

export default async function LocationsHubPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  "use cache";
  cacheLife("days");
  cacheTag("locations");

  const { locale } = await params;

  const [services, brands, t] = await Promise.all([
    getDbServices(),
    getDbBrands(),
    getTranslations({ locale, namespace: "LocationsHub" }),
  ]);

  const siteUrl = siteConfig.url.replace(/\/$/, "");

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: t("breadcrumbs.home"), url: `${siteUrl}/${locale}` },
    { name: t("breadcrumbs.locations"), url: `${siteUrl}/${locale}/locations` },
  ]);

  const locationsCatalogSchema = getItemListSchema({
    name: "Doorstep Mobile Repair & Free Shop Inspection Areas in Pune",
    description:
      "Free doorstep smartphone pickup within 2km of Sadashiv Peth (15 areas), nominal-fee mobile doorstep pickup across Pune, and free walk-in device inspection at our Sadashiv Peth lab with 90-day warranty.",
    url: `${siteUrl}/${locale}/locations`,
    items: LOCALITIES_CATALOG.map((loc) => ({
      name: `Mobile Repair in ${loc.name}, Pune`,
      url: `${siteUrl}/${locale}/locations/${loc.slug}`,
      description: loc.isFreePickupZone
        ? `Free doorstep pickup within ${loc.dispatchTime} in ${loc.name} (within 2km of Sadashiv Peth) or free walk-in inspection at our Sadashiv Peth lab.`
        : `Doorstep mobile pickup (nominal charge) within ${loc.dispatchTime} in ${loc.name}, Pune (${loc.zone}) or free device drop-off inspection at our Sadashiv Peth lab.`,
    })),
  });

  return (
    <div className="flex flex-col w-full bg-clean-white">
      <JsonLd
        schema={[breadcrumbSchema, locationsCatalogSchema]}
        id="locations-hub-structured-data"
      />

      {/* 1. Page Hero with Coverage Map */}
      <PageHero
        breadcrumbs={[
          { label: t("breadcrumbs.home"), href: "/" },
          { label: t("breadcrumbs.locations") },
        ]}
        title={t("hero.title")}
        subtitle={t("hero.subtitle")}
        highlights={[
          {
            icon: Navigation,
            label: t("hero.highlights.zones.label"),
            value: t("hero.highlights.zones.value"),
            color: "text-flash-orange",
          },
          {
            icon: Zap,
            label: t("hero.highlights.dispatch.label"),
            value: t("hero.highlights.dispatch.value"),
            color: "text-electric-amber",
          },
        ]}
        actions={
          <HeroActions
            primaryHref="/book-repair"
            primaryLabel={t("hero.actions.bookRepair")}
            secondaryLabel={t("hero.actions.callHelpline", {
              phone: contactConfig.phone.display,
            })}
          />
        }
        media={
          <CoverageMapView
            localityName="Pune City"
            zoneName="5 Zones"
            dispatchTime="15-40 Mins"
            pincode="411030"
          />
        }
      />

      {/* 2. Interactive Locality Directory with Search and Zone Filter */}
      <Section variant="muted" padding="default">
        <Container>
          <div className="max-w-3xl mb-8">
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-tech-slate tracking-tight">
              {t("directory.title")}
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-text-secondary">
              {t("directory.subtitle")}
            </p>
          </div>

          <LocationsDirectoryClient localities={LOCALITIES_CATALOG} />
        </Container>
      </Section>

      {/* 3. Top Smartphone Repairs Available Across Localities */}
      <Section variant="white" padding="default">
        <Container>
          <div className="max-w-3xl mb-8">
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-tech-slate tracking-tight">
              {t("repairs.title")}
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-text-secondary">
              {t("repairs.subtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {services.slice(0, 6).map((service, idx) => (
              <ServiceCard
                key={service.slug}
                service={service}
                fromPriceLabel={t("repairs.fromPrice", { price: service.startingPrice })}
                actionLabel={t("repairs.viewDetails")}
                priority={idx < 3}
              />
            ))}
          </div>
        </Container>
      </Section>

      {/* 4. Supported Smartphone Brands */}
      <BrandsShowcase
        initialBrands={brands}
        title={t("brands.title")}
        subtitle={t("brands.subtitle")}
        variant="muted"
      />

      {/* 5. Cleanroom Lab & Doorstep Pickup Assurance */}
      <DoorstepPickupAssurance
        variant="section"
        videoSrc="/assets/videos/quickfixabout.mp4"
        posterSrc="/logo.png"
      />

      {/* 6. Reusable Call to Action Block */}
      <Section variant="muted" padding="default">
        <Container>
          <CTABlock
            title={t("cta.title")}
            subtitle={t("cta.subtitle")}
          />
        </Container>
      </Section>
    </div>
  );
}

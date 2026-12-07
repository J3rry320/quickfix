import JsonLd from "@/components/seo/JsonLd";
import {
  Container,
  CoverageMapView,
  CTABlock,
  FaqSection,
  PageHero,
  Section,
} from "@/components/ui";
import { ServiceCard } from "@/components/services";
import { ModelCard } from "@/components/models";
import { LOCALITIES_CATALOG } from "@/config/catalogue-data";
import {
  getBreadcrumbSchema,
  getFaqPageSchema,
  getLocalityServiceSchema,
} from "@/config/jsonld";
import { getLocationSeoMetadata, siteConfig } from "@/config/seo";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import {
  getDbServices,
  getDbBrands,
  getPopularDbModels,
} from "@/lib/db/catalogue";
import BrandsShowcase from "@/components/landing/BrandsShowcase";
import DoorstepPickupAssurance from "@/components/landing/DoorstepPickupAssurance";
import ContextualReviewsStrip from "@/components/reviews/ContextualReviewsStrip";
import { getCachedApprovedReviews } from "@/lib/db/reviews";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  MapPin,
  Navigation,
  ShieldCheck,
  Store,
  Truck,
  Zap,
} from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { cacheLife, cacheTag } from "next/cache";

export function generateStaticParams() {
  const params: { locale: string; locality: string }[] = [];
  for (const locale of routing.locales) {
    for (const loc of LOCALITIES_CATALOG) {
      params.push({ locale, locality: loc.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; locality: string }>;
}): Promise<Metadata> {
  const { locale, locality } = await params;
  const loc = LOCALITIES_CATALOG.find((l) => l.slug === locality);

  if (!loc) {
    return {
      title: "Location Not Found | Quick Fix",
    };
  }

  return getLocationSeoMetadata({
    localityName: loc.name,
    zoneName: loc.zone,
    dispatchTime: loc.dispatchTime,
    locale,
    slug: loc.slug,
    image: `/${locale}/locations/${loc.slug}/opengraph-image`,
  });
}

export default async function LocalityPage({
  params,
}: {
  params: Promise<{ locale: string; locality: string }>;
}) {
  "use cache";
  cacheLife("days");

  const { locale, locality } = await params;
  cacheTag("locations", `location-${locality}`, "brands", "models");

  const loc = LOCALITIES_CATALOG.find((l) => l.slug === locality);
  if (!loc) {
    notFound();
  }

  const [services, brands, popularModels, areaReviews, t] = await Promise.all([
    getDbServices(),
    getDbBrands(),
    getPopularDbModels(8),
    getCachedApprovedReviews({ limit: 3, area: loc.name }),
    getTranslations({ locale, namespace: "LocalityPage" }),
  ]);

  const nearbyLocalities = LOCALITIES_CATALOG.filter(
    (l) => l.zone === loc.zone && l.slug !== loc.slug
  );

  const localityBookHref = `/book-repair?area=${encodeURIComponent(
    loc.name
  )}&pincode=${encodeURIComponent(loc.pincode)}`;
  const localityDropoffHref = `/book-repair?mode=walk_in&area=${encodeURIComponent(
    loc.name
  )}&pincode=${encodeURIComponent(loc.pincode)}`;

  const localityWhatsAppMsg = `Hello QuickFix, I am in ${loc.name}, Pune (${loc.pincode}) and need mobile repair assistance.`;

  const isFreeZone = Boolean(loc.isFreePickupZone);

  const localityFaqs = [
    {
      question: t("faqs.q1", { name: loc.name, pincode: loc.pincode }),
      answer: isFreeZone
        ? t("faqs.a1Free", { name: loc.name, dispatchTime: loc.dispatchTime })
        : t("faqs.a1Nominal", {
            name: loc.name,
            dispatchTime: loc.dispatchTime,
            landmark: loc.landmark,
            areas: loc.popularNeighborhoods.slice(0, 3).join(", "),
          }),
    },
    {
      question: t("faqs.q2", { name: loc.name }),
      answer: t("faqs.a2"),
    },
    {
      question: t("faqs.q3", { name: loc.name }),
      answer: t("faqs.a3"),
    },
    {
      question: t("faqs.q4", { name: loc.name }),
      answer: t("faqs.a4"),
    },
  ];

  const siteUrl = siteConfig.url.replace(/\/$/, "");
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: t("breadcrumbs.home"), url: `${siteUrl}/${locale}` },
    { name: t("breadcrumbs.locations"), url: `${siteUrl}/${locale}/locations` },
    { name: loc.name, url: `${siteUrl}/${locale}/locations/${loc.slug}` },
  ]);

  const servicePrices = services
    .map((s) => s.startingPrice)
    .filter((p): p is number => typeof p === "number" && !Number.isNaN(p));
  const minPrice = servicePrices.length > 0 ? Math.min(...servicePrices) : 499;
  const maxPrice = servicePrices.length > 0 ? Math.max(...servicePrices) : 4999;

  const localityServiceSchema = getLocalityServiceSchema({
    localityName: loc.name,
    zoneName: loc.zone,
    pincode: loc.pincode,
    dispatchTime: loc.dispatchTime,
    lowPrice: minPrice,
    highPrice: maxPrice,
    offerCount: services.length || 6,
    slug: loc.slug,
    locale,
  });

  const faqSchema = getFaqPageSchema(localityFaqs);

  return (
    <div className="flex flex-col w-full bg-clean-white">
      <JsonLd
        schema={[breadcrumbSchema, localityServiceSchema, faqSchema]}
        id={`locality-${loc.slug}-structured-data`}
      />

      {/* 1. Unified Page Hero with Clean Coverage Map View */}
      <PageHero
        breadcrumbs={[
          { label: t("breadcrumbs.home"), href: "/" },
          { label: t("breadcrumbs.locations"), href: "/locations" },
          { label: loc.name },
        ]}
        title={t("hero.title", { name: loc.name })}
        subtitle={
          isFreeZone
            ? t("hero.subtitleFreeZone", {
                name: loc.name,
                dispatchTime: loc.dispatchTime,
              })
            : t("hero.subtitleNominalZone", {
                name: loc.name,
                dispatchTime: loc.dispatchTime,
              })
        }
        highlights={[
          {
            icon: Navigation,
            label: t("hero.dispatchZone"),
            value: isFreeZone ? t("hero.free2kmBadge") : loc.zone,
            color: "text-flash-orange",
          },
          {
            icon: Zap,
            label: t("hero.pickupSla"),
            value: loc.dispatchTime,
            color: "text-electric-amber",
          },
          {
            icon: MapPin,
            label: t("hero.landmark"),
            value: loc.landmark,
            color: "text-info",
          },
          {
            icon: ShieldCheck,
            label: t("hero.warranty"),
            value: t("hero.warrantyValue"),
            color: "text-success",
          },
        ]}
        actions={
          <>
            <Link
              href={localityBookHref}
              rel="nofollow"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-flash-orange px-7 py-3.5 text-sm font-extrabold text-clean-white shadow-lg hover:bg-flash-orange-hover active:scale-95 transition-all"
            >
              <span>{t("hero.bookPickup", { name: loc.name })}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href={localityDropoffHref}
              rel="nofollow"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-clean-white border border-border-strong text-tech-slate px-6 py-3.5 text-sm font-extrabold hover:bg-mist-gray active:scale-95 transition-all"
            >
              <Store className="h-4 w-4 text-flash-orange" />
              <span>{t("hero.bookFreeInspection")}</span>
            </Link>
          </>
        }
        media={
          <CoverageMapView
            localityName={loc.name}
            zoneName={loc.zone}
            dispatchTime={loc.dispatchTime}
            pincode={loc.pincode}
          />
        }
      />

      {/* 1.5 Service Options Banner for this Locality (Doorstep Pickup + Free Shop Drop-Off Inspection) */}
      <Section variant="white" padding="tight">
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Option 1: Doorstep Mobile Pickup */}
            <div className="rounded-2xl border border-border-default bg-elevated-surface p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-flash-orange/10 text-flash-orange">
                  <Truck className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-heading text-sm sm:text-base font-bold text-tech-slate">
                      {t("options.doorstepTitle", { name: loc.name })}
                    </h3>
                    {isFreeZone ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-success-light border border-success-border px-2.5 py-0.5 text-2xs font-extrabold text-success-text">
                        <CheckCircle2 className="h-3 w-3 text-success" />
                        <span>{t("options.freePickupTag")}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-clean-white border border-border-default px-2.5 py-0.5 text-2xs font-bold text-text-secondary">
                        {t("options.nominalPickupTag")}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-text-secondary leading-relaxed">
                    {isFreeZone
                      ? t("options.doorstepFreeDesc", {
                          name: loc.name,
                          time: loc.dispatchTime,
                        })
                      : t("options.doorstepNominalDesc", {
                          name: loc.name,
                          time: loc.dispatchTime,
                        })}
                  </p>
                </div>
              </div>
              <div className="pl-13.5">
                <Link
                  href={localityBookHref}
                  rel="nofollow"
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-flash-orange hover:underline"
                >
                  <span>{t("hero.bookPickup", { name: loc.name })}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Option 2: Free Shop Drop-Off Inspection at Sadashiv Peth */}
            <div className="rounded-2xl border border-border-default bg-elevated-surface p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-success-light text-success">
                  <Store className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-heading text-sm sm:text-base font-bold text-tech-slate">
                      {t("options.dropoffTitle")}
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-success-light border border-success-border px-2.5 py-0.5 text-2xs font-extrabold text-success-text">
                      <CheckCircle2 className="h-3 w-3 text-success" />
                      <span>{t("options.freeInspectionTag")}</span>
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-text-secondary leading-relaxed">
                    {t("options.dropoffDesc")}
                  </p>
                </div>
              </div>
              <div className="pl-13.5">
                <Link
                  href={localityDropoffHref}
                  rel="nofollow"
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-flash-orange hover:underline"
                >
                  <span>{t("hero.bookFreeInspection")}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* 2. Neighborhoods & Societies Served */}
      <Section variant="muted" padding="default">
        <Container>
          <div className="max-w-3xl mb-8">
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-tech-slate tracking-tight">
              {t("neighborhoods.title", { name: loc.name })}
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-text-secondary">
              {isFreeZone
                ? t("neighborhoods.subtitleFreeZone")
                : t("neighborhoods.subtitleNominalZone")}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 sm:gap-2.5">
            {loc.popularNeighborhoods.map((area, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 rounded-xl bg-clean-white border border-border-default px-3.5 py-2 text-xs font-semibold text-tech-slate shadow-2xs"
              >
                <MapPin className="h-3.5 w-3.5 text-flash-orange shrink-0" />
                <span>{area}</span>
              </span>
            ))}
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-flash-orange/10 border border-flash-orange/25 px-3.5 py-2 text-xs font-bold text-flash-orange">
              <span>PIN Code: {loc.pincode}</span>
            </span>
          </div>
        </Container>
      </Section>

      {/* 3. Popular Repairs in this locality (Loaded from DB) */}
      <Section variant="white" padding="default">
        <Container>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-tech-slate tracking-tight">
                {t("repairs.title", { name: loc.name })}
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-text-secondary">
                {t("repairs.subtitle")}
              </p>
            </div>

            <Link
              href="/estimate"
              className="inline-flex items-center gap-1.5 rounded-xl bg-mist-gray border border-border-default px-4 py-2.5 text-xs font-extrabold text-tech-slate hover:border-flash-orange/50 hover:text-flash-orange transition-colors shrink-0"
            >
              <Calculator className="h-3.5 w-3.5 text-flash-orange" />
              <span>{t("repairs.calculateBtn")}</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {services.slice(0, 6).map((service, idx) => (
              <ServiceCard
                key={service.slug}
                service={service}
                href={`/book-repair?service=${encodeURIComponent(service.slug)}&area=${encodeURIComponent(loc.name)}&pincode=${encodeURIComponent(loc.pincode)}`}
                fromPriceLabel={t("repairs.fromPrice", { price: service.startingPrice })}
                actionLabel={t("repairs.bookInLocality", { name: loc.name })}
                priority={idx < 3}
              />
            ))}
          </div>
        </Container>
      </Section>

      {/* 4. Popular Smartphone Models Repaired in Locality */}
      {popularModels.length > 0 && (
        <Section variant="muted" padding="default">
          <Container>
            <div className="max-w-3xl mb-8">
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-tech-slate tracking-tight">
                {t("models.title", { name: loc.name })}
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-text-secondary">
                {t("models.subtitle", {
                  name: loc.name,
                  dispatchTime: loc.dispatchTime,
                })}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {popularModels.slice(0, 8).map((m) => (
                <ModelCard
                  key={m.slug}
                  model={m}
                  variant="compact"
                  startingPriceLabel={t("models.startingFrom")}
                  viewDetailsLabel={t("models.pricingCta")}
                />
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* 5. Supported Smartphone Brands in Locality */}
      <BrandsShowcase
        initialBrands={brands}
        title={t("brands.title", { name: loc.name })}
        subtitle={t("brands.subtitle", { name: loc.name, zone: loc.zone })}
        variant="white"
      />

      {/* 6. Cleanroom Lab & Doorstep Pickup Assurance */}
      <DoorstepPickupAssurance
        variant="section"
        videoSrc="/assets/videos/quickfixabout.mp4"
        posterSrc="/logo.png"
      />

      {/* 7. Localized FAQs for this Pune Area (Shared Reusable FaqSection) */}
      <FaqSection
        title={t("faqs.title", { name: loc.name, pincode: loc.pincode })}
        items={localityFaqs}
        sectionVariant="white"
        padding="default"
      />

      {/* 7.5 Verified Customer Reviews in Locality (Real DB Reviews Only) */}
      <ContextualReviewsStrip
        reviews={areaReviews.reviews}
        title={`Verified Customer Reviews in ${loc.name}`}
        subtitle={`Real feedback from ${loc.name} residents who used QuickFixMobile doorstep pickup.`}
        sectionVariant="white"
      />

      {/* 8. Nearby Service Areas in Same Pune Zone (Internal Link Cluster) */}
      {nearbyLocalities.length > 0 && (
        <Section variant="muted" padding="tight">
          <Container>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="font-heading text-base sm:text-lg font-extrabold text-tech-slate">
                  {t("nearby.title", { zone: loc.zone })}
                </h3>
                <p className="text-xs text-text-muted">
                  {t("nearby.subtitle", { zone: loc.zone })}
                </p>
              </div>
              <Link
                href="/locations"
                className="text-xs font-extrabold text-flash-orange hover:underline shrink-0"
              >
                {t("nearby.viewAll")}
              </Link>
            </div>

            <div className="flex flex-wrap gap-2">
              {nearbyLocalities.map((near) => (
                <Link
                  key={near.slug}
                  href={`/locations/${near.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-clean-white border border-border-default px-3.5 py-2 text-xs font-bold text-tech-slate hover:border-flash-orange hover:text-flash-orange transition-colors shadow-2xs"
                >
                  <MapPin className="h-3.5 w-3.5 text-flash-orange shrink-0" />
                  <span>{near.name}</span>
                  <span className="text-[10px] text-text-muted font-medium">
                    ({near.dispatchTime})
                  </span>
                </Link>
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* 9. Reusable CTA Block with Locality Context */}
      <Section variant="white" padding="default">
        <Container>
          <CTABlock
            title={t("cta.title", { name: loc.name })}
            subtitle={t("cta.subtitle", { zone: loc.zone })}
            bookHref={localityBookHref}
            whatsappMessage={localityWhatsAppMsg}
          />
        </Container>
      </Section>
    </div>
  );
}

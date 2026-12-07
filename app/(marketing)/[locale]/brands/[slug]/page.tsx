import { ModelsScrollSection } from "@/components/models";
import DoorstepPickupAssurance from "@/components/landing/DoorstepPickupAssurance";
import JsonLd from "@/components/seo/JsonLd";
import {
  AspectBox,
  BrandLogo,
  Container,
  CTABlock,
  HeroActions,
  PageHero,
  Section,
} from "@/components/ui";
import { ServiceCard } from "@/components/services";
import contactConfig from "@/config/contact";
import { getBrandServiceSchema, getBreadcrumbSchema } from "@/config/jsonld";
import { getBrandSeoMetadata, siteConfig } from "@/config/seo";
import { routing } from "@/i18n/routing";
import {
  getDbBrandBySlug,
  getDbModelsForBrand,
  getDbServices,
  getStaticBrandSlugs,
} from "@/lib/db/catalogue";
import {
  Clock,
  ShieldCheck,
} from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

export async function generateStaticParams() {
  const slugs = await getStaticBrandSlugs();
  const params: { locale: string; slug: string }[] = [];
  for (const locale of routing.locales) {
    for (const slug of slugs) {
      params.push({ locale, slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const brand = await getDbBrandBySlug(slug);

  if (!brand) {
    return {
      title: "Brand Not Found | Quick Fix",
    };
  }

  return getBrandSeoMetadata({
    brandName: brand.name,
    locale,
    slug: brand.slug,
    image: brand.logoUrl || siteConfig.defaultOgImage,
  });
}

import { cacheLife, cacheTag } from "next/cache";

export default async function BrandDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  "use cache";
  cacheLife("days");

  const { locale, slug } = await params;
  cacheTag("brands", `brand-${slug}`);

  const [brand, models, services, t] = await Promise.all([
    getDbBrandBySlug(slug),
    getDbModelsForBrand(slug),
    getDbServices(),
    getTranslations({ locale, namespace: "BrandDetail" }),
  ]);

  if (!brand) {
    notFound();
  }

  const siteUrl = siteConfig.url.replace(/\/$/, "");
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: t("breadcrumbs.home"), url: `${siteUrl}/${locale}` },
    { name: t("breadcrumbs.brands"), url: `${siteUrl}/${locale}/brands` },
    { name: brand.name, url: `${siteUrl}/${locale}/brands/${brand.slug}` },
  ]);

  const servicePrices = services
    .map((s) => s.startingPrice)
    .filter((p): p is number => typeof p === "number" && !Number.isNaN(p));
  const minServicePrice = servicePrices.length > 0 ? Math.min(...servicePrices) : 499;
  const maxServicePrice = servicePrices.length > 0 ? Math.max(...servicePrices) : 6999;

  const brandServiceSchema = getBrandServiceSchema({
    brandName: brand.name,
    slug: brand.slug,
    logoUrl: brand.logoUrl,
    lowPrice: minServicePrice,
    highPrice: maxServicePrice,
    offerCount: services.length || 6,
    locale,
  });

  return (
    <div className="flex flex-col w-full bg-clean-white">
      <JsonLd
        schema={[breadcrumbSchema, brandServiceSchema]}
        id={`brand-${brand.slug}-structured-data`}
      />

      {/* 1. Unified Page Hero with Small Brand Logo from DB */}
      <PageHero
        breadcrumbs={[
          { label: t("breadcrumbs.home"), href: "/" },
          { label: t("breadcrumbs.brands"), href: "/brands" },
          { label: brand.name },
        ]}
        title={
          <div className="flex items-center gap-3.5">
            <BrandLogo
              src={brand.logoUrl}
              brandName={brand.name}
              size="md"
              className="shadow-sm shrink-0"
            />
            <span>{t("hero.title", { brandName: brand.name })}</span>
          </div>
        }
        subtitle={t("hero.subtitle", { brandName: brand.name })}
        highlights={[
          {
            icon: Clock,
            label: t("hero.highlights.turnaround"),
            value: t("hero.highlights.turnaroundVal"),
            color: "text-flash-orange-text",
          },
          {
            icon: ShieldCheck,
            label: t("hero.highlights.warranty"),
            value: t("hero.highlights.warrantyVal"),
            color: "text-info",
          },
        ]}
        actions={
          <HeroActions
            primaryHref={`/book-repair?brand=${encodeURIComponent(brand.slug)}`}
            primaryLabel={t("hero.actions.bookBrand", { brandName: brand.name })}
            secondaryLabel={t("hero.actions.callUs", {
              phone: contactConfig.phone.display,
            })}
          />
        }
        media={
          <AspectBox
            aspectRatio="1/1"
            src={brand.logoUrl}
            alt={brand.name}
            fallbackType="brand"
            title={t("hero.media.title", { brandName: brand.name })}
            label={t("hero.media.label")}
            className="shadow-xl"
            preload={true}
            sizes="(max-width: 1024px) 100vw, (max-width: 1280px) 42vw, 520px"
          />
        }
      />

      {/* 2. Supported Models for this Brand (Loaded from DB, searchable & horizontally scrollable) */}
      <ModelsScrollSection
        models={models}
        title={t("models.title", { brandName: brand.name })}
        subtitle={t("models.subtitle")}
        brandSlugOverride={brand.slug}
        brandNameOverride={brand.name}
        showSearch={true}
        searchPlaceholder={t("models.searchPlaceholder", {
          brandName: brand.name,
        })}
        showingCountTemplate={t("models.showingCount", {
          count: "{count}",
          total: "{total}",
          brandName: brand.name,
        })}
        emptyTitle={t("models.emptyTitle", { brandName: brand.name })}
        emptySubtitle={t("models.emptySubtitle", { brandName: brand.name })}
        clearSearchLabel={t("models.clearSearch")}
        sectionVariant="muted"
      />

      {/* 3. Common Repairs for this Brand (Loaded from DB) */}
      {services && services.length > 0 && (
        <Section variant="white" padding="default">
          <Container>
            <div className="max-w-3xl mb-8">
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-tech-slate tracking-tight">
                {t("services.title", { brandName: brand.name })}
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-text-secondary">
                {t("services.subtitle")}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {services.slice(0, 6).map((service, idx) => (
                <ServiceCard
                  key={service.slug}
                  service={service}
                  fromPriceLabel={t("services.startingFrom", {
                    price: service.startingPrice,
                  })}
                  estimatedTimeLabel={t("services.expressTime", {
                    minutes: service.estimatedTimeMinutes || 30,
                  })}
                  actionLabel={t("services.viewDetails")}
                  priority={idx < 3}
                />
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* 4.5 Cleanroom Lab & Doorstep Pickup Assurance */}
      <DoorstepPickupAssurance
        variant="section"
        videoSrc="/assets/videos/quickfixabout.mp4"
        posterSrc="/logo.png"
      />

      {/* 5. CTA Block */}
      <Section variant="white" padding="default">
        <Container>
          <CTABlock
            title={t("cta.title", { brandName: brand.name })}
            subtitle={t("cta.subtitle")}
            bookHref={`/book-repair?brand=${encodeURIComponent(brand.slug)}`}
          />
        </Container>
      </Section>
    </div>
  );
}

import { ModelsScrollSection } from "@/components/models";
import DoorstepPickupAssurance from "@/components/landing/DoorstepPickupAssurance";
import ContextualReviewsStrip from "@/components/reviews/ContextualReviewsStrip";
import JsonLd from "@/components/seo/JsonLd";
import { getCachedApprovedReviews } from "@/lib/db/reviews";
import {
  AspectBox,
  Container,
  CTABlock,
  FaqSection,
  HeroActions,
  PageHero,
  ProcessStepGrid,
  Section,
} from "@/components/ui";
import { ServiceCard } from "@/components/services";
import { LOCALITIES_CATALOG } from "@/config/catalogue-data";
import contactConfig from "@/config/contact";
import {
  getBreadcrumbSchema,
  getFaqPageSchema,
  getModelDetailPageSchema,
} from "@/config/jsonld";
import { getModelSeoMetadata, siteConfig } from "@/config/seo";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import {
  getDbModelBySlug,
  getDbModelsForBrand,
  getDbServices,
  getStaticModelParams,
} from "@/lib/db/catalogue";
import {
  Calculator,
  Clock,
  MapPin,
  ShieldCheck,
  Zap,
} from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { cacheLife, cacheTag } from "next/cache";

export async function generateStaticParams() {
  const modelParams = await getStaticModelParams();
  const params: { locale: string; slug: string; modelSlug: string }[] = [];
  for (const locale of routing.locales) {
    for (const item of modelParams) {
      params.push({
        locale,
        slug: item.slug,
        modelSlug: item.modelSlug,
      });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string; modelSlug: string }>;
}): Promise<Metadata> {
  const { locale, slug, modelSlug } = await params;
  const match = await getDbModelBySlug(slug, modelSlug);

  if (!match) {
    return { title: "Model Not Found | Quick Fix" };
  }

  const modelImage =
    match.model.imageUrl || match.brand.logoUrl || siteConfig.defaultOgImage;

  return getModelSeoMetadata({
    brandName: match.brand.name,
    modelName: match.model.name,
    brandSlug: slug,
    modelSlug,
    locale,
    image: modelImage,
  });
}

export default async function ModelDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string; modelSlug: string }>;
}) {
  "use cache";
  cacheLife("days");

  const { locale, slug, modelSlug } = await params;
  cacheTag("models", `model-${modelSlug}`);

  const [match, allServices, brandModels, modelReviews, t] = await Promise.all([
    getDbModelBySlug(slug, modelSlug),
    getDbServices(),
    getDbModelsForBrand(slug),
    getCachedApprovedReviews({ limit: 3, deviceModel: modelSlug.replace(/-/g, " ") }),
    getTranslations({ locale, namespace: "ModelDetail" }),
  ]);

  if (!match) {
    notFound();
  }

  const { brand, model } = match;

  // Combine model's explicit service pricing with all global services
  const pricingMap = new Map<string, { price: number; time: number }>();
  if (Array.isArray(model.servicePricing)) {
    for (const sp of model.servicePricing) {
      if (sp.service && typeof sp.service === "object" && sp.service.slug) {
        pricingMap.set(sp.service.slug, {
          price: sp.price,
          time: sp.estimatedTimeMinutes || 30,
        });
      }
    }
  }

  const modelServices = allServices.map((srv) => {
    const customPricing = pricingMap.get(srv.slug);
    const price = customPricing ? customPricing.price : srv.startingPrice;
    const time = customPricing ? customPricing.time : srv.estimatedTimeMinutes;
    return {
      _id: srv._id,
      slug: srv.slug,
      name: srv.name,
      description: srv.description,
      image: srv.image,
      isPopular: srv.isPopular,
      price,
      startingPrice: price,
      time,
      estimatedTimeMinutes: time,
      warrantyDays: srv.warrantyDays,
    };
  });

  const siblingModels = brandModels
    .filter((m) => m.slug !== modelSlug)
    .slice(0, 8);
  const prices = modelServices
    .map((s) => s.price)
    .filter((p) => typeof p === "number" && !isNaN(p));
  const minPrice = prices.length > 0 ? Math.min(...prices) : 699;
  const maxPrice = prices.length > 0 ? Math.max(...prices) : 4999;
  const offerCount = modelServices.length > 0 ? modelServices.length : 6;

  const modelBookHref = `/book-repair?brand=${encodeURIComponent(
    brand.slug
  )}&model=${encodeURIComponent(model.slug)}`;
  const modelWhatsAppMsg = `Hello QuickFix Pune, I need a doorstep repair quote for my ${brand.name} ${model.name}.`;

  const modelFaqs = [
    {
      question: t("faqs.q1", { brandName: brand.name, modelName: model.name }),
      answer: t("faqs.a1", {
        brandName: brand.name,
        modelName: model.name,
        minPrice: minPrice.toLocaleString("en-IN"),
      }),
    },
    {
      question: t("faqs.q2", { brandName: brand.name, modelName: model.name }),
      answer: t("faqs.a2", { brandName: brand.name, modelName: model.name }),
    },
    {
      question: t("faqs.q3", { brandName: brand.name, modelName: model.name }),
      answer: t("faqs.a3", { brandName: brand.name, modelName: model.name }),
    },
    {
      question: t("faqs.q4", { brandName: brand.name, modelName: model.name }),
      answer: t("faqs.a4", { brandName: brand.name, modelName: model.name }),
    },
  ];

  const siteUrl = siteConfig.url.replace(/\/$/, "");
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: t("breadcrumbs.home"), url: `${siteUrl}/${locale}` },
    { name: t("breadcrumbs.brands"), url: `${siteUrl}/${locale}/brands` },
    { name: brand.name, url: `${siteUrl}/${locale}/brands/${brand.slug}` },
    {
      name: model.name,
      url: `${siteUrl}/${locale}/brands/${brand.slug}/${model.slug}`,
    },
  ]);

  const productSchema = getModelDetailPageSchema({
    brandName: brand.name,
    modelName: model.name,
    brandSlug: brand.slug,
    modelSlug: model.slug,
    startingPrice: minPrice,
    highPrice: maxPrice,
    offerCount,
    services: modelServices.map((s) => ({
      name: s.name,
      slug: s.slug,
      price: s.price,
      warrantyDays: s.warrantyDays,
    })),
    locale,
    image: model.imageUrl || brand.logoUrl || siteConfig.defaultOgImage,
  });

  const faqSchema = getFaqPageSchema(modelFaqs);

  return (
    <div className="flex flex-col w-full bg-clean-white">
      <JsonLd
        schema={[breadcrumbSchema, productSchema, faqSchema]}
        id={`model-${model.slug}-structured-data`}
      />

      {/* 1. Unified Page Hero with Model Image from DB & Fallback */}
      <PageHero
        breadcrumbs={[
          { label: t("breadcrumbs.home"), href: "/" },
          { label: t("breadcrumbs.brands"), href: "/brands" },
          { label: brand.name, href: `/brands/${brand.slug}` },
          { label: model.name },
        ]}
        title={t("hero.title", { modelName: model.name })}
        subtitle={t("hero.subtitle", { modelName: model.name })}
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
          {
            icon: Zap,
            label: t("hero.highlights.startingFrom"),
            value: `₹${minPrice}`,
            color: "text-electric-amber-text",
          },
        ]}
        actions={
          <HeroActions
            primaryHref={modelBookHref}
            primaryLabel={t("hero.actions.bookModel", { modelName: model.name })}
            secondaryLabel={t("hero.actions.callHelpline", {
              phone: contactConfig.phone.display,
            })}
          />
        }
        media={
          <AspectBox
            src={model.imageUrl}
            alt={`${brand.name} ${model.name}`}
            badge={t("hero.media.badge", { modelName: model.name })}
            fallbackType="model"
            title={`${brand.name} ${model.name}`}
            label={t("hero.media.fallbackLabel", { modelName: model.name })}
            aspectRatio="4/3"
            className="shadow-md"
            preload={true}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 448px, 512px"
          />
        }
      />

      {/* 2. Model Repair Pricing Catalog */}
      <Section variant="muted" padding="default">
        <Container>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-tech-slate tracking-tight">
                {t("pricing.title", { modelName: model.name })}
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-text-secondary">
                {t("pricing.subtitle")}
              </p>
            </div>

            <Link
              href={`/estimate?brand=${encodeURIComponent(brand.slug)}&model=${encodeURIComponent(model.slug)}`}
              rel="nofollow"
              className="inline-flex items-center gap-1.5 rounded-xl bg-clean-white border border-border-default px-4 py-2.5 text-xs font-extrabold text-tech-slate hover:border-flash-orange hover:text-flash-orange transition-colors shadow-2xs shrink-0"
            >
              <Calculator className="h-3.5 w-3.5 text-flash-orange" />
              <span>{t("pricing.bundleCta")}</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {modelServices.map((service, idx) => (
              <ServiceCard
                key={service.slug}
                service={service}
                href={`/book-repair?brand=${encodeURIComponent(brand.slug)}&model=${encodeURIComponent(model.slug)}&service=${encodeURIComponent(service.slug)}`}
                fromPriceLabel={`₹${service.startingPrice}`}
                estimatedTimeLabel={t("pricing.mins", {
                  minutes: service.estimatedTimeMinutes,
                })}
                warrantyDaysLabel={t("pricing.daysWarranty", {
                  days: service.warrantyDays,
                })}
                actionLabel={t("pricing.bookService").replace(/→|\s*→/g, "").trim()}
                priority={idx < 3}
              />
            ))}
          </div>
        </Container>
      </Section>

      {/* 3. 4-Step Standardized Doorstep Process */}
      <Section variant="white" padding="default">
        <Container>
          <ProcessStepGrid
            title={t("process.title", { modelName: model.name })}
            subtitle={t("process.subtitle")}
          />
        </Container>
      </Section>

      {/* 4. Other Models by Brand (Loaded from DB, horizontally scrollable) */}
      {siblingModels.length > 0 && (
        <ModelsScrollSection
          models={siblingModels}
          title={t("siblings.title", { brandName: brand.name })}
          subtitle={t("siblings.subtitle")}
          brandSlugOverride={brand.slug}
          brandNameOverride={brand.name}
          sectionVariant="muted"
        />
      )}

      {/* 4.5 Cleanroom Lab & Doorstep Pickup Assurance */}
      <DoorstepPickupAssurance
        variant="section"
        videoSrc="/assets/videos/quickfixabout.mp4"
        posterSrc="/logo.png"
      />

      {/* 5. Model-Specific FAQs (Shared Reusable FaqSection) */}
      <FaqSection
        title={t("faqs.title", {
          brandName: brand.name,
          modelName: model.name,
        })}
        items={modelFaqs}
        sectionVariant="white"
        padding="default"
      />

      {/* 5.5 Verified Customer Reviews for this Model (Real DB Reviews Only) */}
      <ContextualReviewsStrip
        reviews={modelReviews.reviews}
        title={`Verified ${model.name} Repair Reviews`}
        subtitle={`Real Pune customer feedback for ${brand.name} ${model.name} doorstep repairs.`}
        sectionVariant="white"
      />

      {/* 6. Pune Doorstep Pickup Coverage Strip for this Model */}
      <Section variant="muted" padding="tight">
        <Container>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="font-heading text-base sm:text-lg font-extrabold text-tech-slate">
                {t("areas.title", { modelName: model.name })}
              </h3>
              <p className="text-xs text-text-muted">
                {t("areas.subtitle")}
              </p>
            </div>
            <Link
              href="/locations"
              className="text-xs font-extrabold text-flash-orange hover:underline shrink-0"
            >
              {t("areas.viewAll")}
            </Link>
          </div>

          <div className="flex flex-wrap gap-2">
            {LOCALITIES_CATALOG.slice(0, 15).map((loc) => (
              <Link
                key={loc.slug}
                href={`/locations/${loc.slug}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-clean-white border border-border-default px-3 py-1.5 text-xs font-bold text-tech-slate hover:border-flash-orange hover:text-flash-orange transition-colors"
              >
                <MapPin className="h-3 w-3 text-flash-orange shrink-0" />
                <span>{loc.name}</span>
              </Link>
            ))}
          </div>
        </Container>
      </Section>

      {/* 7. CTA Block */}
      <Section variant="white" padding="default">
        <Container>
          <CTABlock
            title={t("cta.title", { modelName: model.name })}
            subtitle={t("cta.subtitle")}
            bookHref={modelBookHref}
            whatsappMessage={modelWhatsAppMsg}
          />
        </Container>
      </Section>
    </div>
  );
}

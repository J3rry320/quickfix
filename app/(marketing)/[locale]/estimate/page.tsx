import type { Metadata } from "next";
import { Suspense } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { getTranslations } from "next-intl/server";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Stethoscope,
  Store,
  Tag,
  Truck,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getSeoMetadata, siteConfig } from "@/config/seo";
import {
  getBreadcrumbSchema,
  getEstimatorPageSchema,
  getFaqPageSchema,
} from "@/config/jsonld";
import {
  getDbBrands,
  getDbServices,
  getPopularDbModels,
  type DbBrandItem,
} from "@/lib/db/catalogue";
import JsonLd from "@/components/seo/JsonLd";
import {
  Container,
  CTABlock,
  FaqSection,
  PageHero,
  Section,
  Skeleton,
} from "@/components/ui";
import { ModelCard } from "@/components/models";
import RepairEstimatorClient from "@/components/estimate/RepairEstimatorClient";
import RateCardSelectButton from "@/components/estimate/RateCardSelectButton";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return getSeoMetadata({
    page: "estimate",
    locale,
    path: "/estimate",
  });
}

export default async function EstimatePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  "use cache";
  cacheLife("days");
  cacheTag("services", "brands", "models");

  const { locale } = await params;
  const siteUrl = siteConfig.url.replace(/\/$/, "");

  const [brands, services, popularModels, t] = await Promise.all([
    getDbBrands(),
    getDbServices(),
    getPopularDbModels(24),
    getTranslations({ locale, namespace: "EstimatePage" }),
  ]);

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: t("breadcrumbs.home"), url: `${siteUrl}/${locale}` },
    { name: t("breadcrumbs.estimate"), url: `${siteUrl}/${locale}/estimate` },
  ]);

  const estimatorSchema = getEstimatorPageSchema(locale, services);

  const estimatorFaqs = [
    {
      question: t("faqs.q1"),
      answer: t("faqs.a1"),
    },
    {
      question: t("faqs.q2"),
      answer: t("faqs.a2"),
    },
    {
      question: t("faqs.q3"),
      answer: t("faqs.a3"),
    },
    {
      question: t("faqs.q4"),
      answer: t("faqs.a4"),
    },
  ];

  const faqSchema = getFaqPageSchema(estimatorFaqs);

  return (
    <div className="flex flex-col w-full bg-clean-white">
      <JsonLd
        schema={[breadcrumbSchema, estimatorSchema, faqSchema]}
        id="estimate-structured-data"
      />

      {/* 1. Unified Hero with Trust Highlights */}
      <PageHero
        breadcrumbs={[
          { label: t("breadcrumbs.home"), href: "/" },
          { label: t("breadcrumbs.estimate") },
        ]}
        title={t("hero.title")}
        subtitle={t("hero.subtitle")}
        align="center"
        highlights={[
          {
            icon: Tag,
            label: t("hero.highlights.startingLabel"),
            value: t("hero.highlights.startingVal"),
            color: "text-flash-orange-text",
          },
          {
            icon: Truck,
            label: t("hero.highlights.travelLabel"),
            value: t("hero.highlights.travelVal"),
            color: "text-success",
          },
          {
            icon: ShieldCheck,
            label: t("hero.highlights.warrantyLabel"),
            value: t("hero.highlights.warrantyVal"),
            color: "text-info",
          },
          {
            icon: Store,
            label: t("hero.highlights.turnaroundLabel"),
            value: t("hero.highlights.turnaroundVal"),
            color: "text-electric-amber-text",
          },
        ]}
      />

      {/* 2. Interactive Multi-Repair Price Calculator */}
      <Section variant="muted" padding="default">
        <Container>
          <Suspense fallback={<Skeleton className="h-96 w-full rounded-3xl" />}>
            <RepairEstimatorClient
              initialBrands={brands}
              initialServices={services}
              initialPopularModels={popularModels}
            />
          </Suspense>
        </Container>
      </Section>

      {/* 3. Refined SSR Pune Smartphone Repair Rate Card + Popular Models */}
      <Section variant="white" padding="default">
        <Container>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
            <div className="max-w-3xl">
              <span className="inline-flex items-center rounded-full bg-flash-orange/10 border border-flash-orange/20 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-flash-orange mb-2.5">
                {t("rateCard.badge")}
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-tech-slate tracking-tight">
                {t("rateCard.title")}
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-text-secondary leading-relaxed">
                {t("rateCard.subtitle")}
              </p>
            </div>

            {/* Helpful Internal SEO Links */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href="/diagnostics"
                className="inline-flex items-center gap-1.5 rounded-xl bg-elevated-surface border border-border-default px-3.5 py-2 text-xs font-bold text-tech-slate hover:border-flash-orange hover:text-flash-orange transition-colors"
              >
                <Stethoscope className="h-3.5 w-3.5 text-flash-orange shrink-0" />
                <span>{t("rateCard.diagnosticsLink")}</span>
              </Link>
              <Link
                href="/locations"
                className="inline-flex items-center gap-1.5 rounded-xl bg-elevated-surface border border-border-default px-3.5 py-2 text-xs font-bold text-tech-slate hover:border-flash-orange hover:text-flash-orange transition-colors"
              >
                <MapPin className="h-3.5 w-3.5 text-flash-orange shrink-0" />
                <span>{t("rateCard.coverageLink")}</span>
              </Link>
            </div>
          </div>

          {/* Mobile Card List (Zero horizontal scroll, zero FAB overlap) */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {services.map((srv) => (
              <article
                key={srv.slug}
                className="rounded-2xl border border-border-default bg-elevated-surface/60 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/services/${srv.slug}`}
                      className="font-heading text-sm font-extrabold text-tech-slate hover:text-flash-orange transition-colors block"
                    >
                      {srv.name}
                    </Link>
                    <p className="text-xs text-text-secondary mt-1 leading-relaxed line-clamp-2">
                      {srv.description}
                    </p>
                  </div>
                  <span className="font-heading text-base font-black text-tech-slate tabular-nums shrink-0">
                    ₹{srv.startingPrice.toLocaleString("en-IN")}+
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-2xs font-semibold text-text-secondary">
                  <span className="inline-flex items-center gap-1 rounded-full bg-clean-white border border-border-default px-2.5 py-0.5 whitespace-nowrap">
                    <Clock className="h-3 w-3 text-flash-orange shrink-0" />
                    <span>{t("rateCard.mins", { mins: srv.estimatedTimeMinutes || 30 })}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-success-light border border-success-border px-2.5 py-0.5 text-success-text font-bold whitespace-nowrap">
                    <CheckCircle2 className="h-3 w-3 text-success shrink-0" />
                    <span>{t("rateCard.days", { days: srv.warrantyDays || 90 })}</span>
                  </span>
                </div>

                <div className="pt-2.5 border-t border-border-default/70 flex items-center justify-between gap-2">
                  <RateCardSelectButton
                    serviceSlug={srv.slug}
                    label={t("rateCard.estimateBtn")}
                    className="flex-1"
                  />
                  <Link
                    href={`/book-repair?service=${encodeURIComponent(srv.slug)}`}
                    rel="nofollow"
                    className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-flash-orange/10 border border-flash-orange/25 px-3 py-1.5 text-xs font-extrabold text-flash-orange hover:bg-flash-orange hover:text-clean-white transition-all whitespace-nowrap"
                  >
                    <span>{t("rateCard.bookBtn")}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {/* Desktop Semantic Rate Card Table (Light cohesive styling, no cramped columns) */}
          <div className="hidden md:block overflow-hidden rounded-2xl border border-border-default shadow-2xs bg-clean-white">
            <table className="w-full text-left border-collapse">
              <caption className="sr-only">{t("rateCard.title")}</caption>
              <thead>
                <tr className="bg-mist-gray/75 border-b border-border-default text-[11px] uppercase tracking-wider font-heading text-text-secondary">
                  <th scope="col" className="py-3.5 px-5 font-extrabold">
                    {t("rateCard.colService")}
                  </th>
                  <th scope="col" className="py-3.5 px-5 font-extrabold whitespace-nowrap">
                    {t("rateCard.colPrice")}
                  </th>
                  <th scope="col" className="py-3.5 px-5 font-extrabold whitespace-nowrap">
                    {t("rateCard.colTurnaround")}
                  </th>
                  <th scope="col" className="py-3.5 px-5 font-extrabold whitespace-nowrap">
                    {t("rateCard.colWarranty")}
                  </th>
                  <th scope="col" className="py-3.5 px-5 font-extrabold text-right whitespace-nowrap">
                    {t("rateCard.colAction")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default/80 text-sm">
                {services.map((srv) => (
                  <tr
                    key={srv.slug}
                    className="hover:bg-elevated-surface/70 transition-colors"
                  >
                    <td className="py-4 px-5 max-w-md">
                      <Link
                        href={`/services/${srv.slug}`}
                        className="font-heading font-bold text-tech-slate hover:text-flash-orange transition-colors"
                      >
                        {srv.name}
                      </Link>
                      <p className="text-xs text-text-muted font-normal mt-0.5 line-clamp-2 leading-relaxed">
                        {srv.description}
                      </p>
                    </td>
                    <td className="py-4 px-5 font-heading font-black text-tech-slate tabular-nums whitespace-nowrap">
                      ₹{srv.startingPrice.toLocaleString("en-IN")}+
                    </td>
                    <td className="py-4 px-5 text-xs text-text-secondary font-semibold whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-text-muted shrink-0" />
                        <span>{t("rateCard.mins", { mins: srv.estimatedTimeMinutes || 30 })}</span>
                      </span>
                    </td>
                    <td className="py-4 px-5 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 rounded-full bg-success-light px-2.5 py-1 text-2xs font-bold text-success-text border border-success-border whitespace-nowrap">
                        <CheckCircle2 className="h-3 w-3 text-success shrink-0" />
                        <span>{t("rateCard.days", { days: srv.warrantyDays || 90 })}</span>
                      </span>
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-2">
                        <RateCardSelectButton
                          serviceSlug={srv.slug}
                          label={t("rateCard.estimateBtn")}
                        />
                        <Link
                          href={`/book-repair?service=${encodeURIComponent(srv.slug)}`}
                          rel="nofollow"
                          className="inline-flex items-center gap-1 rounded-xl bg-flash-orange/10 border border-flash-orange/25 px-3 py-1.5 text-xs font-extrabold text-flash-orange hover:bg-flash-orange hover:text-clean-white transition-all whitespace-nowrap"
                        >
                          <span>{t("rateCard.bookBtn")}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Popular Models Direct Price Matrix */}
          {popularModels.length > 0 && (
            <div className="mt-14 pt-10 border-t border-border-default/70">
              <div className="max-w-3xl mb-6">
                <h3 className="font-heading text-xl sm:text-2xl font-extrabold text-tech-slate tracking-tight">
                  {t("rateCard.popularModelsTitle")}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-text-secondary">
                  {t("rateCard.popularModelsSubtitle")}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {popularModels.slice(0, 12).map((m) => {
                  const brandObj =
                    typeof m.brand === "object" && m.brand
                      ? (m.brand as DbBrandItem)
                      : null;
                  if (!brandObj) return null;

                  return (
                    <ModelCard
                      key={m.slug}
                      model={m}
                      variant="compact"
                      brandSlugOverride={brandObj.slug}
                      startingPriceLabel={t("rateCard.repairsFrom")}
                      viewDetailsLabel={t("rateCard.fullPriceSheet")}
                      bookHref={`/book-repair?brand=${encodeURIComponent(brandObj.slug)}&model=${encodeURIComponent(m.slug)}`}
                      bookLabel={t("rateCard.bookPickup")}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </Container>
      </Section>

      {/* 4. Estimator FAQs (Shared Reusable FaqSection) */}
      <FaqSection
        title={t("faqs.title")}
        items={estimatorFaqs}
        sectionVariant="muted"
        padding="default"
      />

      {/* 5. Bottom CTA */}
      <Section variant="white" padding="default">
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

import BrandsShowcase from "@/components/landing/BrandsShowcase";
import DoorstepPickupAssurance from "@/components/landing/DoorstepPickupAssurance";
import JsonLd from "@/components/seo/JsonLd";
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
import contactConfig from "@/config/contact";
import {
  getBreadcrumbSchema,
  getFaqPageSchema,
  getServiceDetailPageSchema,
} from "@/config/jsonld";
import { getServiceSeoMetadata, siteConfig } from "@/config/seo";
import { routing } from "@/i18n/routing";
import {
  getBrandsForService,
  getDbServiceBySlug,
  getStaticServiceSlugs,
} from "@/lib/db/catalogue";
import {
  CheckCircle2,
  Clock,
  ShieldCheck,
  Tag,
} from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

import { cacheLife, cacheTag } from "next/cache";

export async function generateStaticParams() {
  const slugs = await getStaticServiceSlugs();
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
  const service = await getDbServiceBySlug(slug);

  if (!service) {
    return {
      title: "Service Not Found | Quick Fix",
    };
  }

  return getServiceSeoMetadata({
    serviceName: service.name,
    startingPrice: service.startingPrice,
    turnaroundMinutes: service.estimatedTimeMinutes,
    locale,
    slug: service.slug,
    image: service.image || siteConfig.defaultOgImage,
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  "use cache";
  cacheLife("days");

  const { locale, slug } = await params;
  cacheTag("services", `service-${slug}`);

  const [service, supportedBrands, t] = await Promise.all([
    getDbServiceBySlug(slug),
    getBrandsForService(slug),
    getTranslations({ locale, namespace: "ServiceDetail" }),
  ]);

  if (!service) {
    notFound();
  }

  const siteUrl = siteConfig.url.replace(/\/$/, "");
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: t("breadcrumbs.home"), url: `${siteUrl}/${locale}` },
    { name: t("breadcrumbs.services"), url: `${siteUrl}/${locale}/services` },
    {
      name: service.name,
      url: `${siteUrl}/${locale}/services/${service.slug}`,
    },
  ]);

  const serviceSchema = getServiceDetailPageSchema({
    serviceName: service.name,
    description: service.description,
    startingPrice: service.startingPrice,
    warrantyDays: service.warrantyDays,
    estimatedTimeMinutes: service.estimatedTimeMinutes,
    slug: service.slug,
    locale,
    image: service.image,
  });

  const serviceFaqs = [
    {
      question: t("faqs.dataSecurityQ", { serviceName: service.name }),
      answer: t("faqs.dataSecurityA"),
    },
    {
      question: t("faqs.warrantyQ"),
      answer: t("faqs.warrantyA", {
        serviceName: service.name,
        warrantyDays: service.warrantyDays,
      }),
    },
    {
      question: t("faqs.partsQ"),
      answer: t("faqs.partsA"),
    },
    {
      question: t("faqs.timeQ"),
      answer: t("faqs.timeA", { minutes: service.estimatedTimeMinutes }),
    },
  ];

  const faqSchema = getFaqPageSchema(serviceFaqs);

  return (
    <div className="flex flex-col w-full bg-clean-white">
      <JsonLd
        schema={[breadcrumbSchema, serviceSchema, faqSchema]}
        id={`service-${service.slug}-structured-data`}
      />

      {/* 1. Unified Page Hero with DB Image & Fallback */}
      <PageHero
        breadcrumbs={[
          { label: t("breadcrumbs.home"), href: "/" },
          { label: t("breadcrumbs.services"), href: "/services" },
          { label: service.name },
        ]}
        title={service.name}
        subtitle={service.description}
        highlights={[
          {
            icon: Tag,
            label: t("highlights.startingFrom"),
            value: `₹${service.startingPrice}`,
            color: "text-flash-orange",
          },
          {
            icon: Clock,
            label: t("highlights.turnaround"),
            value: t("highlights.turnaroundValue", {
              minutes: service.estimatedTimeMinutes,
            }),
            color: "text-info",
          },
          {
            icon: ShieldCheck,
            label: t("highlights.warranty"),
            value: t("highlights.warrantyValue", {
              days: service.warrantyDays,
            }),
            color: "text-success",
          },
        ]}
        actions={
          <HeroActions
            primaryHref={`/book-repair?service=${encodeURIComponent(service.slug)}`}
            primaryLabel={t("actions.bookService", { serviceName: service.name })}
            secondaryLabel={t("actions.callNow", { phone: contactConfig.phone.display })}
          />
        }
        media={
          <AspectBox
            src={service.image}
            alt={service.name}
            fallbackType="service"
            title={service.name}
            label={t("heroMedia.fallbackLabel", {
              serviceName: service.name,
            })}
            aspectRatio="4/3"
            className="shadow-md"
            preload
            sizes="(max-width: 1024px) 100vw, (max-width: 1280px) 42vw, 520px"
          />
        }
      />

      {/* 2. Common Issues Resolved (Fetched from DB) */}
      {service.commonIssues && service.commonIssues.length > 0 && (
        <Section variant="muted" padding="default">
          <Container>
            <div className="max-w-3xl mb-8">
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-tech-slate tracking-tight">
                {t("issues.title")}
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-text-secondary">
                {t("issues.subtitle", {
                  minutes: service.estimatedTimeMinutes,
                })}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {service.commonIssues.map((issue, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-4 rounded-xl bg-clean-white border border-border-default shadow-2xs"
                >
                  <CheckCircle2 className="h-5 w-5 text-flash-orange shrink-0 mt-0.5" />
                  <span className="text-xs sm:text-sm font-medium text-tech-slate">
                    {issue}
                  </span>
                </div>
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* 3. Standardized 4-Step Doorstep Process */}
      <Section variant="white" padding="default">
        <Container>
          <ProcessStepGrid
            title={t("process.title")}
            subtitle={t("process.subtitle")}
          />
        </Container>
      </Section>

      {/* 3.5 Reusable Cleanroom Lab & Doorstep Assurance Banner */}
      <DoorstepPickupAssurance
        variant="section"
        videoSrc="/assets/videos/quickfixabout.mp4"
        posterSrc="/logo.png"
      />

      {/* 4. Supported Brands for this Service (Fetched from DB) */}
      {supportedBrands && supportedBrands.length > 0 && (
        <BrandsShowcase
          initialBrands={supportedBrands}
          title={t("brands.title", { serviceName: service.name })}
          subtitle={t("brands.subtitle")}
          variant="muted"
        />
      )}

      {/* 5. Service FAQs (Shared Reusable FaqSection) */}
      <FaqSection
        title={t("faqs.title", { serviceName: service.name })}
        subtitle={t("faqs.subtitle")}
        items={serviceFaqs}
        helpCard={{
          title: t("faqs.helpCardTitle"),
          subtitle: t("faqs.helpCardSubtitle"),
          serviceName: service.name,
          whatsappLabel: t("faqs.askEngineer"),
          phoneLabel: contactConfig.phone.display,
        }}
        sectionVariant="white"
        padding="default"
      />

      {/* 6. Reusable CTA Block */}
      <Section variant="muted" padding="default">
        <Container>
          <CTABlock
            title={t("cta.title", { serviceName: service.name })}
            subtitle={t("cta.subtitle")}
            bookHref={`/book-repair?service=${encodeURIComponent(service.slug)}`}
          />
        </Container>
      </Section>
    </div>
  );
}

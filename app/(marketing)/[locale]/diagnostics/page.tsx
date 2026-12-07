import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { getTranslations } from "next-intl/server";
import {
  ArrowRight,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getSeoMetadata, siteConfig } from "@/config/seo";
import {
  getBreadcrumbSchema,
  getFaqPageSchema,
  getHowToRepairSchema,
} from "@/config/jsonld";
import contactConfig from "@/config/contact";
import JsonLd from "@/components/seo/JsonLd";
import { Container, CTABlock, FaqSection, HeroActions, PageHero, Section } from "@/components/ui";
import SymptomDiagnosticsClient from "@/components/diagnostics/SymptomDiagnosticsClient";
import { getSymptomDiagnosticsData } from "@/config/diagnostics-data";
import QuickContactForm from "@/components/landing/QuickContactForm";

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
    page: "diagnostics",
    locale,
    path: "/diagnostics",
  });
}

export default async function DiagnosticsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  "use cache";
  cacheLife("days");

  const { locale } = await params;
  const siteUrl = siteConfig.url.replace(/\/$/, "");

  const [t] = await Promise.all([
    getTranslations({ locale, namespace: "DiagnosticsPage" }),
  ]);
  const symptomsData = getSymptomDiagnosticsData(locale);

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: t("breadcrumbs.home"), url: `${siteUrl}/${locale}` },
    { name: t("breadcrumbs.diagnostics"), url: `${siteUrl}/${locale}/diagnostics` },
  ]);

  const diagnosticFaqs = [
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

  const faqSchema = getFaqPageSchema(diagnosticFaqs);
  const howToSchema = getHowToRepairSchema(locale);

  return (
    <div className="flex flex-col w-full bg-clean-white">
      <JsonLd
        schema={[breadcrumbSchema, faqSchema, howToSchema]}
        id="diagnostics-structured-data"
      />

      {/* 1. Unified Hero */}
      <PageHero
        breadcrumbs={[
          { label: t("breadcrumbs.home"), href: "/" },
          { label: t("breadcrumbs.diagnostics") },
        ]}
        title={t("hero.title")}
        subtitle={t("hero.subtitle")}
        align="center"
        actions={
          <HeroActions
            primaryHref="/book-repair"
            primaryLabel={t("hero.bookBtn")}
            secondaryLabel={t("hero.emergencyDesk", { phone: contactConfig.phone.display })}
            centered
          />
        }
      />

      {/* 2. Interactive Symptom Checker */}
      <Section variant="muted" padding="default">
        <Container>
          <SymptomDiagnosticsClient items={symptomsData} />
        </Container>
      </Section>

      {/* 3. SSR Crawlable Symptom Reference Cards (For Search Engines & AI Answer Engines) */}
      <Section variant="white" padding="default">
        <Container>
          <div className="max-w-3xl mb-8">
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-tech-slate tracking-tight">
              {t("reference.title")}
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-text-secondary">
              {t("reference.subtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {symptomsData.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-border-default bg-elevated-surface p-5 flex flex-col justify-between hover:border-flash-orange/50 hover:shadow-md transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-2xs font-bold uppercase tracking-wider text-flash-orange">
                      {item.badge}
                    </span>
                    <span className="text-xs font-black text-tech-slate">
                      ₹{item.startingPrice}
                    </span>
                  </div>
                  <h3 className="font-heading text-base font-bold text-tech-slate">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs text-text-secondary leading-relaxed">
                    {item.rootCause}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-border-default/70 flex items-center justify-between text-xs font-bold">
                  <Link
                    href={`/services/${item.serviceSlug}`}
                    className="text-text-secondary hover:text-tech-slate"
                  >
                    {t("reference.serviceDetails")}
                  </Link>
                  <Link
                    href={`/book-repair?service=${encodeURIComponent(item.serviceSlug)}&notes=${encodeURIComponent(item.shortLabel)}`}
                    rel="nofollow"
                    className="text-flash-orange hover:underline inline-flex items-center gap-1"
                  >
                    <span>{t("reference.bookFix", { mins: item.turnaroundMins })}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* 4. Diagnostic FAQs (Shared Reusable FaqSection) */}
      <FaqSection
        title={t("faqs.title")}
        items={diagnosticFaqs}
        sectionVariant="muted"
        padding="default"
      />

      {/* 5. Callback Form */}
      <QuickContactForm />

      {/* 6. Bottom CTA */}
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

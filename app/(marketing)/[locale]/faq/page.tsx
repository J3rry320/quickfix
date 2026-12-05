import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { getTranslations } from "next-intl/server";
import {
  ArrowRight,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getSeoMetadata, siteConfig } from "@/config/seo";
import { getBreadcrumbSchema, getFaqPageSchema } from "@/config/jsonld";
import contactConfig from "@/config/contact";
import JsonLd from "@/components/seo/JsonLd";
import {
  Container,
  CTABlock,
  FaqSection,
  HeroActions,
  PageHero,
  Section,
} from "@/components/ui";
import { getAllFaqItems, getFaqCategoryLabels } from "@/config/faq-data";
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
    page: "faq",
    locale,
    path: "/faq",
  });
}

export default async function FaqPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  "use cache";
  cacheLife("days");

  const { locale } = await params;
  const siteUrl = siteConfig.url.replace(/\/$/, "");

  const [t] = await Promise.all([
    getTranslations({ locale, namespace: "FaqPage" }),
  ]);
  const faqItems = getAllFaqItems(locale);
  const categoryLabels = getFaqCategoryLabels(locale);

  const faqCategories = (
    ["all", "pickup", "privacy", "warranty", "pricing", "coverage"] as const
  ).map((key) => ({
    key,
    label: categoryLabels[key] || key,
  }));

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: t("breadcrumbs.home"), url: `${siteUrl}/${locale}` },
    { name: t("breadcrumbs.faq"), url: `${siteUrl}/${locale}/faq` },
  ]);

  const faqSchema = getFaqPageSchema(
    faqItems.map((item) => ({
      question: item.question,
      answer: item.answer,
    }))
  );

  return (
    <div className="flex flex-col w-full bg-clean-white">
      <JsonLd
        schema={[breadcrumbSchema, faqSchema]}
        id="faq-hub-structured-data"
      />

      {/* 1. Unified Hero */}
      <PageHero
        breadcrumbs={[
          { label: t("breadcrumbs.home"), href: "/" },
          { label: t("breadcrumbs.faq") },
        ]}
        title={t("hero.title")}
        subtitle={t("hero.subtitle")}
        align="center"
        actions={
          <HeroActions
            primaryHref="/book-repair"
            primaryLabel={t("hero.bookBtn")}
            secondaryHref="/estimate"
            secondaryLabel={t("hero.pricesBtn")}
            centered
          />
        }
      />

      {/* 2. Categorized Interactive FAQ Explorer + Sticky Engineer Support Card (Shared FaqSection) */}
      <FaqSection
        items={faqItems}
        searchable
        categories={faqCategories}
        searchPlaceholder={t("explorer.searchPlaceholder")}
        noResultsTitleTemplate={t("explorer.noResultsTitle")}
        noResultsDesc={t("explorer.noResultsDesc")}
        resetLabel={t("explorer.resetBtn")}
        helpCard={{
          title: t("explorer.helpCardTitle"),
          subtitle: t("explorer.helpCardSub"),
          serviceName: "Smartphone Repair & Warranty",
          whatsappLabel: t("explorer.whatsappLabel"),
          phoneLabel: contactConfig.phone.display,
        }}
        sidebarSlot={
          <div className="rounded-2xl border border-border-default bg-clean-white p-5 space-y-3">
            <h3 className="font-heading text-sm font-extrabold text-tech-slate">
              {t("explorer.quickToolsTitle")}
            </h3>
            <div className="space-y-2 text-xs font-bold">
              <Link
                href="/estimate"
                className="flex items-center justify-between p-2.5 rounded-xl bg-mist-gray hover:bg-flash-orange/10 hover:text-flash-orange transition-colors"
              >
                <span>{t("explorer.toolEstimate")}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/diagnostics"
                className="flex items-center justify-between p-2.5 rounded-xl bg-mist-gray hover:bg-flash-orange/10 hover:text-flash-orange transition-colors"
              >
                <span>{t("explorer.toolDiagnostics")}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/track"
                className="flex items-center justify-between p-2.5 rounded-xl bg-mist-gray hover:bg-flash-orange/10 hover:text-flash-orange transition-colors"
              >
                <span>{t("explorer.toolTrack")}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        }
        sectionVariant="muted"
        padding="default"
      />

      {/* 4. Callback Section */}
      <QuickContactForm />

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

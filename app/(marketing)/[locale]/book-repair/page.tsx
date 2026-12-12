import StepByStepBookingWizard from "@/components/repair/StepByStepBookingWizard";
import JsonLd from "@/components/seo/JsonLd";
import { getBreadcrumbSchema, getServiceSchema } from "@/config/jsonld";
import { getSeoMetadata, siteConfig } from "@/config/seo";
import { Link } from "@/i18n/navigation";
import { getDbBrands, getDbServices } from "@/lib/db/catalogue";
import { routing } from "@/i18n/routing";
import { ChevronRight, Loader2 } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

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
    page: "repair",
    locale,
    path: "/book-repair",
  });
}

export default async function BookRepairPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  const [t, brands, services] = await Promise.all([
    getTranslations({ locale, namespace: "RepairPage" }),
    getDbBrands(),
    getDbServices(),
  ]);

  const siteUrl = siteConfig.url.replace(/\/$/, "");
  const serviceSchema = getServiceSchema(locale);
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Home", url: `${siteUrl}/${locale}` },
    {
      name: t("title") || "Book Doorstep Repair",
      url: `${siteUrl}/${locale}/book-repair`,
    },
  ]);

  return (
    <div className="flex flex-col w-full bg-clean-white min-h-[calc(100vh-4rem)]">
      <JsonLd
        schema={[serviceSchema, breadcrumbSchema]}
        id="repair-structured-data"
      />

      {/* 1. Compact Header */}
      <div className="border-b border-border-default/60 bg-clean-white pt-3.5 pb-3.5 sm:pt-7 sm:pb-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          {/* Breadcrumbs */}
          <nav
            aria-label="Breadcrumbs"
            className="hidden sm:flex items-center justify-center gap-1.5 text-xs text-text-muted mb-2"
          >
            <Link
              href="/"
              className="hover:text-flash-orange transition-colors"
            >
              Home
            </Link>
            <ChevronRight className="h-3 w-3 text-text-muted" />
            <span className="font-semibold text-tech-slate">{t("title")}</span>
          </nav>

          <h1 className="font-heading text-lg sm:text-2xl font-black text-tech-slate tracking-tight leading-snug">
            {t("title")}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-text-muted max-w-xl mx-auto font-body line-clamp-2 sm:line-clamp-none">
            {t("subtitle")}
          </p>
        </div>
      </div>

      {/* 2. Interactive Booking Wizard Section */}
      <div className="py-3.5 pb-8 sm:py-10 sm:pb-12 lg:py-12 bg-mist-gray/30 grow">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
          <Suspense
            fallback={
              <div className="rounded-2xl sm:rounded-3xl border border-border-default/90 bg-clean-white px-4 py-14 sm:px-6 sm:py-20 flex flex-col items-center justify-center gap-3 text-center shadow-xs sm:shadow-sm">
                <Loader2 className="h-7 w-7 animate-spin text-flash-orange" aria-hidden="true" />
                <p className="text-xs sm:text-sm font-semibold text-text-muted">
                  {t("summary.prefillingTitle")}
                </p>
              </div>
            }
          >
            <StepByStepBookingWizard
              initialBrands={brands}
              initialServices={services}
            />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

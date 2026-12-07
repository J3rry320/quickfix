import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { getSeoMetadata, siteConfig } from "@/config/seo";
import { getReviewsPageSchema, getBreadcrumbSchema } from "@/config/jsonld";
import JsonLd from "@/components/seo/JsonLd";
import { PageHero } from "@/components/ui";
import ReviewsClient from "@/components/reviews/ReviewsClient";
import { getCachedApprovedReviews } from "@/lib/db/reviews";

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
    page: "reviews",
    locale,
    path: "/reviews",
  });
}

export default async function ReviewsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const siteUrl = siteConfig.url.replace(/\/$/, "");

  const [
    { reviews: initialReviews, total: initialTotal, avgRating: initialAvgRating },
    t,
  ] = await Promise.all([
    getCachedApprovedReviews({ limit: 12 }),
    getTranslations({ locale, namespace: "ReviewsPage" }),
  ]);

  const reviewsSchema = getReviewsPageSchema(locale, {
    avgRating: initialAvgRating,
    totalReviews: initialTotal,
    reviews: initialReviews,
  });
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: t("breadcrumbs.home"), url: `${siteUrl}/${locale}` },
    { name: t("breadcrumbs.reviews"), url: `${siteUrl}/${locale}/reviews` },
  ]);

  return (
    <div className="flex flex-col w-full bg-clean-white min-h-[calc(100vh-4rem)]">
      <JsonLd schema={[reviewsSchema, breadcrumbSchema]} id="reviews-structured-data" />

      {/* Hero Section without eyebrows */}
      <PageHero
        breadcrumbs={[
          { label: t("breadcrumbs.home"), href: "/" },
          { label: t("breadcrumbs.reviews") },
        ]}
        title={t("hero.title")}
        subtitle={t("hero.subtitle")}
        align="center"
      />

      {/* Reviews Content */}
      <div className="flex-1 bg-clean-white">
        <Suspense
          fallback={
            <div className="py-12 text-center text-xs text-text-muted">
              {t("loading")}
            </div>
          }
        >
          <ReviewsClient
            initialReviews={initialReviews}
            initialTotal={initialTotal}
            initialAvgRating={initialAvgRating}
            locale={locale}
          />
        </Suspense>
      </div>
    </div>
  );
}

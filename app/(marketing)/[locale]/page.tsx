import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { getSeoMetadata } from "@/config/seo";
import { getFaqPageSchema, getBlogSectionSchema, getHowToRepairSchema } from "@/config/jsonld";
import JsonLd from "@/components/seo/JsonLd";
import Hero from "@/components/Hero";
import TrustBadges from "@/components/landing/TrustBadges";
import ServicesCatalog from "@/components/landing/ServicesCatalog";
import HowItWorks from "@/components/landing/HowItWorks";
import WhyQuickFix from "@/components/landing/WhyQuickFix";
import BrandsShowcase from "@/components/landing/BrandsShowcase";
import LocalitiesDirectory from "@/components/landing/LocalitiesDirectory";
import Testimonials from "@/components/landing/Testimonials";
import FaqSection from "@/components/landing/FaqSection";
import BlogHighlights from "@/components/landing/BlogHighlights";
import QuickContactForm from "@/components/landing/QuickContactForm";
import { ModelsScrollSection } from "@/components/models";
import { getPopularDbModels, getDbBrands, getDbServices } from "@/lib/db/catalogue";
import { getDbPublishedBlogs } from "@/lib/db/blogs";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return getSeoMetadata({ page: "landing", locale, path: "/" });
}

export default async function MarketingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  "use cache";
  cacheLife("hours");
  cacheTag("brands", "services", "models", "blogs");

  const { locale } = await params;

  const [tFaq, tModels, popularModels, brands, services, blogData] = await Promise.all([
    getTranslations({ locale, namespace: "Faq" }),
    getTranslations({ locale, namespace: "PopularModels" }),
    getPopularDbModels(24),
    getDbBrands(),
    getDbServices(),
    getDbPublishedBlogs({ limit: 12 }),
  ]);

  const faqSchema = getFaqPageSchema([
    { question: tFaq("q1"), answer: tFaq("a1") },
    { question: tFaq("q2"), answer: tFaq("a2") },
    { question: tFaq("q3"), answer: tFaq("a3") },
    { question: tFaq("q4"), answer: tFaq("a4") },
    { question: tFaq("q5"), answer: tFaq("a5") },
  ]);

  const howToSchema = getHowToRepairSchema(locale);

  const blogSectionSchema = getBlogSectionSchema({
    locale,
    posts: blogData.posts,
  });

  return (
    <div className="flex flex-col w-full overflow-hidden">
      <JsonLd schema={[faqSchema, howToSchema, blogSectionSchema]} id="landing-structured-data" />

      {/* 1. Hero Section: Minimal & Punchy */}
      <Hero />

      {/* 2. Independent Reusable Trust Badges Strip */}
      <TrustBadges />

      {/* 3. Popular Repair Services Catalog */}
      <ServicesCatalog initialServices={services} />

      {/* 4. How Doorstep Repair Works: 4-Step Process */}
      <HowItWorks />

      {/* 6. Why QuickFix: Mobile Responsive Comparison */}
      <WhyQuickFix />

      {/* 7. Supported Smartphone Brands */}
      <BrandsShowcase initialBrands={brands} />

      {/* 7.5 Top Popular Smartphone Models We Repair */}
      {popularModels.length > 0 && (
        <ModelsScrollSection
          models={popularModels}
          brands={brands}
          allBrandsLabel={tModels("allBrands")}
          showBrandFilter={true}
          title={tModels("title")}
          subtitle={tModels("subtitle")}
          sectionVariant="white"
        />
      )}

      {/* 8. Pune Localities & Doorstep Dispatch Coverage */}
      <LocalitiesDirectory />

      {/* 9. Verified Pune Customer Reviews */}
      <Testimonials />

      {/* 10. Frequently Asked Questions */}
      <FaqSection />

      {/* 11. Smartphone Care Guides & Blog Articles */}
      <BlogHighlights initialPosts={blogData.posts} />

      {/* 12. General Enquiry / 5-Minute Callback Form */}
      <QuickContactForm />
    </div>
  );
}

import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { getTranslations } from "next-intl/server";
import { CheckCircle2, Shield } from "lucide-react";
import { routing } from "@/i18n/routing";
import JsonLd from "@/components/seo/JsonLd";
import { Container, CTABlock, PageHero, Section } from "@/components/ui";
import contactConfig from "@/config/contact";
import { getBreadcrumbSchema, getWebPageSchema } from "@/config/jsonld";
import { getSeoMetadata, siteConfig } from "@/config/seo";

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
    page: "privacy",
    locale,
    path: "/privacy",
  });
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  "use cache";
  cacheLife("max");

  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "PrivacyPage" });

  const siteUrl = siteConfig.url.replace(/\/$/, "");
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: t("breadcrumbs.home"), url: `${siteUrl}/${locale}` },
    { name: t("breadcrumbs.privacy"), url: `${siteUrl}/${locale}/privacy` },
  ]);

  const privacySchema = getWebPageSchema({
    title: t("schemaTitle"),
    description: t("schemaDescription"),
    path: "/privacy",
    locale,
  });

  return (
    <div className="flex flex-col w-full bg-clean-white">
      <JsonLd
        schema={[breadcrumbSchema, privacySchema]}
        id="privacy-structured-data"
      />

      <PageHero
        breadcrumbs={[
          { label: t("breadcrumbs.home"), href: "/" },
          { label: t("breadcrumbs.privacy") },
        ]}
        title={t("hero.title")}
        subtitle={t("hero.subtitle")}
        align="center"
      />

      <Section variant="white" padding="default">
        <Container size="narrow">
          {/* Key Privacy Highlights Card */}
          <div className="mb-10 rounded-2xl bg-success-light/70 border border-success-border p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-success text-clean-white">
                <Shield className="h-5 w-5" />
              </div>
              <h2 className="font-heading text-lg sm:text-xl font-bold text-success-text">
                {t("highlights.title")}
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm font-medium text-success-text">
              {(["p1", "p2", "p3", "p4"] as const).map((key) => (
                <div key={key} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                  <span>{t(`highlights.${key}`)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Policy Content Sections */}
          <div className="space-y-8 text-xs sm:text-sm md:text-base text-text-secondary font-body leading-relaxed">
            <div>
              <h2 className="font-heading text-lg font-bold text-tech-slate mb-2">
                {t("sections.s1Title")}
              </h2>
              <p>{t("sections.s1Intro")}</p>
              <ul className="mt-2 list-disc list-inside space-y-1 text-text-muted pl-2">
                <li>{t("sections.s1b1")}</li>
                <li>{t("sections.s1b2")}</li>
                <li>{t("sections.s1b3")}</li>
                <li>{t("sections.s1b4")}</li>
              </ul>
            </div>

            <div>
              <h2 className="font-heading text-lg font-bold text-tech-slate mb-2">
                {t("sections.s2Title")}
              </h2>
              <p>
                {t("sections.s2IntroPrefix")}
                <strong>{t("sections.s2IntroStrong")}</strong>
                {t("sections.s2IntroSuffix")}
              </p>
              <ul className="mt-2 list-disc list-inside space-y-1 text-text-muted pl-2">
                <li>{t("sections.s2b1")}</li>
                <li>{t("sections.s2b2")}</li>
                <li>{t("sections.s2b3")}</li>
                <li>{t("sections.s2b4")}</li>
              </ul>
            </div>

            <div>
              <h2 className="font-heading text-lg font-bold text-tech-slate mb-2">
                {t("sections.s3Title")}
              </h2>
              <p>{t("sections.s3Body")}</p>
            </div>

            <div>
              <h2 className="font-heading text-lg font-bold text-tech-slate mb-2">
                {t("sections.s4Title")}
              </h2>
              <p>{t("sections.s4Body")}</p>
            </div>

            <div>
              <h2 className="font-heading text-lg font-bold text-tech-slate mb-2">
                {t("sections.s5Title")}
              </h2>
              <p>{t("sections.s5Intro")}</p>
              <div className="mt-3 rounded-xl bg-mist-gray p-4 text-xs sm:text-sm text-text-secondary">
                <p className="font-bold text-tech-slate">
                  {contactConfig.legalName}
                </p>
                <p>{contactConfig.address.full}</p>
                <p>
                  Email: {contactConfig.email} • Hotline:{" "}
                  {contactConfig.phone.display}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-14">
            <CTABlock />
          </div>
        </Container>
      </Section>
    </div>
  );
}

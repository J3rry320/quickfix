import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { getTranslations } from "next-intl/server";
import { ShieldCheck, CheckCircle2 } from "lucide-react";
import { routing } from "@/i18n/routing";
import { getSeoMetadata, siteConfig } from "@/config/seo";
import { getBreadcrumbSchema, getWebPageSchema } from "@/config/jsonld";
import JsonLd from "@/components/seo/JsonLd";
import { Container, Section, CTABlock, PageHero } from "@/components/ui";
import contactConfig from "@/config/contact";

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
    page: "terms",
    locale,
    path: "/terms",
  });
}

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  "use cache";
  cacheLife("max");

  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "TermsPage" });

  const siteUrl = siteConfig.url.replace(/\/$/, "");
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: t("breadcrumbs.home"), url: `${siteUrl}/${locale}` },
    { name: t("breadcrumbs.terms"), url: `${siteUrl}/${locale}/terms` },
  ]);

  const termsSchema = getWebPageSchema({
    title: t("schemaTitle"),
    description: t("schemaDescription"),
    path: "/terms",
    locale,
  });

  return (
    <div className="flex flex-col w-full bg-clean-white">
      <JsonLd
        schema={[breadcrumbSchema, termsSchema]}
        id="terms-structured-data"
      />

      <PageHero
        breadcrumbs={[
          { label: t("breadcrumbs.home"), href: "/" },
          { label: t("breadcrumbs.terms") },
        ]}
        title={t("hero.title")}
        subtitle={t("hero.subtitle")}
        align="center"
      />

      <Section variant="white" padding="default">
        <Container size="narrow">
          {/* Warranty Terms Card */}
          <div className="mb-10 rounded-2xl bg-warning-light/80 border border-warning-border p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-electric-amber text-tech-slate">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h2 className="font-heading text-lg sm:text-xl font-bold text-warning-text">
                {t("warrantyCard.title")}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-warning-text leading-relaxed mb-4">
              {t("warrantyCard.body")}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm font-semibold text-warning-text">
              {(["w1", "w2", "w3", "w4"] as const).map((key) => (
                <div key={key} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                  <span>{t(`warrantyCard.${key}`)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Terms Articles */}
          <div className="space-y-8 text-xs sm:text-sm md:text-base text-text-secondary font-body leading-relaxed">
            <div>
              <h2 className="font-heading text-lg font-bold text-tech-slate mb-2">
                {t("sections.s1Title")}
              </h2>
              <p>{t("sections.s1Body")}</p>
            </div>

            <div>
              <h2 className="font-heading text-lg font-bold text-tech-slate mb-2">
                {t("sections.s2Title")}
              </h2>
              <p>
                {t("sections.s2BodyPrefix")}
                <strong>{t("sections.s2BodyStrong")}</strong>
                {t("sections.s2BodySuffix")}
              </p>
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
              <ul className="mt-2 list-disc list-inside space-y-1 text-text-muted pl-2">
                <li>{t("sections.s4b1")}</li>
                <li>{t("sections.s4b2")}</li>
                <li>{t("sections.s4b3")}</li>
              </ul>
            </div>

            <div>
              <h2 className="font-heading text-lg font-bold text-tech-slate mb-2">
                {t("sections.s5Title")}
              </h2>
              <p>{t("sections.s5Body")}</p>
            </div>

            <div>
              <h2 className="font-heading text-lg font-bold text-tech-slate mb-2">
                {t("sections.s6Title")}
              </h2>
              <p>{t("sections.s6Body")}</p>
              <div className="mt-3 rounded-xl bg-mist-gray p-4 text-xs sm:text-sm text-text-secondary">
                <p className="font-bold text-tech-slate">{contactConfig.brand}</p>
                <p>
                  Phone: {contactConfig.phone.display} • WhatsApp:{" "}
                  {contactConfig.whatsapp.display}
                </p>
                <p>Hub: {contactConfig.address.full}</p>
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

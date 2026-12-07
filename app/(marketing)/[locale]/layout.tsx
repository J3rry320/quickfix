import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Figtree, Noto_Sans_Devanagari, Plus_Jakarta_Sans } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { routing, type Locale } from "@/i18n/routing";
import { getSeoMetadata } from "@/config/seo";
import {
  getOrganizationAndLocalBusinessSchema,
  getWebsiteSchema,
} from "@/config/jsonld";
import { getCachedApprovedReviews } from "@/lib/db/reviews";
import JsonLd from "@/components/seo/JsonLd";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppFab from "@/components/WhatsAppFab";
import MobileActionBar from "@/components/MobileActionBar";
import SmoothScrollProvider from "@/components/providers/SmoothScrollProvider";
import { TopLoadingBar } from "@/components/ui";
import "@/app/globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-figtree",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

const notoSansDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-devanagari",
  display: "swap",
});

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

export default async function MarketingLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Ensure that the incoming `locale` is valid
  if (!routing.locales.includes(locale as Locale)) {
    notFound();
  }

  // Enable static rendering
  setRequestLocale(locale);

  // Providing all merged messages to the client + aggregate rating for LocalBusiness JSON-LD
  const [messages, reviewStats] = await Promise.all([
    getMessages(),
    getCachedApprovedReviews({ limit: 0 }),
  ]);

  const localBusinessSchema = getOrganizationAndLocalBusinessSchema(locale, {
    avgRating: reviewStats.avgRating,
    totalReviews: reviewStats.total,
  });
  const websiteSchema = getWebsiteSchema(locale);

  return (
    <html
      lang={locale}
      className={`${figtree.variable} ${plusJakartaSans.variable} ${notoSansDevanagari.variable}`}
    >
      <head>
        <link
          rel="alternate"
          type="text/plain"
          href="/llms.txt"
          title="Quick Fix Pune LLM Index & Sitemap"
        />
        <link
          rel="alternate"
          type="text/plain"
          href="/llms-full.txt"
          title="Quick Fix Pune Full LLM Knowledge Base"
        />
      </head>
      <body className="antialiased min-h-screen bg-base-surface text-dark-neutral font-body flex flex-col">
        <TopLoadingBar />
        <JsonLd
          schema={[localBusinessSchema, websiteSchema]}
          id="root-structured-data"
        />
        <NextIntlClientProvider messages={messages}>
          <SmoothScrollProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <WhatsAppFab />
            <MobileActionBar />
          </SmoothScrollProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

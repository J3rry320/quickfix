import contactConfig from "@/config/contact";
import { LOCALITIES_CATALOG } from "@/config/catalogue-data";
import {
  siteConfig,
  seoDictionaries,
  normalizeLocale,
  getSiteUrl,
  getDefaultOgBanner,
  resolveAbsoluteUrl,
  type SupportedLocale,
} from "@/config/seo";

function getBusinessId(siteUrl: string): string {
  return `${siteUrl}/#business`;
}

function getWebsiteId(siteUrl: string): string {
  return `${siteUrl}/#website`;
}

function resolveSchemaImage(image?: string): string {
  return resolveAbsoluteUrl(image, siteConfig.defaultOgImage);
}

export function getPostalAddressSchema() {
  return {
    "@type": "PostalAddress",
    streetAddress: contactConfig.address.shop,
    addressLocality: contactConfig.address.locality,
    addressRegion: contactConfig.address.state,
    postalCode: contactConfig.address.pincode,
    addressCountry: contactConfig.address.countryCode,
  };
}

export function getOrganizationAndLocalBusinessSchema(
  locale: string = "en",
  aggregate?: { avgRating?: number; totalReviews?: number }
) {
  const safeLocale = normalizeLocale(locale);
  const siteUrl = getSiteUrl();

  const hasVerifiedRating =
    typeof aggregate?.totalReviews === "number" &&
    aggregate.totalReviews > 0 &&
    typeof aggregate?.avgRating === "number" &&
    aggregate.avgRating > 0;

  return {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "ElectronicsStore"],
    "@id": getBusinessId(siteUrl),
    name: contactConfig.brand,
    legalName: contactConfig.legalName,
    alternateName: ["QuickFix Pune", "QuickFixMobile.in", "Quick Fix Mobile Pune"],
    description: seoDictionaries.landing[safeLocale].description,
    url: `${siteUrl}/${safeLocale}`,
    logo: `${siteUrl}${siteConfig.defaultOgImage}`,
    image: `${siteUrl}${getDefaultOgBanner(safeLocale)}`,
    telephone: contactConfig.phone.display,
    email: contactConfig.email,
    hasMap: contactConfig.mapUrl,
    knowsLanguage: ["en", "hi", "mr"],
    priceRange: "₹₹",
    paymentAccepted: ["Cash", "Credit Card", "Debit Card", "UPI", "Google Pay", "PhonePe", "Paytm"],
    currenciesAccepted: "INR",
    address: getPostalAddressSchema(),
    geo: {
      "@type": "GeoCoordinates",
      latitude: 18.5133,
      longitude: 73.8504,
    },
    ...(hasVerifiedRating && {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: String(aggregate!.avgRating),
        reviewCount: String(aggregate!.totalReviews),
        bestRating: "5",
        worstRating: "1",
      },
    }),
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "09:00",
        closes: "21:00",
      },
    ],
    areaServed: LOCALITIES_CATALOG.map((loc) => ({
      "@type": "Place",
      name: `${loc.name}, Pune (${loc.pincode})`,
      address: {
        "@type": "PostalAddress",
        addressLocality: loc.name,
        addressRegion: "Maharashtra",
        postalCode: loc.pincode,
        addressCountry: "IN",
      },
    })),
    sameAs: [
      contactConfig.social.instagram.url,
      contactConfig.social.facebook.url,
      contactConfig.social.twitter.url,
      contactConfig.social.youtube.url,
      contactConfig.social.linkedin.url,
      contactConfig.social.google.url,
    ],
  };
}

export function getWebsiteSchema(locale: string = "en") {
  const safeLocale = normalizeLocale(locale);
  const siteUrl = getSiteUrl();

  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": getWebsiteId(siteUrl),
    name: siteConfig.name,
    alternateName: ["QuickFix Pune", "QuickFixMobile.in", "Quick Fix Pune"],
    url: `${siteUrl}/${safeLocale}`,
    inLanguage: ["en", "hi", "mr"],
    publisher: {
      "@id": getBusinessId(siteUrl),
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/${safeLocale}/brands?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function getServiceSchema(locale: string = "en") {
  const safeLocale = normalizeLocale(locale);
  const siteUrl = getSiteUrl();

  return {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Doorstep Smartphone Repair",
    name: seoDictionaries.repair[safeLocale].title,
    description: seoDictionaries.repair[safeLocale].description,
    provider: {
      "@id": getBusinessId(siteUrl),
    },
    areaServed: {
      "@type": "City",
      name: "Pune",
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Doorstep Mobile Repairs",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: "Smartphone Screen Replacement" },
        },
        {
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: "OEM Battery Replacement" },
        },
        {
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: "Charging Port Repair" },
        },
        {
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: "Camera and Lens Replacement" },
        },
        {
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: "Motherboard Diagnostic & Repair" },
        },
      ],
    },
  };
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function getBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function getAboutPageSchema(locale: string = "en") {
  const safeLocale = normalizeLocale(locale);
  const siteUrl = getSiteUrl();

  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${siteUrl}/${safeLocale}/about#webpage`,
    name: seoDictionaries.about[safeLocale].title,
    description: seoDictionaries.about[safeLocale].description,
    url: `${siteUrl}/${safeLocale}/about`,
    inLanguage: safeLocale,
    isPartOf: { "@id": getWebsiteId(siteUrl) },
    mainEntity: {
      "@id": getBusinessId(siteUrl),
      founder: {
        "@type": "Person",
        name: contactConfig.ownerName,
        jobTitle: "Founder & Lead Technician",
      },
      foundingLocation: {
        "@type": "Place",
        name: "Sadashiv Peth, Pune",
      },
    },
  };
}

export interface FaqItem {
  question: string;
  answer: string;
}

export function getFaqPageSchema(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function getServiceDetailPageSchema({
  serviceName,
  description,
  startingPrice,
  warrantyDays = 90,
  estimatedTimeMinutes = 30,
  slug,
  locale = "en",
  image,
}: {
  serviceName: string;
  description: string;
  startingPrice: number;
  warrantyDays?: number;
  estimatedTimeMinutes?: number;
  slug: string;
  locale?: string;
  image?: string;
}) {
  const safeLocale = normalizeLocale(locale);
  const siteUrl = getSiteUrl();
  const fullImageUrl = resolveSchemaImage(image);
  const serviceUrl = `${siteUrl}/${safeLocale}/services/${slug}`;

  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${serviceUrl}#service`,
    name: serviceName,
    description,
    image: fullImageUrl,
    url: serviceUrl,
    provider: {
      "@id": getBusinessId(siteUrl),
    },
    areaServed: {
      "@type": "City",
      name: "Pune",
    },
    offers: {
      "@type": "Offer",
      price: String(startingPrice),
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: serviceUrl,
      warranty: {
        "@type": "WarrantyPromise",
        durationOfWarranty: {
          "@type": "QuantitativeValue",
          value: warrantyDays,
          unitCode: "DAY",
        },
      },
      seller: {
        "@id": getBusinessId(siteUrl),
      },
    },
    serviceOutput: `${serviceName} completed in approx ${estimatedTimeMinutes} mins with genuine OEM parts and ${warrantyDays}-day warranty`,
  };
}

export function getModelDetailPageSchema({
  brandName,
  modelName,
  brandSlug,
  modelSlug,
  startingPrice = 699,
  highPrice = 4999,
  offerCount = 6,
  services = [],
  locale = "en",
  image,
}: {
  brandName: string;
  modelName: string;
  brandSlug: string;
  modelSlug: string;
  startingPrice?: number;
  highPrice?: number;
  offerCount?: number;
  services?: Array<{ name: string; slug: string; price: number; warrantyDays?: number }>;
  locale?: string;
  image?: string;
}) {
  const safeLocale = normalizeLocale(locale);
  const siteUrl = getSiteUrl();
  const fullImageUrl = resolveSchemaImage(image);
  const pageUrl = `${siteUrl}/${safeLocale}/brands/${brandSlug}/${modelSlug}`;

  const localizedName: Record<SupportedLocale, string> = {
    en: `${modelName} Repair Service in Pune`,
    hi: `पुणे में ${modelName} रिपेयर सेवा`,
    mr: `पुण्यात ${modelName} दुरुस्ती सेवा`,
  };

  const localizedDesc: Record<SupportedLocale, string> = {
    en: `Professional doorstep pickup and certified lab repair for ${brandName} ${modelName} in Pune. Screen, battery, camera, and charging port repairs with 90-day warranty.`,
    hi: `पुणे में ${brandName} ${modelName} के लिए डोरस्टेप पिकअप और सर्टिफाइड लैब रिपेयर। 90 दिनों की वारंटी।`,
    mr: `पुण्यात ${brandName} ${modelName} साठी डोअरस्टेप पिकअप आणि सर्टिफाइड लॅब दुरुस्ती. ९० दिवसांची वॉरंटी.`,
  };

  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${pageUrl}#service`,
    name: localizedName[safeLocale],
    serviceType: `${brandName} ${modelName} Smartphone Repair`,
    description: localizedDesc[safeLocale],
    image: fullImageUrl,
    url: pageUrl,
    brand: {
      "@type": "Brand",
      name: brandName,
    },
    provider: {
      "@id": getBusinessId(siteUrl),
    },
    areaServed: {
      "@type": "City",
      name: "Pune",
    },
    offers: {
      "@type": "AggregateOffer",
      lowPrice: String(startingPrice),
      highPrice: String(highPrice >= startingPrice ? highPrice : startingPrice),
      offerCount: String(services.length > 0 ? services.length : offerCount),
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: pageUrl,
      seller: {
        "@id": getBusinessId(siteUrl),
      },
    },
    ...(services.length > 0 && {
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: `${modelName} Repair Services`,
        itemListElement: services.map((srv, idx) => ({
          "@type": "Offer",
          position: idx + 1,
          price: String(srv.price),
          priceCurrency: "INR",
          url: `${siteUrl}/${safeLocale}/services/${srv.slug}`,
          itemOffered: {
            "@type": "Service",
            name: `${modelName} ${srv.name}`,
          },
        })),
      },
    }),
  };
}

export function getBlogPostSchema({
  title,
  description,
  slug,
  publishedAt,
  updatedAt,
  authorName = "QuickFix Tech Team",
  locale = "en",
  image,
}: {
  title: string;
  description: string;
  slug: string;
  publishedAt?: Date | string;
  updatedAt?: Date | string;
  authorName?: string;
  locale?: string;
  image?: string;
}) {
  const safeLocale = normalizeLocale(locale);
  const siteUrl = getSiteUrl();
  const fullImageUrl = resolveSchemaImage(image);
  const postUrl = `${siteUrl}/${safeLocale}/blogs/${slug}`;

  const publishedIso = publishedAt ? new Date(publishedAt).toISOString() : new Date().toISOString();
  const modifiedIso = updatedAt ? new Date(updatedAt).toISOString() : publishedIso;
  const isTeamAuthor = /team|quickfix|quick fix/i.test(authorName);

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description,
    image: fullImageUrl,
    url: postUrl,
    inLanguage: safeLocale,
    datePublished: publishedIso,
    dateModified: modifiedIso,
    author: {
      "@type": isTeamAuthor ? "Organization" : "Person",
      name: authorName,
      url: `${siteUrl}/${safeLocale}/about`,
    },
    publisher: {
      "@id": getBusinessId(siteUrl),
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": postUrl,
    },
  };
}

export function getBlogHubSchema({
  locale = "en",
  totalPosts,
  posts = [],
}: {
  locale?: string;
  totalPosts?: number;
  posts?: Array<{
    title: string;
    slug: string;
    excerpt?: string;
    coverImage?: string;
    language?: string;
  }>;
}) {
  const safeLocale = normalizeLocale(locale);
  const siteUrl = getSiteUrl();
  const hubUrl = `${siteUrl}/${safeLocale}/blogs`;

  const names: Record<SupportedLocale, string> = {
    en: "Smartphone Repair Guides, Tips & Tutorials | QuickFixMobile.in Pune",
    hi: "स्मार्टफोन रिपेयर गाइड, टिप्स और ट्यूटोरियल | QuickFixMobile.in पुणे",
    mr: "स्मार्टफोन दुरुस्ती मार्गदर्शक आणि टिप्स | QuickFixMobile.in पुणे",
  };

  const descriptions: Record<SupportedLocale, string> = {
    en: "Expert smartphone repair tutorials, lithium battery health guides, OLED screen replacement comparisons, and water damage first aid from Pune's leading doorstep technicians.",
    hi: "पुणे के प्रमाणित तकनीशियनों द्वारा स्मार्टफोन रिपेयर ट्यूटोरियल, बैटरी हेल्थ गाइड और वाटर डैमेज से बचाव की जानकारी।",
    mr: "पुण्यातील प्रमाणित तंत्रज्ञांकडून स्मार्टफोन दुरुस्ती मार्गदर्शक, बॅटरी हेल्थ टिप्स आणि वॉटर डॅमेज प्रथमोपचार माहिती.",
  };

  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${hubUrl}#webpage`,
    url: hubUrl,
    name: names[safeLocale],
    description: descriptions[safeLocale],
    inLanguage: safeLocale,
    isPartOf: { "@id": getWebsiteId(siteUrl) },
    about: { "@id": getBusinessId(siteUrl) },
    mainEntity: {
      "@type": "ItemList",
      name: names[safeLocale],
      numberOfItems: totalPosts ?? posts.length,
      itemListElement: posts.map((post, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${siteUrl}/${post.language || safeLocale}/blogs/${post.slug}`,
        name: post.title,
        description: post.excerpt,
        image: resolveSchemaImage(post.coverImage),
      })),
    },
  };
}

export function getBlogSectionSchema({
  locale = "en",
  posts = [],
}: {
  locale?: string;
  posts: Array<{
    title: string;
    slug: string;
    excerpt?: string;
    coverImage?: string;
    language?: string;
  }>;
}) {
  const safeLocale = normalizeLocale(locale);
  const siteUrl = getSiteUrl();

  const names: Record<SupportedLocale, string> = {
    en: "Featured Smartphone Repair Guides & Tech Tips",
    hi: "प्रमुख स्मार्टफोन रिपेयर गाइड और टेक टिप्स",
    mr: "प्रमुख स्मार्टफोन दुरुस्ती मार्गदर्शक आणि टेक टिप्स",
  };

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${siteUrl}/${safeLocale}#blog-highlights`,
    name: names[safeLocale],
    description: "Troubleshooting advice, screen care, and maintenance tips by Quick Fix Pune.",
    url: `${siteUrl}/${safeLocale}#blog-highlights`,
    numberOfItems: posts.length,
    itemListElement: posts.map((post, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${siteUrl}/${post.language || safeLocale}/blogs/${post.slug}`,
      name: post.title,
      description: post.excerpt,
      image: resolveSchemaImage(post.coverImage),
    })),
  };
}

export function getTrackPageSchema(locale: string = "en") {
  const safeLocale = normalizeLocale(locale);
  const siteUrl = getSiteUrl();

  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${siteUrl}/${safeLocale}/track#webpage`,
    name: seoDictionaries.track[safeLocale].title,
    description: seoDictionaries.track[safeLocale].description,
    url: `${siteUrl}/${safeLocale}/track`,
    inLanguage: safeLocale,
    isPartOf: { "@id": getWebsiteId(siteUrl) },
    about: { "@id": getBusinessId(siteUrl) },
  };
}

export interface ReviewSchemaItem {
  name: string;
  rating: number;
  comment: string;
  createdAt?: string | Date;
  deviceModel?: string;
  serviceType?: string;
  area?: string;
}

export function getReviewsPageSchema(
  locale: string = "en",
  aggregate?: {
    avgRating: number;
    totalReviews: number;
    reviews?: ReviewSchemaItem[];
  }
) {
  const safeLocale = normalizeLocale(locale);
  const siteUrl = getSiteUrl();
  const reviewsUrl = `${siteUrl}/${safeLocale}/reviews`;
  const reviewsList = aggregate?.reviews || [];

  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${reviewsUrl}#webpage`,
    name: seoDictionaries.reviews[safeLocale].title,
    description: seoDictionaries.reviews[safeLocale].description,
    url: reviewsUrl,
    inLanguage: safeLocale,
    isPartOf: { "@id": getWebsiteId(siteUrl) },
    mainEntity: {
      "@id": getBusinessId(siteUrl),
    },
    ...(reviewsList.length > 0 && {
      hasPart: reviewsList.map((r) => ({
        "@type": "Review",
        itemReviewed: { "@id": getBusinessId(siteUrl) },
        author: {
          "@type": "Person",
          name: r.name || "Customer",
        },
        datePublished: r.createdAt
          ? new Date(r.createdAt).toISOString()
          : new Date().toISOString(),
        reviewBody: r.comment,
        reviewRating: {
          "@type": "Rating",
          ratingValue: r.rating,
          bestRating: "5",
          worstRating: "1",
        },
      })),
    }),
  };
}

export function getLocalityServiceSchema({
  localityName,
  zoneName,
  pincode,
  dispatchTime = "30 Mins",
  lowPrice = 499,
  highPrice = 4999,
  offerCount = 6,
  slug,
  locale = "en",
}: {
  localityName: string;
  zoneName?: string;
  pincode?: string;
  dispatchTime?: string;
  lowPrice?: number;
  highPrice?: number;
  offerCount?: number;
  slug: string;
  locale?: string;
}) {
  const safeLocale = normalizeLocale(locale);
  const siteUrl = getSiteUrl();
  const zoneInfo = zoneName ? ` (${zoneName} Pune)` : "";
  const pageUrl = `${siteUrl}/${safeLocale}/locations/${slug}`;

  const localizedName: Record<SupportedLocale, string> = {
    en: `Doorstep Mobile Repair in ${localityName}, Pune`,
    hi: `${localityName}, पुणे में डोरस्टेप मोबाइल रिपेयर`,
    mr: `${localityName}, पुणे येथे डोअरस्टेप मोबाईल दुरुस्ती`,
  };

  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${pageUrl}#service`,
    name: localizedName[safeLocale],
    description: `Certified doorstep smartphone pickup and lab repair in ${localityName}, Pune${zoneInfo}. ${dispatchTime} dispatch, genuine OEM parts, transparent pricing, and 90-day warranty.`,
    url: pageUrl,
    provider: {
      "@id": getBusinessId(siteUrl),
    },
    areaServed: {
      "@type": "Place",
      name: `${localityName}, Pune`,
      ...(pincode && {
        address: {
          "@type": "PostalAddress",
          addressLocality: localityName,
          addressRegion: "Maharashtra",
          postalCode: pincode,
          addressCountry: "IN",
        },
      }),
    },
    serviceType: "Doorstep Smartphone Repair",
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "INR",
      lowPrice: String(lowPrice),
      highPrice: String(highPrice >= lowPrice ? highPrice : lowPrice),
      offerCount: String(offerCount),
      availability: "https://schema.org/InStock",
      url: pageUrl,
      description: `Doorstep mobile repair pickup in ${localityName}, Pune within ${dispatchTime}`,
      seller: {
        "@id": getBusinessId(siteUrl),
      },
    },
  };
}

export function getBrandServiceSchema({
  brandName,
  slug,
  logoUrl,
  lowPrice = 499,
  highPrice = 6999,
  offerCount = 6,
  locale = "en",
}: {
  brandName: string;
  slug: string;
  logoUrl?: string;
  lowPrice?: number;
  highPrice?: number;
  offerCount?: number;
  locale?: string;
}) {
  const safeLocale = normalizeLocale(locale);
  const siteUrl = getSiteUrl();
  const fullLogoUrl = resolveSchemaImage(logoUrl);
  const pageUrl = `${siteUrl}/${safeLocale}/brands/${slug}`;

  const localizedName: Record<SupportedLocale, string> = {
    en: `${brandName} Smartphone Repair in Pune`,
    hi: `पुणे में ${brandName} स्मार्टफोन रिपेयर`,
    mr: `पुण्यात ${brandName} स्मार्टफोन दुरुस्ती`,
  };

  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${pageUrl}#service`,
    name: localizedName[safeLocale],
    description: `Expert doorstep pickup and certified lab repairs for ${brandName} smartphones in Pune. Screen, battery, charging port, and motherboard fixes with 90-day warranty.`,
    image: fullLogoUrl,
    url: pageUrl,
    brand: {
      "@type": "Brand",
      name: brandName,
    },
    provider: {
      "@id": getBusinessId(siteUrl),
    },
    areaServed: {
      "@type": "City",
      name: "Pune",
    },
    serviceType: `${brandName} Phone Repair`,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "INR",
      lowPrice: String(lowPrice),
      highPrice: String(highPrice >= lowPrice ? highPrice : lowPrice),
      offerCount: String(offerCount),
      availability: "https://schema.org/InStock",
      url: pageUrl,
      seller: {
        "@id": getBusinessId(siteUrl),
      },
    },
  };
}

export function getContactPageSchema(locale: string = "en") {
  const safeLocale = normalizeLocale(locale);
  const siteUrl = getSiteUrl();

  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "@id": `${siteUrl}/${safeLocale}/contact#webpage`,
    name: seoDictionaries.contact[safeLocale].title,
    description: seoDictionaries.contact[safeLocale].description,
    url: `${siteUrl}/${safeLocale}/contact`,
    inLanguage: safeLocale,
    isPartOf: { "@id": getWebsiteId(siteUrl) },
    mainEntity: {
      "@id": getBusinessId(siteUrl),
    },
  };
}

export function getWebPageSchema({
  title,
  description,
  path,
  locale = "en",
}: {
  title: string;
  description: string;
  path: string;
  locale?: string;
}) {
  const safeLocale = normalizeLocale(locale);
  const siteUrl = getSiteUrl();
  const cleanPath = path.startsWith("/") ? path : `/${path}`;

  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${siteUrl}/${safeLocale}${cleanPath}#webpage`,
    name: title,
    description,
    url: `${siteUrl}/${safeLocale}${cleanPath}`,
    inLanguage: safeLocale,
    isPartOf: {
      "@id": getWebsiteId(siteUrl),
    },
    about: {
      "@id": getBusinessId(siteUrl),
    },
  };
}

export function getItemListSchema({
  name,
  description,
  url,
  items,
}: {
  name: string;
  description: string;
  url: string;
  items: { name: string; url: string; description?: string; image?: string }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    description,
    url,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: item.url,
      description: item.description,
      ...(item.image ? { image: item.image } : {}),
    })),
  };
}

export function getHowToRepairSchema(locale: string = "en") {
  const safeLocale = normalizeLocale(locale);
  const siteUrl = getSiteUrl();

  const names: Record<SupportedLocale, string> = {
    en: "How Doorstep Smartphone Pickup & Central Lab Repair Works in Pune",
    hi: "पुणे में डोरस्टेप स्मार्टफोन पिकअप और सेंट्रल लैब रिपेयर कैसे काम करता है",
    mr: "पुण्यात डोअरस्टेप स्मार्टफोन पिकअप आणि सेंट्रल लॅब दुरुस्ती कशी होते",
  };

  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: names[safeLocale],
    description:
      "Get your smartphone repaired anywhere in Pune with doorstep pickup, ESD-safe cleanroom repair at our Sadashiv Peth lab, zero passcode sharing, and same-day return.",
    totalTime: "PT45M",
    estimatedCost: {
      "@type": "MonetaryAmount",
      currency: "INR",
      value: "499",
    },
    step: [
      {
        "@type": "HowToStep",
        position: 1,
        name: "Book Doorstep Pickup Online in 60 Seconds",
        text: "Select your phone brand, model, issue, and preferred pickup slot across any Pune or PCMC locality.",
        url: `${siteUrl}/${safeLocale}/book-repair`,
      },
      {
        "@type": "HowToStep",
        position: 2,
        name: "Verified Doorstep Pickup & Tamper-Evident Bag",
        text: "A background-verified QuickFix technician arrives at your home or office, logs the IMEI on a digital job sheet, and seals the phone in an anti-static pouch.",
        url: `${siteUrl}/${safeLocale}/book-repair`,
      },
      {
        "@type": "HowToStep",
        position: 3,
        name: "ESD-Safe Sadashiv Peth Lab Repair (Zero Passcode)",
        text: "Your phone is repaired in our central cleanroom lab using calibrated OEM parts and micro-soldering equipment without unlocking or accessing personal data.",
        url: `${siteUrl}/${safeLocale}/about`,
      },
      {
        "@type": "HowToStep",
        position: 4,
        name: "Same-Day Doorstep Return, Test & Pay",
        text: "Test your display, touch, cameras, and charging at your doorstep before paying via UPI, card, or cash. Receive a 90-day replacement warranty invoice.",
        url: `${siteUrl}/${safeLocale}/track`,
      },
    ],
  };
}

export interface EstimatorSchemaServiceItem {
  name: string;
  slug: string;
  description?: string;
  startingPrice: number;
  warrantyDays?: number;
}

export function getEstimatorPageSchema(
  locale: string = "en",
  services: EstimatorSchemaServiceItem[] = []
) {
  const safeLocale = normalizeLocale(locale);
  const siteUrl = getSiteUrl();

  const validPrices = services
    .map((s) => s.startingPrice)
    .filter((p) => typeof p === "number" && p > 0);
  const lowPrice = validPrices.length > 0 ? Math.min(...validPrices) : 499;
  const highPrice = validPrices.length > 0 ? Math.max(...validPrices) : 4999;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${siteUrl}/${safeLocale}/estimate#app`,
        name: seoDictionaries.estimate[safeLocale].title,
        description: seoDictionaries.estimate[safeLocale].description,
        url: `${siteUrl}/${safeLocale}/estimate`,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "All",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "INR",
          description: "Free instant smartphone repair cost estimate in Pune",
        },
        provider: {
          "@id": getBusinessId(siteUrl),
        },
      },
      ...(services.length > 0
        ? [
            {
              "@type": "Service",
              "@id": `${siteUrl}/${safeLocale}/estimate#rate-card`,
              name: "Pune Smartphone Repair Rate Card",
              serviceType: "Smartphone Repair",
              provider: {
                "@id": getBusinessId(siteUrl),
              },
              areaServed: {
                "@type": "City",
                name: "Pune",
              },
              offers: {
                "@type": "AggregateOffer",
                priceCurrency: "INR",
                lowPrice: String(lowPrice),
                highPrice: String(highPrice),
                offerCount: String(services.length),
              },
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: "Standard Mobile Repair Services in Pune",
                itemListElement: services.map((srv, idx) => ({
                  "@type": "Offer",
                  position: idx + 1,
                  price: String(srv.startingPrice),
                  priceCurrency: "INR",
                  url: `${siteUrl}/${safeLocale}/services/${srv.slug}`,
                  itemOffered: {
                    "@type": "Service",
                    name: srv.name,
                    description:
                      srv.description ||
                      `${srv.name} in Pune with ${srv.warrantyDays || 90}-day warranty.`,
                    url: `${siteUrl}/${safeLocale}/services/${srv.slug}`,
                  },
                })),
              },
            },
          ]
        : []),
    ],
  };
}

import type { Metadata } from "next";

export const siteConfig = {
  name: "Quick Fix",
  brandTitle: "QuickFixMobile.in",
  legalName: "Quick Fix Mobile Solutions",
  domain: "quickfixmobile.in",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://quickfixmobile.in",
  defaultOgImage: "/logo.png",
  supportedLocales: ["en", "hi", "mr"] as const,
  defaultLocale: "en",
};

export type SupportedLocale = (typeof siteConfig.supportedLocales)[number];

export function normalizeLocale(locale?: string): SupportedLocale {
  return (locale && ["en", "hi", "mr"].includes(locale) ? locale : "en") as SupportedLocale;
}

export function getSiteUrl(): string {
  return siteConfig.url.replace(/\/$/, "");
}

export function resolveAbsoluteUrl(pathOrUrl: string | undefined, fallbackPath: string): string {
  const siteUrl = getSiteUrl();
  if (pathOrUrl && pathOrUrl.trim() && pathOrUrl.trim() !== siteConfig.defaultOgImage) {
    const trimmed = pathOrUrl.trim();
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      return trimmed;
    }
    return `${siteUrl}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
  }
  return `${siteUrl}${fallbackPath.startsWith("/") ? "" : "/"}${fallbackPath}`;
}

export type SeoPageKey =
  | "landing"
  | "repair"
  | "about"
  | "privacy"
  | "terms"
  | "estimate"
  | "diagnostics"
  | "faq"
  | "contact"
  | "track"
  | "reviews";

interface LocalizedSeoEntry {
  title: string;
  description: string;
  keywords: string[];
}

export const seoDictionaries: Record<
  SeoPageKey,
  Record<"en" | "hi" | "mr", LocalizedSeoEntry>
> = {
  landing: {
    en: {
      title:
        "QuickFixMobile.in | Doorstep Mobile Pickup & Certified Lab Repair in Pune",
      description:
        "Doorstep smartphone pickup across Pune, precision repair at our certified central lab with genuine OEM parts, transparent pricing, and 90-day warranty. Screen, battery, and camera fixes.",
      keywords: [
        "doorstep mobile repair",
        "mobile repair pune",
        "phone pickup and repair pune",
        "iphone repair pune",
        "samsung repair pune",
        "30 minute mobile repair",
        "quickfix pune",
        "sadashiv peth mobile repair",
      ],
    },
    hi: {
      title: "QuickFixMobile.in | पुणे में डोरस्टेप मोबाइल पिकअप व सर्टिफाइड लैब रिपेयर",
      description:
        "पुणे में स्क्रीन, बैटरी व मोबाइल रिपेयर के लिए डोरस्टेप पिकअप और सदाशिव पेठ सर्टिफाइड लैब सेवा। 90 दिनों की वारंटी, 100% असली पार्ट्स, 2 किमी दायरे में मुफ्त पिकअप व शॉप पर मुफ्त जांच।",
      keywords: [
        "मोबाइल रिपेयर पुणे",
        "डोरस्टेप मोबाइल रिपेयर",
        "स्क्रीन रिपेयर पुणे",
        "बैटरी रिप्लेसमेंट",
        "आईफोन रिपेयर पुणे",
        "सैमसंग रिपेयर पुणे",
      ],
    },
    mr: {
      title: "QuickFixMobile.in | पुण्यात डोअरस्टेप मोबाईल पिकअप व सर्टिफाइड लॅब रिपेअर",
      description:
        "पुण्यात स्क्रीन, बॅटरी व फोन दुरुस्तीसाठी डोअरस्टेप पिकअप आणि सदाशिव पेठ सर्टिफाइड लॅब सेवा. ९० दिवसांची वॉरंटी, अस्सल स्पेअर पार्ट्स, २ किमी परिसरात मोफत पिकअप व शॉपमध्ये मोफत तपासणी.",
      keywords: [
        "मोबाईल रिपेअर पुणे",
        "डोअरस्टेप मोबाईल दुरुस्ती",
        "स्क्रीन बदलणे पुणे",
        "बॅटरी रिपेअर",
        "सदाशिव पेठ मोबाईल सर्व्हिस",
      ],
    },
  },
  repair: {
    en: {
      title: "Book Doorstep Mobile Repair & Pickup | QuickFixMobile.in Pune",
      description:
        "Schedule certified smartphone pickup from your doorstep anywhere in Pune. Lab-grade repairs in Sadashiv Peth with genuine parts, 90-day warranty, and same-day delivery.",
      keywords: [
        "book mobile repair pune",
        "doorstep pickup mobile repair",
        "phone repair appointment pune",
        "instant phone repair booking",
      ],
    },
    hi: {
      title: "डोरस्टेप मोबाइल पिकअप व रिपेयर बुक करें | QuickFixMobile.in पुणे",
      description:
        "पुणे में कहीं भी अपने घर या ऑफिस से सर्टिफाइड मोबाइल पिकअप बुक करें। सदाशिव पेठ लैब में रिपेयर, 90 दिनों की वारंटी और 100% असली पार्ट्स।",
      keywords: [
        "मोबाइल रिपेयर बुक करें",
        "डोरस्टेप पिकअप पुणे",
        "फोन रिपेयर अपॉइंटमेंट",
      ],
    },
    mr: {
      title:
        "डोअरस्टेप मोबाईल पिकअप व दुरुस्ती बुक करा | QuickFixMobile.in पुणे",
      description:
        "पुण्यात कुठेही तुमच्या घरी किंवा ऑफिसमधून मोबाईल पिकअप बुक करा. सदाशिव पेठ लॅबमध्ये दुरुस्ती, ९० दिवसांची वॉरंटी आणि अस्सल पार्ट्स.",
      keywords: [
        "मोबाईल रिपेअर बुकिंग",
        "डोअरस्टेप पिकअप पुणे",
        "मोबाईल दुरुस्ती अपॉइंटमेंट",
      ],
    },
  },
  about: {
    en: {
      title:
        "About Us | QuickFixMobile.in - Pune's Trusted Doorstep Repair Service",
      description:
        "Learn about QuickFixMobile.in, Pune's premier doorstep smartphone pickup and repair service headquartered in Sadashiv Peth. Founded by Samadhan Patil with a mission of certified lab precision, data privacy, and genuine parts.",
      keywords: [
        "about quickfix pune",
        "samadhan patil mobile repair",
        "sadashiv peth quickfix",
        "doorstep phone repair history pune",
      ],
    },
    hi: {
      title:
        "हमारे बारे में | QuickFixMobile.in - पुणे की विश्वसनीय डोरस्टेप रिपेयर सेवा",
      description:
        "सदाशिव पेठ, पुणे स्थित QuickFixMobile.in के बारे में जानें। समाधान पाटिल द्वारा स्थापित, सुरक्षित पिकअप, सर्टिफाइड पुणे लैब रिपेयर और 100% असली पार्ट्स की गारंटी।",
      keywords: [
        "क्विकफिक्स पुणे के बारे में",
        "समाधान पाटिल",
        "डोरस्टेप रिपेयर पुणे",
      ],
    },
    mr: {
      title:
        "आमच्याबद्दल | QuickFixMobile.in - पुण्यातील अग्रगण्य डोअरस्टेप मोबाईल सेवा",
      description:
        "सदाशिव पेठ, पुणे स्थित QuickFixMobile.in विषयी अधिक जाणून घ्या. समाधान पाटील यांच्या नेतृत्वाखाली सुरक्षित घरपोच पिकअप, प्रमाणित लॅब दुरुस्ती आणि अस्सल पार्ट्सची खात्री.",
      keywords: [
        "क्विकफिक्स पुण्याबद्दल",
        "समाधान पाटील मोबाईल दुरुस्ती",
        "सदाशिव पेठ मोबाईल सेंटर",
      ],
    },
  },
  privacy: {
    en: {
      title: "Privacy Policy | QuickFixMobile.in Pune",
      description:
        "QuickFixMobile.in privacy policy. Understand how we handle your device information, personal data, and service communications transparently and securely.",
      keywords: [
        "privacy policy",
        "quickfix data protection",
        "pune mobile repair privacy",
      ],
    },
    hi: {
      title: "गोपनीयता नीति | QuickFixMobile.in पुणे",
      description:
        "QuickFixMobile.in गोपनीयता नीति। जानें कि हम आपके व्यक्तिगत डेटा और डिवाइस की जानकारी को सुरक्षित कैसे रखते हैं।",
      keywords: ["गोपनीयता नीति", "क्विकफिक्स डेटा सुरक्षा"],
    },
    mr: {
      title: "गोपनीयता धोरण | QuickFixMobile.in पुणे",
      description:
        "QuickFixMobile.in गोपनीयता धोरण. आम्ही तुमचा डेटा आणि मोबाईल माहिती सुरक्षित कशी ठेवतो याबद्दल माहिती.",
      keywords: ["गोपनीयता धोरण", "क्विकफिक्स डेटा सुरक्षा"],
    },
  },
  terms: {
    en: {
      title: "Terms of Service | QuickFixMobile.in Pune",
      description:
        "Terms and conditions for doorstep mobile repair services provided by QuickFixMobile.in across Pune, including our 90-day warranty and service guarantees.",
      keywords: [
        "terms of service",
        "repair warranty terms",
        "quickfix terms pune",
      ],
    },
    hi: {
      title: "सेवा की शर्तें | QuickFixMobile.in पुणे",
      description:
        "पुणे में QuickFixMobile.in डोरस्टेप मोबाइल रिपेयर सेवा के नियम और शर्तें, 90 दिनों की वारंटी दिशानिर्देश।",
      keywords: ["सेवा शर्तें", "वारंटी नियम"],
    },
    mr: {
      title: "सेवा अटी | QuickFixMobile.in पुणे",
      description:
        "QuickFixMobile.in च्या डोअरस्टेप मोबाईल दुरुस्ती सेवेच्या अटी व शर्ती, ९० दिवसांची वॉरंटी माहिती.",
      keywords: ["सेवा अटी", "वॉरंटी नियम"],
    },
  },
  estimate: {
    en: {
      title:
        "Mobile Repair Price List & Cost Estimator Pune | Screen, Battery & More | QuickFixMobile.in",
      description:
        "Check upfront smartphone repair prices in Pune for Apple iPhone, Samsung, OnePlus, Xiaomi & Pixel. Calculate multi-repair combo discounts with 90-day warranty and free 2km Sadashiv Peth pickup.",
      keywords: [
        "mobile repair price list pune",
        "mobile repair cost calculator pune",
        "iphone screen replacement price pune",
        "phone battery replacement cost pune",
        "same day mobile repair pune",
        "quickfix estimator",
      ],
    },
    hi: {
      title:
        "पुणे मोबाइल रिपेयर मूल्य सूची और खर्च कैलकुलेटर | QuickFixMobile.in",
      description:
        "पुणे में Apple iPhone, Samsung, OnePlus, Xiaomi और Pixel की पारदर्शी रिपेयर कीमतें देखें। 90-दिन की वारंटी और 2 किमी मुफ्त पिकअप के साथ तुरंत खर्च जानें।",
      keywords: [
        "मोबाइल रिपेयर मूल्य सूची पुणे",
        "मोबाइल रिपेयर खर्च कैलकुलेटर",
        "आईफोन स्क्रीन रिपेयर कीमत पुणे",
        "फोन बैटरी बदलने का खर्च",
      ],
    },
    mr: {
      title:
        "पुणे मोबाईल दुरुस्ती दरपत्रक आणि खर्च कॅल्क्युलेटर | QuickFixMobile.in",
      description:
        "पुण्यात Apple iPhone, Samsung, OnePlus, Xiaomi आणि Pixel दुरुस्तीचे पारदर्शक दर पहा. ९० दिवसांची वॉरंटी आणि २ किमी मोफत पिकअपसह त्वरित खर्च मोजा.",
      keywords: [
        "मोबाईल दुरुस्ती दरपत्रक पुणे",
        "मोबाईल दुरुस्ती खर्च कॅल्क्युलेटर",
        "आयफोन स्क्रीन बदलणे दर पुणे",
        "फोन बॅटरी दुरुस्ती खर्च",
      ],
    },
  },
  contact: {
    en: {
      title:
        "Contact QuickFixMobile.in | Phone Repair Helpline & Sadashiv Peth Hub",
      description:
        "Get in touch with QuickFixMobile.in Pune. 1-tap phone helpline (+91 83086 86454), WhatsApp support, or visit our central Sadashiv Peth service center. 30-minute doorstep dispatch across Pune.",
      keywords: [
        "contact quickfix pune",
        "mobile repair helpline pune",
        "quickfix phone number",
        "sadashiv peth mobile repair shop",
        "doorstep phone repair contact",
      ],
    },
    hi: {
      title:
        "QuickFixMobile.in से संपर्क करें | फोन रिपेयर हेल्पलाइन एवं सदाशिव पेठ केंद्र",
      description:
        "QuickFixMobile.in पुणे से संपर्क करें। फोन हेल्पलाइन (+91 83086 86454), व्हाट्सएप सहायता या हमारे सदाशिव पेठ केंद्र पर मुफ्त जांच के लिए आएं। 2 किमी दायरे में मुफ्त डोरस्टेप पिकअप।",
      keywords: [
        "क्विकफिक्स पुणे संपर्क",
        "मोबाइल रिपेयर हेल्पलाइन",
        "सदाशिव पेठ मोबाइल शॉप",
      ],
    },
    mr: {
      title:
        "QuickFixMobile.in शी संपर्क साधा | फोन दुरुस्ती हेल्पलाइन व सदाशिव पेठ केंद्र",
      description:
        "QuickFixMobile.in पुणे यांच्याशी संपर्क साधा. हेल्पलाइन (+91 83086 86454), व्हॉट्सॲप सपोर्ट किंवा आमच्या सदाशिव पेठेतील केंद्राला मोफत तपासणीसाठी भेट द्या. २ किमी परिसरात मोफत डोअरस्टेप पिकअप.",
      keywords: [
        "क्विकफिक्स संपर्क पुणे",
        "मोबाईल रिपेअर हेल्पलाइन",
        "सदाशिव पेठ मोबाईल दुरुस्ती केंद्र",
      ],
    },
  },
  track: {
    en: {
      title: "Track Device Repair Status | QuickFixMobile.in Pune",
      description:
        "Live tracking for your smartphone repair in Pune. Enter your QuickFix booking reference code for real-time status updates.",
      keywords: [
        "track phone repair",
        "repair status pune",
        "quickfix tracking",
        "mobile repair status",
        "track repair order",
      ],
    },
    hi: {
      title: "मोबाइल रिपेयर स्थिति ट्रैक करें | QuickFixMobile.in पुणे",
      description:
        "पुणे में अपने स्मार्टफोन रिपेयर की स्थिति लाइव ट्रैक करें। रियल-टाइम अपडेट के लिए अपना क्विकफिक्स बुकिंग कोड दर्ज करें।",
      keywords: [
        "मोबाइल रिपेयर ट्रैकिंग",
        "फोन रिपेयर स्टेटस",
        "क्विकफिक्स ट्रैकिंग",
      ],
    },
    mr: {
      title: "मोबाईल दुरुस्ती स्थिती ट्रॅक करा | QuickFixMobile.in पुणे",
      description:
        "पुण्यात आपल्या स्मार्टफोन दुरुस्तीची थेट स्थिती ट्रॅक करा. रिअल-टाइम अपडेटसाठी आपला क्विकफिक्स बुकिंग संदर्भ कोड प्रविष्ट करा.",
      keywords: [
        "मोबाईल दुरुस्ती ट्रॅकिंग",
        "फोन दुरुस्ती स्टेटस",
        "क्विकफिक्स ट्रॅकिंग",
      ],
    },
  },
  reviews: {
    en: {
      title: "Customer Reviews & Ratings | QuickFixMobile.in Pune",
      description:
        "Verified customer reviews and ratings for QuickFix doorstep mobile repair services across Pune. Read real feedback and share your experience.",
      keywords: [
        "quickfix reviews",
        "mobile repair reviews pune",
        "phone repair ratings",
        "customer feedback pune",
        "doorstep repair reviews",
      ],
    },
    hi: {
      title: "ग्राहक समीक्षाएं एवं रेटिंग्स | QuickFixMobile.in पुणे",
      description:
        "पुणे में क्विकफिक्स डोरस्टेप मोबाइल रिपेयर सेवा के लिए सत्यापित ग्राहकों की समीक्षाएं और रेटिंग्स पढ़ें व अपना अनुभव साझा करें।",
      keywords: [
        "क्विकफिक्स समीक्षाएं",
        "मोबाइल रिपेयर रेटिंग",
        "ग्राहक फीडबैक",
      ],
    },
    mr: {
      title: "ग्राहक अभिप्राय आणि रेटिंग्ज | QuickFixMobile.in पुणे",
      description:
        "पुण्यातील क्विकफिक्स डोअरस्टेप मोबाईल दुरुस्ती सेवेसाठी पडताळलेले ग्राहक अभिप्राय आणि रेटिंग्ज वाचा व आपला अनुभव नोंदवा.",
      keywords: [
        "क्विकफिक्स रिव्ह्यू",
        "मोबाईल दुरुस्ती रेटिंग",
        "ग्राहक अभिप्राय",
      ],
    },
  },
  diagnostics: {
    en: {
      title:
        "Phone Symptom Diagnostics & Emergency Mobile Repair Guide | QuickFixMobile.in Pune",
      description:
        "Diagnose your smartphone issue in 60 seconds: OnePlus/Samsung green line screen fix, Pune monsoon water damage rescue, dead phone recovery, swollen battery, or charging port repair with doorstep pickup.",
      keywords: [
        "green line on phone screen repair pune",
        "water damaged phone repair pune",
        "phone not turning on fix pune",
        "mobile symptom diagnosis pune",
        "oneplus green line repair pune",
        "swollen battery replacement pune",
        "emergency mobile repair pune",
      ],
    },
    hi: {
      title:
        "मोबाइल समस्या डायग्नोस्टिक्स और इमरजेंसी रिपेयर गाइड | QuickFixMobile.in पुणे",
      description:
        "60 सेकंड में अपने फोन की समस्या पहचानें: स्क्रीन पर ग्रीन लाइन, पानी में भीगा फोन (वाटर डैमेज), डेड फोन, फूली हुई बैटरी या चार्जिंग समस्या का पुणे में डोरस्टेप समाधान।",
      keywords: [
        "फोन स्क्रीन ग्रीन लाइन रिपेयर पुणे",
        "वाटर डैमेज मोबाइल रिपेयर पुणे",
        "डेड फोन रिपेयर पुणे",
        "मोबाइल डायग्नोस्टिक्स पुणे",
      ],
    },
    mr: {
      title:
        "मोबाईल समस्या निदान आणि तात्काळ दुरुस्ती मार्गदर्शक | QuickFixMobile.in पुणे",
      description:
        "६० सेकंदात तुमच्या फोनची समस्या ओळखा: स्क्रीनवरील ग्रीन लाईन, पाण्यात पडलेला फोन (वॉटर डॅमेज), बंद पडलेला फोन किंवा फुगलेली बॅटरी दुरुस्तीसाठी पुण्यात डोअरस्टेप पिकअप.",
      keywords: [
        "मोबाईल ग्रीन लाईन दुरुस्ती पुणे",
        "वॉटर डॅमेज फोन रिपेअर पुणे",
        "बंद पडलेला मोबाईल दुरुस्ती पुणे",
      ],
    },
  },
  faq: {
    en: {
      title:
        "FAQs, 90-Day Warranty & Zero-Passcode Privacy Policy | QuickFixMobile.in Pune",
      description:
        "Answers to common questions about QuickFixMobile.in Pune doorstep pickup, 100% data privacy (zero passcode required), 90-day replacement warranty claims, No Fix No Fee guarantee, and PCMC/Pune pincode coverage.",
      keywords: [
        "quickfix pune faq",
        "mobile repair warranty pune",
        "doorstep phone repair data safety",
        "no fix no fee mobile repair pune",
        "phone repair without password pune",
      ],
    },
    hi: {
      title:
        "अक्सर पूछे जाने वाले प्रश्न (FAQ), 90-दिन की वारंटी व डेटा सुरक्षा | QuickFixMobile.in पुणे",
      description:
        "पुणे में QuickFixMobile.in डोरस्टेप पिकअप, 100% डेटा गोपनीयता (बिना पासवर्ड रिपेयर), 90 दिनों की वारंटी और नो फिक्स नो फीस गारंटी से जुड़े सभी सवालों के जवाब।",
      keywords: [
        "मोबाइल रिपेयर वारंटी पुणे",
        "डोरस्टेप रिपेयर सवाल जवाब",
        "बिना पासवर्ड मोबाइल रिपेयर",
      ],
    },
    mr: {
      title:
        "नेहमी विचारले जाणारे प्रश्न (FAQ), ९० दिवसांची वॉरंटी आणि डेटा सुरक्षा | QuickFixMobile.in पुणे",
      description:
        "पुण्यात QuickFixMobile.in डोअरस्टेप पिकअप, १००% डेटा गोपनीयता (पासवर्डशिवाय दुरुस्ती), ९० दिवसांची वॉरंटी आणि नो फिक्स नो फी हमीबद्दल संपूर्ण माहिती.",
      keywords: [
        "मोबाईल दुरुस्ती वॉरंटी पुणे",
        "डोअरस्टेप मोबाईल रिपेअर प्रश्न",
        "डेटा सुरक्षितता मोबाईल रिपेअर",
      ],
    },
  },
};

export function getDefaultOgBanner(locale?: string): string {
  void locale;
  return siteConfig.defaultOgImage;
}

const OG_LOCALE_MAP: Record<SupportedLocale, string> = {
  en: "en_IN",
  hi: "hi_IN",
  mr: "mr_IN",
};

interface BuildMetadataOptions {
  title: string;
  description: string;
  keywords?: string[];
  locale: string;
  path?: string;
  image?: string;
  useSegmentOgImage?: boolean;
  includeLanguageAlternates?: boolean;
  overrides?: Partial<Metadata>;
}

function buildBaseMetadata({
  title,
  description,
  keywords = [],
  locale,
  path = "",
  image,
  useSegmentOgImage = false,
  includeLanguageAlternates = true,
  overrides = {},
}: BuildMetadataOptions): Metadata {
  const safeLocale = normalizeLocale(locale);
  const siteUrl = getSiteUrl();
  const rawPath = path ? (path.startsWith("/") ? path : `/${path}`) : "";
  const cleanPath = rawPath === "/" ? "" : rawPath;
  const currentUrl = `${siteUrl}/${safeLocale}${cleanPath}`;
  const hasExplicitCustomImage = Boolean(
    image && image.trim() && !image.includes("/opengraph-image")
  );
  const omitAutoImages = useSegmentOgImage && !hasExplicitCustomImage;
  const imageUrl = resolveAbsoluteUrl(
    hasExplicitCustomImage ? image : undefined,
    siteConfig.defaultOgImage
  );

  const {
    openGraph: ogOverrides,
    twitter: twitterOverrides,
    robots: robotsOverrides,
    alternates: alternatesOverrides,
    ...restOverrides
  } = overrides;

  const languages = includeLanguageAlternates
    ? {
        en: `${siteUrl}/en${cleanPath}`,
        hi: `${siteUrl}/hi${cleanPath}`,
        mr: `${siteUrl}/mr${cleanPath}`,
        "x-default": `${siteUrl}/en${cleanPath}`,
      }
    : undefined;

  return {
    title,
    description,
    keywords,
    metadataBase: new URL(siteUrl),
    alternates: {
      canonical: currentUrl,
      ...(languages ? { languages } : {}),
      ...alternatesOverrides,
    },
    openGraph: {
      title,
      description,
      url: currentUrl,
      siteName: siteConfig.name,
      ...(omitAutoImages
        ? {}
        : {
            images: [
              {
                url: imageUrl,
                alt: `${title} | ${siteConfig.name}`,
              },
            ],
          }),
      locale: OG_LOCALE_MAP[safeLocale],
      type: "website",
      ...ogOverrides,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(omitAutoImages ? {} : { images: [imageUrl] }),
      ...twitterOverrides,
    },
    robots:
      robotsOverrides ??
      ({
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-video-preview": -1,
          "max-image-preview": "large",
          "max-snippet": -1,
        },
      } satisfies Metadata["robots"]),
    ...restOverrides,
  };
}

export interface SeoOptions {
  page: SeoPageKey;
  locale: string;
  path?: string;
  overrides?: Partial<Metadata>;
}

export function getSeoMetadata({
  page,
  locale,
  path = "",
  overrides = {},
}: SeoOptions): Metadata {
  const safeLocale = normalizeLocale(locale);
  const entry = seoDictionaries[page][safeLocale];

  return buildBaseMetadata({
    title: entry.title,
    description: entry.description,
    keywords: entry.keywords,
    locale: safeLocale,
    path,
    useSegmentOgImage: page === "landing",
    overrides,
  });
}

export interface CustomSeoOptions {
  title: string;
  description: string;
  keywords?: string[];
  locale: string;
  path: string;
  image?: string;
  useSegmentOgImage?: boolean;
  includeLanguageAlternates?: boolean;
  overrides?: Partial<Metadata>;
}

export function getCustomSeoMetadata({
  title,
  description,
  keywords = [],
  locale,
  path,
  image,
  useSegmentOgImage = false,
  includeLanguageAlternates = true,
  overrides = {},
}: CustomSeoOptions): Metadata {
  return buildBaseMetadata({
    title,
    description,
    keywords,
    locale,
    path,
    image,
    useSegmentOgImage,
    includeLanguageAlternates,
    overrides,
  });
}

export function getServiceSeoMetadata({
  serviceName,
  startingPrice,
  turnaroundMinutes = 30,
  locale = "en",
  slug,
  image,
}: {
  serviceName: string;
  startingPrice: number;
  turnaroundMinutes?: number;
  locale?: string;
  slug: string;
  image?: string;
}): Metadata {
  const safeLocale = normalizeLocale(locale);

  const titles = {
    en: `${serviceName} in Pune | Doorstep in ${turnaroundMinutes} Mins | ${siteConfig.brandTitle}`,
    hi: `${serviceName} पुणे | ${turnaroundMinutes} मिनट में डोरस्टेप रिपेयर | ${siteConfig.brandTitle}`,
    mr: `${serviceName} पुणे | ${turnaroundMinutes} मिनिटांत डोअरस्टेप दुरुस्ती | ${siteConfig.brandTitle}`,
  };

  const descriptions = {
    en: `Certified doorstep pickup & ${serviceName.toLowerCase()} in Pune starting from ₹${startingPrice}. Repaired in our central Pune lab with genuine OEM parts, same-day doorstep return, and 90-day warranty.`,
    hi: `पुणे में ₹${startingPrice} से प्रमाणित डोरस्टेप पिकअप और ${serviceName.toLowerCase()}। 100% असली पार्ट्स, 90 दिनों की वारंटी और उसी दिन डिलीवरी।`,
    mr: `पुण्यात ₹${startingPrice} पासून अस्सल स्पेअर पार्ट्ससह डोअरस्टेप पिकअप आणि ${serviceName.toLowerCase()}. मध्यवर्ती लॅब दुरुस्ती आणि ९० दिवसांची वॉरंटी.`,
  };

  return getCustomSeoMetadata({
    title: titles[safeLocale],
    description: descriptions[safeLocale],
    keywords: [
      `${serviceName.toLowerCase()} pune`,
      `doorstep ${serviceName.toLowerCase()}`,
      "mobile repair pune",
      "phone service sadashiv peth",
    ],
    locale: safeLocale,
    path: `/services/${slug}`,
    image,
  });
}

export function getBrandSeoMetadata({
  brandName,
  locale = "en",
  slug,
  image,
}: {
  brandName: string;
  locale?: string;
  slug: string;
  image?: string;
}): Metadata {
  const safeLocale = normalizeLocale(locale);

  const titles = {
    en: `${brandName} Phone Repair Pune | Doorstep Service & OEM Parts | ${siteConfig.brandTitle}`,
    hi: `${brandName} फोन रिपेयर पुणे | डोरस्टेप सर्विस व असली पार्ट्स | ${siteConfig.brandTitle}`,
    mr: `${brandName} मोबाईल दुरुस्ती पुणे | डोअरस्टेप सेवा व अस्सल पार्ट्स | ${siteConfig.brandTitle}`,
  };

  const descriptions = {
    en: `Expert doorstep pickup and certified lab repairs for ${brandName} smartphones across Pune. Screen, battery, and camera replacements with OEM-grade parts and 90-day warranty.`,
    hi: `पुणे में ${brandName} स्मार्टफोन के लिए विश्वसनीय डोरस्टेप पिकअप और लैब रिपेयर। OEM पार्ट्स और 90 दिनों की वारंटी।`,
    mr: `पुण्यात ${brandName} फोनसाठी जलद डोअरस्टेप पिकअप आणि लॅब दुरुस्ती. OEM पार्ट्स, ९० दिवसांची वॉरंटी आणि डेटा सुरक्षितता.`,
  };

  return getCustomSeoMetadata({
    title: titles[safeLocale],
    description: descriptions[safeLocale],
    keywords: [
      `${brandName.toLowerCase()} repair pune`,
      `${brandName.toLowerCase()} screen replacement`,
      `doorstep ${brandName.toLowerCase()} service pune`,
    ],
    locale: safeLocale,
    path: `/brands/${slug}`,
    image,
  });
}

export function getLocationSeoMetadata({
  localityName,
  zoneName,
  dispatchTime = "30 Mins",
  locale = "en",
  slug,
  image,
}: {
  localityName: string;
  zoneName?: string;
  dispatchTime?: string;
  locale?: string;
  slug: string;
  image?: string;
}): Metadata {
  const safeLocale = normalizeLocale(locale);
  const zoneInfo = zoneName ? ` (${zoneName} Zone)` : "";

  const titles = {
    en: `Doorstep Mobile Repair in ${localityName}, Pune | ${dispatchTime} Pickup | ${siteConfig.brandTitle}`,
    hi: `${localityName}, पुणे में डोरस्टेप मोबाइल पिकअप व रिपेयर | ${dispatchTime} में पिकअप | ${siteConfig.brandTitle}`,
    mr: `${localityName}, पुणे येथे डोअरस्टेप मोबाईल दुरुस्ती | ${dispatchTime} पिकअप | ${siteConfig.brandTitle}`,
  };

  const descriptions = {
    en: `Need fast smartphone repair in ${localityName}, Pune${zoneInfo}? Choose doorstep mobile pickup (${dispatchTime} dispatch) or drop off your device at our Sadashiv Peth lab for a free inspection with a 90-day warranty.`,
    hi: `${localityName}, पुणे में मोबाइल पिकअप या सदाशिव पेठ लैब में मुफ्त जांच चुनें। ${dispatchTime} में पिकअप और 90 दिनों की वारंटी।`,
    mr: `${localityName}, पुणे येथे मोबाईल पिकअप किंवा सदाशिव पेठ लॅबमध्ये मोफत तपासणी निवडा. ${dispatchTime} मध्ये पिकअप आणि ९० दिवसांची वॉरंटी.`,
  };

  return getCustomSeoMetadata({
    title: titles[safeLocale],
    description: descriptions[safeLocale],
    keywords: [
      `mobile repair ${localityName.toLowerCase()} pune`,
      `phone screen repair ${localityName.toLowerCase()}`,
      `doorstep phone service ${localityName.toLowerCase()}`,
    ],
    locale: safeLocale,
    path: `/locations/${slug}`,
    image: image && !image.includes("/opengraph-image") ? image : undefined,
    useSegmentOgImage: true,
  });
}

export function getModelSeoMetadata({
  brandName,
  modelName,
  brandSlug,
  modelSlug,
  locale = "en",
  image,
  startingPrice = 699,
}: {
  brandName: string;
  modelName: string;
  brandSlug: string;
  modelSlug: string;
  locale?: string;
  image?: string;
  startingPrice?: number;
}): Metadata {
  const safeLocale = normalizeLocale(locale);

  const titles = {
    en: `${modelName} Repair in Pune | Doorstep Pickup from ₹${startingPrice} | ${siteConfig.brandTitle}`,
    hi: `${modelName} रिपेयर पुणे | डोरस्टेप पिकअप ₹${startingPrice} से | ${siteConfig.brandTitle}`,
    mr: `${modelName} दुरुस्ती पुणे | डोअरस्टेप पिकअप ₹${startingPrice} पासून | ${siteConfig.brandTitle}`,
  };

  const descriptions = {
    en: `Professional repair for ${modelName} in Pune. Convenient doorstep pickup, certified lab repair with genuine OEM parts, and safe same-day return with 90-day warranty.`,
    hi: `पुणे में ${modelName} के लिए प्रमाणित रिपेयर। डोरस्टेप पिकअप, लैब में असली पार्ट्स के साथ मरम्मत और 90 दिनों की वारंटी।`,
    mr: `पुण्यात ${modelName} साठी प्रमाणित दुरुस्ती. डोअरस्टेप पिकअप, अस्सल पार्ट्ससह लॅब दुरुस्ती आणि ९० दिवसांची हमी.`,
  };

  return getCustomSeoMetadata({
    title: titles[safeLocale],
    description: descriptions[safeLocale],
    keywords: [
      `${modelName.toLowerCase()} repair pune`,
      `${modelName.toLowerCase()} screen replacement`,
      `${brandName.toLowerCase()} repair pune`,
      `doorstep ${modelName.toLowerCase()} service`,
    ],
    locale: safeLocale,
    path: `/brands/${brandSlug}/${modelSlug}`,
    image,
  });
}

export function getServicesHubSeoMetadata({
  locale = "en",
}: {
  locale?: string;
}): Metadata {
  const safeLocale = normalizeLocale(locale);

  const titles = {
    en: `All Smartphone Repair Services in Pune | ${siteConfig.brandTitle}`,
    hi: `पुणे में सभी स्मार्टफोन रिपेयर सेवाएं | ${siteConfig.brandTitle}`,
    mr: `पुण्यातील सर्व स्मार्टफोन दुरुस्ती सेवा | ${siteConfig.brandTitle}`,
  };

  const descriptions = {
    en: "Browse all mobile repair services in Pune with doorstep pickup — screen replacement, battery swap, charging port, camera, motherboard & more. Transparent pricing, 90-day warranty.",
    hi: "पुणे में सभी डोरस्टेप मोबाइल रिपेयर सेवाएं — स्क्रीन, बैटरी, चार्जिंग पोर्ट, कैमरा, मदरबोर्ड। 90 दिनों की वारंटी।",
    mr: "पुण्यात सर्व डोअरस्टेप मोबाईल दुरुस्ती सेवा — स्क्रीन, बॅटरी, चार्जिंग पोर्ट, कॅमेरा, मदरबोर्ड. ९० दिवसांची वॉरंटी.",
  };

  return getCustomSeoMetadata({
    title: titles[safeLocale],
    description: descriptions[safeLocale],
    keywords: [
      "mobile repair services pune",
      "phone repair pune",
      "doorstep repair services",
    ],
    locale: safeLocale,
    path: "/services",
  });
}

export function getBrandsHubSeoMetadata({
  locale = "en",
}: {
  locale?: string;
}): Metadata {
  const safeLocale = normalizeLocale(locale);

  const titles = {
    en: `All Smartphone Brands We Repair in Pune | ${siteConfig.brandTitle}`,
    hi: `पुणे में सभी स्मार्टफोन ब्रांड रिपेयर | ${siteConfig.brandTitle}`,
    mr: `पुण्यात सर्व स्मार्टफोन ब्रँड दुरुस्ती | ${siteConfig.brandTitle}`,
  };

  const descriptions = {
    en: "We provide doorstep pickup and certified lab repair for Apple iPhone, Samsung Galaxy, OnePlus, Xiaomi, Google Pixel, Vivo, Oppo & more across Pune. OEM parts, 90-day warranty.",
    hi: "पुणे में Apple iPhone, Samsung Galaxy, OnePlus, Xiaomi और सभी प्रमुख ब्रांड के लिए डोरस्टेप पिकअप और लैब रिपेयर। OEM पार्ट्स, 90 दिनों की वारंटी।",
    mr: "पुण्यात Apple iPhone, Samsung Galaxy, OnePlus, Xiaomi आणि सर्व प्रमुख ब्रँडसाठी डोअरस्टेप पिकअप आणि लॅब दुरुस्ती. OEM पार्ट्स, ९० दिवसांची वॉरंटी.",
  };

  return getCustomSeoMetadata({
    title: titles[safeLocale],
    description: descriptions[safeLocale],
    keywords: [
      "smartphone brands repair pune",
      "iphone repair pune",
      "samsung repair pune",
    ],
    locale: safeLocale,
    path: "/brands",
  });
}

export function getLocationsHubSeoMetadata({
  locale = "en",
}: {
  locale?: string;
}): Metadata {
  const safeLocale = normalizeLocale(locale);

  const titles = {
    en: `Pune Mobile Repair Service Areas & Doorstep Coverage | ${siteConfig.brandTitle}`,
    hi: `पुणे में मोबाइल रिपेयर सेवा क्षेत्र व डोरस्टेप कवरेज | ${siteConfig.brandTitle}`,
    mr: `पुण्यातील मोबाईल दुरुस्ती सेवा परिसर आणि डोअरस्टेप कव्हरेज | ${siteConfig.brandTitle}`,
  };

  const descriptions = {
    en: "Free doorstep mobile pickup across 15 areas within 2km of Sadashiv Peth, nominal-fee mobile pickup across Pune & PCMC, and free device drop-off inspection at our Sadashiv Peth lab with a 90-day warranty.",
    hi: "सदाशिव पेठ के 2 किमी दायरे के 15 इलाकों में मुफ्त डोरस्टेप मोबाइल पिकअप, अन्य पुणे क्षेत्रों में मामूली पिकअप शुल्क और सदाशिव पेठ शॉप पर मुफ्त जांच।",
    mr: "सदाशिव पेठेच्या २ किमी परिसरातील १५ भागांत मोफत डोअरस्टेप मोबाईल पिकअप, इतर पुणे भागांत नाममात्र पिकअप आणि सदाशिव पेठ शॉपमध्ये मोफत तपासणी.",
  };

  return getCustomSeoMetadata({
    title: titles[safeLocale],
    description: descriptions[safeLocale],
    keywords: [
      "mobile repair pune locations",
      "phone repair service areas pune",
      "doorstep phone repair pune",
      "kothrud mobile repair",
      "baner mobile repair",
      "wakad mobile repair",
      "hadapsar mobile repair",
      "viman nagar mobile repair",
    ],
    locale: safeLocale,
    path: "/locations",
  });
}

export function getBlogHubSeoMetadata({
  locale = "en",
}: {
  locale?: string;
}): Metadata {
  const safeLocale = normalizeLocale(locale);

  const titles = {
    en: `Smartphone Repair Guides, Battery & Screen Tips | ${siteConfig.brandTitle}`,
    hi: `स्मार्टफोन रिपेयर गाइड, बैटरी और स्क्रीन टिप्स | ${siteConfig.brandTitle}`,
    mr: `स्मार्टफोन रिपेअर मार्गदर्शक, बॅटरी आणि स्क्रीन टिप्स | ${siteConfig.brandTitle}`,
  };

  const descriptions = {
    en: "Expert smartphone repair tutorials, lithium battery health guides, OLED screen replacement comparisons, and water damage first aid from Pune's leading doorstep technicians.",
    hi: "पुणे के प्रमाणित तकनीशियनों द्वारा स्मार्टफोन रिपेयर गाइड, बैटरी हेल्थ टिप्स, OLED स्क्रीन जानकारी और वाटर डैमेज से बचाव के उपाय।",
    mr: "पुण्यातील प्रमाणित तंत्रज्ञांकडून स्मार्टफोन दुरुस्ती मार्गदर्शक, बॅटरी आरोग्य टिप्स, OLED स्क्रीन माहिती आणि पाण्यापासून बचावाचे उपाय.",
  };

  return getCustomSeoMetadata({
    title: titles[safeLocale],
    description: descriptions[safeLocale],
    keywords: [
      "smartphone repair guide pune",
      "mobile battery health tips",
      "oled screen replacement guide",
      "water damaged phone rescue",
    ],
    locale: safeLocale,
    path: "/blogs",
  });
}

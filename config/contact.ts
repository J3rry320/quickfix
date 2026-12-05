/**
 * Centralized Contact, Business, Social, and Service Area Configuration for QuickFixMobile.in
 * Hub Location: Sadashiv Peth, Pune
 */

export const contactConfig = {
  ownerName: "Samadhan Patil",
  brand: "Quick Fix",
  legalName: "Quick Fix Mobile Solutions",
  domain: "quickfixmobile.in",
  tagline: "Doorstep Mobile Repair in Pune",

  phone: {
    display: "+91 83086 86454",
    value: "+918308686454",
    clean: "918308686454",
    tenDigit: "8308686454",
    emergency: "+91 83086 86454",
  },

  email: "khairnars12@gmail.com",
  supportEmail: "support@quickfixmobile.in",

  address: {
    shop: "Shop No. 3, Purva Plaza",
    locality: "Sadashiv Peth",
    city: "Pune",
    state: "Maharashtra",
    pincode: "411030",
    country: "India",
    countryCode: "IN",
    full: "Shop No. 3, Purva Plaza, Sadashiv Peth, Pune, Maharashtra - 411030",
    short: "Purva Plaza, Sadashiv Peth, Pune - 411030",
    landmark: "Near SP College",
  },

  hours: {
    display: "Mon - Sun: 9:00 AM - 9:00 PM",
    days: "Monday - Sunday",
    time: "9:00 AM - 9:00 PM",
    openingTime: "09:00 AM",
    closingTime: "09:00 PM",
    emergencySupport: "24/7 WhatsApp Booking Assistance",
  },

  whatsapp: {
    number: "918308686454",
    display: "+91 83086 86454",
    getDefaultUrl: (customMessage?: string) => {
      const text =
        customMessage ||
        "Hello QuickFix, I need mobile repair service in Pune.";
      return `https://wa.me/918308686454?text=${encodeURIComponent(text)}`;
    },
    getBookingUrl: (bookingRef: string) => {
      const text = `Hello QuickFix, my booking reference is ${bookingRef}. Please confirm technician arrival.`;
      return `https://wa.me/918308686454?text=${encodeURIComponent(text)}`;
    },
  },

  social: {
    whatsapp: {
      name: "WhatsApp",
      handle: "+91 83086 86454",
      url: "https://wa.me/918308686454",
    },
    instagram: {
      name: "Instagram",
      handle: "@quickfixpunemh12",
      url: "https://instagram.com/quickfixpunemh12",
    },
    facebook: {
      name: "Facebook",
      handle: "QuickFix Pune",
      url: "https://facebook.com/quickfixpune",
    },
    twitter: {
      name: "X (Twitter)",
      handle: "@quickfix_pune",
      url: "https://x.com/quickfix_pune",
    },
    youtube: {
      name: "YouTube",
      handle: "@quickfixpunemh12",
      url: "https://youtube.com/@quickfixpunemh12",
    },
    linkedin: {
      name: "LinkedIn",
      handle: "QuickFix Pune",
      url: "https://linkedin.com/company/quickfix-pune",
    },
    google: {
      name: "Google Business",
      handle: "QuickFix Sadashiv Peth",
      url: "https://maps.google.com/?q=Purva+Plaza+Sadashiv+Peth+Pune+411030",
    },
  },

  serviceAreas: {
    city: "Pune",
    state: "Maharashtra",
    hub: "Sadashiv Peth (Central Pune)",
    doorstepSla: "10-20 Mins in 2km Zone • 25-40 Mins Across Pune",
    coverageRadiusKm: 2,

    // 15 areas within 2km radius of Sadashiv Peth with 100% Free Doorstep Pickup
    freePickupAreas: [
      "Sadashiv Peth",
      "Navi Peth",
      "Narayan Peth",
      "Shaniwar Peth",
      "Budhwar Peth",
      "Shukrawar Peth",
      "Kasba Peth",
      "Deccan Gymkhana",
      "Erandwane",
      "Dattawadi",
      "Parvati Paytha",
      "Swargate",
      "Lokmanya Nagar",
      "Rajendra Nagar",
      "Mandai",
    ],

    // Popular Pune areas for quick pill displays (2km core areas prioritized)
    popular: [
      "Sadashiv Peth",
      "Navi Peth",
      "Narayan Peth",
      "Shaniwar Peth",
      "Deccan Gymkhana",
      "Erandwane",
      "Swargate",
      "Kasba Peth",
    ],

    // Complete list of Pune localities for booking wizards and address selectors
    all: [
      "Sadashiv Peth",
      "Navi Peth",
      "Narayan Peth",
      "Shaniwar Peth",
      "Budhwar Peth",
      "Shukrawar Peth",
      "Kasba Peth",
      "Mandai",
      "Deccan Gymkhana",
      "Erandwane",
      "Dattawadi",
      "Parvati Paytha",
      "Swargate",
      "Lokmanya Nagar",
      "Rajendra Nagar",
      "Shivajinagar",
      "FC Road",
      "Camp / MG Road",
      "Senapati Bapat Road",
      "Kothrud",
      "Karve Nagar",
      "Baner",
      "Balewadi",
      "Aundh",
      "Bavdhan",
      "Pashan",
      "Wakad",
      "Hinjawadi Phase 1-3",
      "Pimple Saudagar",
      "Viman Nagar",
      "Kalyani Nagar",
      "Kharadi",
      "Magarpatta City",
      "Hadapsar",
      "Dhanori",
      "Vishrantwadi",
      "Wagholi",
      "Bibwewadi",
      "Katraj",
      "Kondhwa",
      "Market Yard",
      "Dhankawadi",
      "Undri",
      "Pimpri",
      "Chinchwad",
      "Ravet",
      "Nigdi",
      "Akurdi",
      "Bhosari",
      "Other Pune Locality",
    ],

    // Categorized by zones for regional coverage displays and directory cards
    zones: [
      {
        id: "free-pickup-2km",
        name: "2km Free Pickup Zone (Sadashiv Peth Hub)",
        dispatchTime: "10-15 Mins",
        areas: [
          "Sadashiv Peth",
          "Navi Peth",
          "Narayan Peth",
          "Shaniwar Peth",
          "Budhwar Peth",
          "Shukrawar Peth",
          "Kasba Peth",
          "Mandai",
          "Deccan Gymkhana",
          "Erandwane",
          "Dattawadi",
          "Parvati Paytha",
          "Swargate",
          "Lokmanya Nagar",
          "Rajendra Nagar",
        ],
      },
      {
        id: "central-pune",
        name: "Central Pune",
        dispatchTime: "20-25 Mins",
        areas: [
          "Shivajinagar",
          "FC Road",
          "Camp / MG Road",
          "Senapati Bapat Road",
        ],
      },
      {
        id: "west-pune",
        name: "West Pune",
        dispatchTime: "25-35 Mins",
        areas: [
          "Kothrud",
          "Karve Nagar",
          "Baner",
          "Balewadi",
          "Aundh",
          "Bavdhan",
          "Pashan",
          "Wakad",
          "Hinjawadi Phase 1-3",
          "Pimple Saudagar",
        ],
      },
      {
        id: "east-pune",
        name: "East Pune",
        dispatchTime: "30-40 Mins",
        areas: [
          "Viman Nagar",
          "Kalyani Nagar",
          "Kharadi",
          "Magarpatta City",
          "Hadapsar",
          "Dhanori",
          "Vishrantwadi",
          "Wagholi",
        ],
      },
      {
        id: "south-pune",
        name: "South Pune",
        dispatchTime: "25-35 Mins",
        areas: [
          "Bibwewadi",
          "Katraj",
          "Kondhwa",
          "Market Yard",
          "Dhankawadi",
          "Undri",
        ],
      },
      {
        id: "pcmc-north",
        name: "PCMC / North",
        dispatchTime: "35-40 Mins",
        areas: ["Pimpri", "Chinchwad", "Ravet", "Nigdi", "Akurdi", "Bhosari"],
      },
    ],
  },

  guarantees: {
    turnaround: "30-Minute Express Lab Repair",
    warranty: "90-Day Warranty on Replacement Parts",
    parts: "100% Genuine OEM Quality Parts",
    pricing: "Transparent Pricing • Free Shop Inspection",
    doorstepTravel: "Free Pickup Within 2km of Sadashiv Peth • Nominal Mobile Pickup or Free Drop-Off Inspection for Rest of Pune",
  },

  mapUrl: "https://maps.google.com/?q=Purva+Plaza+Sadashiv+Peth+Pune+411030",
  mapEmbedUrl:
    "https://maps.google.com/maps?q=Purva+Plaza+Sadashiv+Peth+Pune+411030&t=&z=15&ie=UTF8&iwloc=&output=embed",
} as const;

export default contactConfig;

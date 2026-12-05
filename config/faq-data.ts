export interface CategorizedFaqItem {
  categoryKey: "pickup" | "privacy" | "warranty" | "pricing" | "coverage";
  category: string;
  question: string;
  answer: string;
}

export const FAQ_CATEGORY_LABELS: Record<
  "en" | "hi" | "mr",
  Record<"all" | "pickup" | "privacy" | "warranty" | "pricing" | "coverage", string>
> = {
  en: {
    all: "All Questions",
    pickup: "Doorstep Pickup & SLA",
    privacy: "Data Privacy & Security",
    warranty: "90-Day Warranty & Parts",
    pricing: "Pricing & Payment",
    coverage: "Pune & PCMC Coverage",
  },
  hi: {
    all: "सभी प्रश्न",
    pickup: "डोरस्टेप पिकअप और समय",
    privacy: "डेटा गोपनीयता और सुरक्षा",
    warranty: "90-दिन की वारंटी और पार्ट्स",
    pricing: "मूल्य और भुगतान",
    coverage: "पुणे और PCMC कवरेज",
  },
  mr: {
    all: "सर्व प्रश्न",
    pickup: "डोअरस्टेप पिकअप आणि वेळ",
    privacy: "डेटा गोपनीयता आणि सुरक्षा",
    warranty: "९० दिवसांची वॉरंटी आणि पार्ट्स",
    pricing: "दर आणि पेमेंट",
    coverage: "पुणे आणि PCMC कव्हरेज",
  },
};

const FAQ_ITEMS_BY_LOCALE: Record<"en" | "hi" | "mr", CategorizedFaqItem[]> = {
  en: [
    {
      categoryKey: "pickup",
      category: "Doorstep Pickup & SLA",
      question: "Do you repair the phone at my doorstep or pick it up for lab repair?",
      answer:
        "A verified QuickFix dispatch technician arrives at your doorstep (home, hostel, or office gate) within 15 to 40 minutes anywhere in Pune. After logging your phone's physical condition and IMEI on an official handover receipt, your device is sealed inside an anti-static tamper-evident pouch and taken to our central ESD-safe cleanroom lab at Purva Plaza, Sadashiv Peth. Once repaired with calibrated machinery, it is delivered back to your doorstep the very same day.",
    },
    {
      categoryKey: "pickup",
      category: "Doorstep Pickup & SLA",
      question: "Why is central lab repair safer than repairing a phone on a kitchen table at home?",
      answer:
        "Modern smartphones (iPhone 13–16, Samsung S-series, OnePlus curved AMOLEDs) have tightly sealed waterproof adhesives, fragile OLED flex ribbons, and micro-BGA logic boards. Opening them in an ungrounded home environment without ESD protection, dust filters, or thermal heating plates risks static shock and dust under camera sensors. Our Sadashiv Peth lab combines the convenience of doorstep pickup with factory-grade cleanroom precision.",
    },
    {
      categoryKey: "pickup",
      category: "Doorstep Pickup & SLA",
      question: "How long does the entire pickup, repair, and return process take in Pune?",
      answer:
        "Technician pickup takes 15–40 minutes depending on your Pune zone. Actual lab repair for screens, batteries, and charging ports takes 25–45 minutes. Total door-to-door turnaround is typically 2 to 4 hours on the same day.",
    },
    {
      categoryKey: "pickup",
      category: "Doorstep Pickup & SLA",
      question: "How do I track my smartphone while it is in transit and at the lab?",
      answer:
        "Every booking generates a unique QuickFix Reference Code (e.g., QF-XXXXXX). You can enter this code anytime on our Live Track Repair page (/track) to monitor pickup confirmation, lab technician assignment, quality check completion, and return dispatch.",
    },
    {
      categoryKey: "privacy",
      category: "Data Privacy & Security",
      question: "Do I have to share my lock-screen PIN, pattern, or password?",
      answer:
        "Never. We strictly enforce a 100% Zero-Passcode Policy. Our technicians never ask for your lock-screen password, nor do we ever wipe or reset your phone. Hardware calibration is verified using external diagnostic current meters and lock-screen emergency dialer/camera checks, and you personally unlock and test all features when the phone is returned to you.",
    },
    {
      categoryKey: "privacy",
      category: "Data Privacy & Security",
      question: "Will my photos, WhatsApp chats, or banking apps be erased during repair?",
      answer:
        "No. Unlike authorized service centers that mandate a full factory reset before touching your device, QuickFix preserves 100% of your onboard data, photos, WhatsApp history, and banking apps.",
    },
    {
      categoryKey: "privacy",
      category: "Data Privacy & Security",
      question: "How is my SIM card and memory card handled during doorstep pickup?",
      answer:
        "Our pickup technician asks you to remove your SIM card and microSD card at your doorstep before sealing the phone in the tamper-evident security bag, ensuring your phone number and OTPs stay with you at all times.",
    },
    {
      categoryKey: "warranty",
      category: "90-Day Warranty & Parts",
      question: "What does the 90-day replacement warranty cover?",
      answer:
        "Our 90-day warranty covers any manufacturing defect, touch dead-zones, abnormal display flickering, or battery health/charging faults in the component we replaced. If a replaced part exhibits a defect within 90 days, we pick up the device and replace the component free of charge.",
    },
    {
      categoryKey: "warranty",
      category: "90-Day Warranty & Parts",
      question: "What is NOT covered under the 90-day warranty?",
      answer:
        "Physical drops, new cracks, pressure damage on the OLED panel, or subsequent water/liquid exposure after delivery are not covered under warranty. However, existing customers receive priority discounted support if accidental damage happens again.",
    },
    {
      categoryKey: "warranty",
      category: "90-Day Warranty & Parts",
      question: "How do I claim my 90-day warranty in Pune?",
      answer:
        "Simply call or WhatsApp our Pune support desk (+91 83086 86454) with your digital invoice or Booking Reference Code. We arrange free doorstep warranty pickup across Pune with zero visit charges.",
    },
    {
      categoryKey: "warranty",
      category: "90-Day Warranty & Parts",
      question: "Are your replacement screens and batteries genuine OEM grade?",
      answer:
        "Yes. We source factory-tested OEM-grade displays and high-density lithium-ion cells that match original refresh rates (120Hz/ProMotion), peak brightness, touch sampling, and thermal safety cutoffs.",
    },
    {
      categoryKey: "pricing",
      category: "Pricing & Payment",
      question: "What does your 'No Fix, No Fee' guarantee mean?",
      answer:
        "If your smartphone has severe motherboard or liquid damage and our Sadashiv Peth master technicians determine it cannot be reliably repaired, we return your device with ₹0 repair or diagnostic charges.",
    },
    {
      categoryKey: "pricing",
      category: "Pricing & Payment",
      question: "Are there any extra charges for doorstep pickup and delivery in Pune?",
      answer:
        "Doorstep pickup and same-day return delivery are completely free (₹0 pickup fee) across the 15 areas inside the 2km radius of our Sadashiv Peth center (Sadashiv Peth, Navi Peth, Narayan Peth, Shaniwar Peth, Budhwar Peth, Shukrawar Peth, Kasba Peth, Deccan Gymkhana, Erandwane, Dattawadi, Parvati Paytha, Swargate, Lokmanya Nagar, Rajendra Nagar, and Mandai). For other Pune areas, we charge a nominal doorstep pickup fee for mobile phones (confirmed on call), or you can drop off your device at our Sadashiv Peth shop for a free inspection.",
    },
    {
      categoryKey: "pricing",
      category: "Pricing & Payment",
      question: "When and how do I pay for the repair?",
      answer:
        "You pay ₹0 upfront when booking. Payment is collected only AFTER your repaired phone is delivered back to your doorstep (or handed over at our shop) and you have personally tested the screen, touch, battery, and cameras. We accept UPI (GPay, PhonePe, Paytm), Credit/Debit cards, and Cash.",
    },
    {
      categoryKey: "pricing",
      category: "Pricing & Payment",
      question: "Do you provide GST invoices and corporate bulk repair discounts?",
      answer:
        "Yes! We provide 100% compliant GST tax invoices for business expenses and offer volume discounts of 15% to 25% for corporate fleets, IT companies, and bulk device repairs.",
    },
    {
      categoryKey: "coverage",
      category: "Pune & PCMC Coverage",
      question: "Which areas in Pune qualify for free doorstep pickup, and what about other areas?",
      answer:
        "We provide free doorstep pickup in 15 areas within a 2km radius of our Sadashiv Peth shop: Sadashiv Peth, Navi Peth, Narayan Peth, Shaniwar Peth, Budhwar Peth, Shukrawar Peth, Kasba Peth, Deccan Gymkhana, Erandwane, Dattawadi, Parvati Paytha, Swargate, Lokmanya Nagar, Rajendra Nagar, and Mandai. For all other areas across Pune & PCMC (such as Kothrud, Baner, Wakad, Hinjawadi, Viman Nagar, Kharadi, Hadapsar, Katraj, and Pimpri-Chinchwad), we offer doorstep mobile pickup for a nominal pickup charge or you can drop off your device at our Sadashiv Peth center for a free inspection.",
    },
    {
      categoryKey: "coverage",
      category: "Pune & PCMC Coverage",
      question: "Can I drop off my device at your Sadashiv Peth shop for a free inspection first?",
      answer:
        "Absolutely. You can drop off your device at Shop No. 3, Purva Plaza, Near SP College, Sadashiv Peth, Pune - 411030 between 9:00 AM and 9:00 PM (Monday to Sunday) for a free diagnostic inspection. Our technician will examine the device and discuss the next repairs and exact cost with you before proceeding.",
    },
    {
      categoryKey: "coverage",
      category: "Pune & PCMC Coverage",
      question: "Can your technician pick up my phone from my IT Park office gate in Hinjawadi, Kharadi, or Magarpatta?",
      answer:
        "Yes! Over 40% of our daily pickups happen at IT park reception gates in Hinjawadi Phase 1–3, EON IT Park / World Trade Center Kharadi, Cybercity Magarpatta, Commerzone Yerawada, and Balewadi High Street. We pick up during your work hours and deliver back before you leave office.",
    },
  ],
  hi: [
    {
      categoryKey: "pickup",
      category: "डोरस्टेप पिकअप और समय",
      question: "क्या आप मेरे घर पर ही फोन रिपेयर करते हैं या लैब में ले जाते हैं?",
      answer:
        "हमारा प्रमाणित QuickFix तकनीशियन पुणे में कहीं भी आपके घर या ऑफिस पर 15 से 40 मिनट में पहुंचता है। फोन की स्थिति और IMEI दर्ज कर आधिकारिक रसीद देने के बाद, फोन को एंटी-स्टैटिक सुरक्षा बैग में सील कर हमारे सदाशिव पेठ स्थित ESD-सुरक्षित क्लीनरूम लैब में लाया जाता है। आधुनिक मशीनों से रिपेयर के बाद उसी दिन आपके घर वापस डिलीवर किया जाता है।",
    },
    {
      categoryKey: "pickup",
      category: "डोरस्टेप पिकअप और समय",
      question: "घर की टेबल पर रिपेयर की तुलना में सेंट्रल क्लीनरूम लैब रिपेयर अधिक सुरक्षित क्यों है?",
      answer:
        "आधुनिक स्मार्टफोन (iPhone 13–16, Samsung S-सीरीज, OnePlus कर्व्ड AMOLED) में वाटरप्रूफ सील, नाजुक OLED फ्लेक्स और माइक्रो-BGA बोर्ड होते हैं। बिना ESD सुरक्षा और डस्ट-फ्री मशीनों के घर पर फोन खोलने से स्टैटिक शॉक और कैमरे में धूल जाने का खतरा रहता है। हमारी सदाशिव पेठ लैब डोरस्टेप पिकअप की सुविधा और फैक्ट्री-ग्रेड सटीकता दोनों देती है।",
    },
    {
      categoryKey: "pickup",
      category: "डोरस्टेप पिकअप और समय",
      question: "पुणे में पिकअप, रिपेयर और वापसी डिलीवरी में कुल कितना समय लगता है?",
      answer:
        "आपके पुणे ज़ोन के अनुसार पिकअप में 15–40 मिनट लगते हैं। लैब में स्क्रीन, बैटरी और चार्जिंग पोर्ट रिपेयर में 25–45 मिनट लगते हैं। कुल डोर-टू-डोर प्रक्रिया आमतौर पर उसी दिन 2 से 4 घंटे में पूरी हो जाती है।",
    },
    {
      categoryKey: "pickup",
      category: "डोरस्टेप पिकअप और समय",
      question: "मैं अपने फोन की रिपेयर स्थिति को लाइव कैसे ट्रैक कर सकता हूँ?",
      answer:
        "हर बुकिंग पर एक यूनिक रेफरेंस कोड (जैसे QF-XXXXXX) मिलता है। आप हमारे Track Repair पेज (/track) पर जाकर पिकअप, लैब डायग्नोसिस, क्वालिटी चेक और वापसी डिलीवरी की लाइव स्थिति देख सकते हैं।",
    },
    {
      categoryKey: "privacy",
      category: "डेटा गोपनीयता और सुरक्षा",
      question: "क्या मुझे अपने फोन का लॉक-स्क्रीन पासवर्ड या पिन साझा करना होगा?",
      answer:
        "कभी नहीं। हम 100% Zero-Passcode Policy का पालन करते हैं। हमारे तकनीशियन कभी भी आपका पासवर्ड या पिन नहीं मांगते और न ही फोन फॉर्मेट करते हैं। फोन वापस मिलने पर आप स्वयं अनलॉक करके टच, डिस्प्ले और कैमरा चेक करते हैं।",
    },
    {
      categoryKey: "privacy",
      category: "डेटा गोपनीयता और सुरक्षा",
      question: "क्या रिपेयर के दौरान मेरे फोटो, व्हाट्सएप चैट या बैंकिंग ऐप्स डिलीट हो जाएंगे?",
      answer:
        "बिल्कुल नहीं। ब्रांड सर्विस सेंटरों के विपरीत जो फोन को फैक्ट्री रीसेट कर देते हैं, QuickFix आपके सभी फोटो, कॉन्टैक्ट्स, व्हाट्सएप चैट और डेटा को 100% सुरक्षित रखता है।",
    },
    {
      categoryKey: "privacy",
      category: "डेटा गोपनीयता और सुरक्षा",
      question: "डोरस्टेप पिकअप के समय मेरे सिम कार्ड और मेमोरी कार्ड का क्या होता है?",
      answer:
        "पिकअप के समय हमारा तकनीशियन आपके सामने ही सिम कार्ड और मेमोरी कार्ड निकालकर आपको सौंप देता है, ताकि आपका नंबर और OTP हमेशा आपके पास रहें।",
    },
    {
      categoryKey: "warranty",
      category: "90-दिन की वारंटी और पार्ट्स",
      question: "90-दिन की रिप्लेसमेंट वारंटी में क्या-क्या शामिल है?",
      answer:
        "हमारी 90-दिन की वारंटी में हमारे द्वारा बदले गए पार्ट में किसी भी मैन्युफैक्चरिंग दोष, अपने आप टच न काम करने, डिस्प्ले फ्लिकरिंग या बैटरी समस्या को मुफ्त में बदला जाता है।",
    },
    {
      categoryKey: "warranty",
      category: "90-दिन की वारंटी और पार्ट्स",
      question: "90-दिन की वारंटी में क्या शामिल नहीं है?",
      answer:
        "डिलीवरी के बाद फोन दोबारा गिरने, स्क्रीन टूटने, दबाव पड़ने या पानी में भीगने पर वारंटी लागू नहीं होती। हालांकि, हमारे मौजूदा ग्राहकों को विशेष डिस्काउंट दिया जाता है।",
    },
    {
      categoryKey: "warranty",
      category: "90-दिन की वारंटी और पार्ट्स",
      question: "मैं पुणे में अपनी 90-दिन की वारंटी कैसे क्लेम कर सकता हूँ?",
      answer:
        "बस अपने डिजिटल बिल या बुकिंग रेफरेंस कोड के साथ हमारी पुणे हेल्पलाइन (+91 83086 86454) पर कॉल या व्हाट्सएप करें। हम ₹0 विजिट शुल्क पर मुफ्त डोरस्टेप वारंटी पिकअप प्रदान करते हैं।",
    },
    {
      categoryKey: "warranty",
      category: "90-दिन की वारंटी और पार्ट्स",
      question: "क्या आपके द्वारा लगाए गए स्क्रीन और बैटरी असली OEM ग्रेड के होते हैं?",
      answer:
        "हाँ। हम फैक्ट्री-टेस्टेड OEM-ग्रेड डिस्प्ले और उच्च क्षमता वाली बैटरी का ही उपयोग करते हैं जो ओरिजिनल रिफ्रेश रेट (120Hz), ब्राइटनेस और थर्मल सुरक्षा मानकों से मेल खाते हैं।",
    },
    {
      categoryKey: "pricing",
      category: "मूल्य और भुगतान",
      question: "'नो फिक्स, नो फी' (No Fix, No Fee) गारंटी का क्या मतलब है?",
      answer:
        "यदि आपके फोन के मदरबोर्ड में गंभीर खराबी है और हमारी सदाशिव पेठ लैब उसे ठीक नहीं कर पाती है, तो आपसे ₹0 रिपेयर शुल्क और ₹0 पिकअप शुल्क लिया जाता है।",
    },
    {
      categoryKey: "pricing",
      category: "मूल्य और भुगतान",
      question: "क्या पुणे में डोरस्टेप पिकअप और डिलीवरी का कोई अतिरिक्त शुल्क है?",
      answer:
        "सदाशिव पेठ शॉप के 2 किमी दायरे के 15 क्षेत्रों (सदाशिव पेठ, नवी पेठ, नारायण पेठ, शनिवार पेठ, बुधवार पेठ, शुक्रवार पेठ, कसबा पेठ, डेक्कन जिमखाना, एरंडवणे, दत्तवाडी, पर्वती पायथा, स्वारगेट, लोकमान्य नगर, राजेंद्र नगर और मंडई) में डोरस्टेप पिकअप और वापसी पूरी तरह मुफ्त (₹0) है। पुणे के अन्य क्षेत्रों में मोबाइल पिकअप के लिए मामूली शुल्क लागू होता है, या आप मुफ्त जांच के लिए सदाशिव पेठ शॉप पर डिवाइस ड्रॉप कर सकते हैं।",
    },
    {
      categoryKey: "pricing",
      category: "मूल्य और भुगतान",
      question: "मुझे रिपेयर का भुगतान कब और कैसे करना होता है?",
      answer:
        "बुकिंग के समय आपको ₹0 देना होता है। भुगतान तभी किया जाता है जब आपका रिपेयर किया हुआ फोन वापस मिल जाए और आप स्वयं उसे चलाकर संतुष्ट हो जाएं। हम UPI (GPay, PhonePe, Paytm), कार्ड और कैश स्वीकार करते हैं।",
    },
    {
      categoryKey: "pricing",
      category: "मूल्य और भुगतान",
      question: "क्या आप GST बिल और कॉर्पोरेट बल्क रिपेयर डिस्काउंट देते हैं?",
      answer:
        "हाँ! हम व्यवसायों के लिए 100% वैध GST टैक्स इनवॉइस प्रदान करते हैं और कॉर्पोरेट कंपनियों व बल्क रिपेयर पर 15% से 25% तक की विशेष छूट देते हैं।",
    },
    {
      categoryKey: "coverage",
      category: "पुणे और PCMC कवरेज",
      question: "पुणे के किन इलाकों में मुफ्त डोरस्टेप पिकअप मिलता है और अन्य क्षेत्रों के लिए क्या विकल्प हैं?",
      answer:
        "हम सदाशिव पेठ शॉप के 2 किमी दायरे के 15 क्षेत्रों (सदाशिव पेठ, नवी पेठ, नारायण पेठ, शनिवार पेठ, बुधवार पेठ, शुक्रवार पेठ, कसबा पेठ, डेक्कन जिमखाना, एरंडवणे, दत्तवाडी, पर्वती पायथा, स्वारगेट, लोकमान्य नगर, राजेंद्र नगर और मंडई) में मुफ्त डोरस्टेप पिकअप देते हैं। पुणे और PCMC के अन्य सभी इलाकों (जैसे कोथरुड, बाणेर, वाकड, हिंजवडी, विमान नगर, खराडी, हडपसर, कात्रज आदि) के लिए मामूली शुल्क पर मोबाइल डोरस्टेप पिकअप या सदाशिव पेठ शॉप पर मुफ्त ड्रॉप-ऑफ जांच उपलब्ध है।",
    },
    {
      categoryKey: "coverage",
      category: "पुणे और PCMC कवरेज",
      question: "क्या मैं मुफ्त जांच (Free Inspection) के लिए सीधे आपकी सदाशिव पेठ शॉप पर डिवाइस ड्रॉप कर सकता हूँ?",
      answer:
        "बिल्कुल। आप सुबह 9:00 बजे से रात 9:00 बजे (सोमवार से रविवार) के बीच शॉप नं. 3, पूर्वा प्लाजा, SP कॉलेज के पास, सदाशिव पेठ, पुणे - 411030 पर अपना डिवाइस मुफ्त जांच के लिए ड्रॉप कर सकते हैं। हमारे तकनीशियन जांच के बाद अगली रिपेयर और खर्च पर आपसे चर्चा करेंगे।",
    },
    {
      categoryKey: "coverage",
      category: "पुणे और PCMC कवरेज",
      question: "क्या आपका तकनीशियन हिंजवडी, खराडी या मगरपट्टा IT पार्क के ऑफिस गेट से फोन पिकअप कर सकता है?",
      answer:
        "हाँ! हमारे 40% से अधिक दैनिक पिकअप हिंजवडी फेज 1–3, EON IT पार्क खराडी, मगरपट्टा साइबरसिटी और बालेवाडी हाई स्ट्रीट के ऑफिस गेट से होते हैं। हम ऑफिस समय में पिकअप कर आपके घर निकलने से पहले फोन वापस डिलीवर कर देते हैं।",
    },
  ],
  mr: [
    {
      categoryKey: "pickup",
      category: "डोअरस्टेप पिकअप आणि वेळ",
      question: "तुम्ही माझ्या घरीच फोन दुरुस्त करता की लॅबमध्ये घेऊन जाता?",
      answer:
        "आमचा प्रमाणित QuickFix तंत्रज्ञ पुण्यात कुठेही तुमच्या घरी किंवा ऑफिसच्या गेटवर १५ ते ४० मिनिटांत पोहोचतो. फोनची स्थिती आणि IMEI नोंदवून अधिकृत पावती दिल्यानंतर, फोन अँटी-स्टॅटिक टॅम्पर-प्रूफ पिशवीत सील करून आमच्या सदाशिव पेठ येथील ESD-सुरक्षित क्लीनरूम लॅबमध्ये नेला जातो. आधुनिक मशीनद्वारे दुरुस्ती करून त्याच दिवशी तुमच्या घरी परत पोहोचवला जातो.",
    },
    {
      categoryKey: "pickup",
      category: "डोअरस्टेप पिकअप आणि वेळ",
      question: "घरच्या टेबलवर दुरुस्ती करण्यापेक्षा सेंट्रल क्लीनरूम लॅब दुरुस्ती अधिक सुरक्षित का आहे?",
      answer:
        "आधुनिक स्मार्टफोन्समध्ये (iPhone 13–16, Samsung S-सीरीज, OnePlus कर्व्हड AMOLED) वॉटरप्रूफ सील, नाजूक OLED फ्लेक्स आणि मायक्रो-BGA बोर्ड असतात. ESD सुरक्षेशिवाय आणि डस्ट-फ्री मशीनशिवाय घरी फोन उघडल्यास स्टॅटिक शॉक आणि कॅमेऱ्यात धूळ जाण्याचा धोका असतो. आमची सदाशिव पेठ लॅब घरपोच पिकअपची सोय आणि फॅक्टरी-ग्रेड अचूकता दोन्ही देते.",
    },
    {
      categoryKey: "pickup",
      category: "डोअरस्टेप पिकअप आणि वेळ",
      question: "पुण्यात पिकअप, दुरुस्ती आणि परत डिलिव्हरीसाठी एकूण किती वेळ लागतो?",
      answer:
        "तुमच्या पुणे झोननुसार पिकअपसाठी १५–४० मिनिटे लागतात. लॅबमध्ये स्क्रीन, बॅटरी आणि चार्जिंग पोर्ट दुरुस्तीला २५–४५ मिनिटे लागतात. संपूर्ण प्रक्रिया साधारणपणे त्याच दिवशी २ ते ४ तासांत पूर्ण होते.",
    },
    {
      categoryKey: "pickup",
      category: "डोअरस्टेप पिकअप आणि वेळ",
      question: "माझा फोन लॅबमध्ये असताना मी त्याची स्थिती लाईव्ह कशी ट्रॅक करू शकतो?",
      answer:
        "प्रत्येक बुकिंगवर एक युनिक रेफरन्स कोड (उदा. QF-XXXXXX) मिळतो. तुम्ही आमच्या Track Repair पेजवर (/track) जाऊन पिकअप, लॅब तपासणी, क्वालिटी चेक आणि परतीच्या डिलिव्हरीची थेट स्थिती पाहू शकता.",
    },
    {
      categoryKey: "privacy",
      category: "डेटा गोपनीयता आणि सुरक्षा",
      question: "मला माझ्या फोनचा लॉक-स्क्रीन पासवर्ड किंवा पिन द्यावा लागेल का?",
      answer:
        "कधीच नाही. आम्ही १००% Zero-Passcode Policy पाळतो. आमचे तंत्रज्ञ कधीही तुमचा पासवर्ड किंवा पिन मागत नाहीत आणि फोन फॉरमॅटही करत नाहीत. फोन परत मिळाल्यावर तुम्ही स्वतः अनलॉक करून टच, डिस्प्ले आणि कॅमेरा तपासता.",
    },
    {
      categoryKey: "privacy",
      category: "डेटा गोपनीयता आणि सुरक्षा",
      question: "दुरुस्तीदरम्यान माझे फोटो, व्हॉट्सॲप चॅट्स किंवा बँकिंग ॲप्स डिलीट होतील का?",
      answer:
        "अजिबात नाही. ब्रँड सर्व्हिस सेंटर्सप्रमाणे फोन फॅक्टरी रिसेट न करता, QuickFix तुमचे सर्व फोटो, कॉन्टॅक्ट्स, व्हॉट्सॲप हिस्ट्री आणि डेटा १००% सुरक्षित ठेवते.",
    },
    {
      categoryKey: "privacy",
      category: "डेटा गोपनीयता आणि सुरक्षा",
      question: "डोअरस्टेप पिकअपच्या वेळी माझ्या सिम कार्ड आणि मेमरी कार्डचे काय केले जाते?",
      answer:
        "पिकअपच्या वेळी आमचा तंत्रज्ञ तुमच्या समोरच सिम कार्ड आणि मेमरी कार्ड काढून तुमच्याकडे सुपूर्द करतो, ज्यामुळे तुमचा नंबर आणि OTP नेहमी तुमच्याकडेच राहतात.",
    },
    {
      categoryKey: "warranty",
      category: "९० दिवसांची वॉरंटी आणि पार्ट्स",
      question: "९० दिवसांच्या रिप्लेसमेंट वॉरंटीमध्ये काय समाविष्ट आहे?",
      answer:
        "आमच्या ९० दिवसांच्या वॉरंटीमध्ये आम्ही बदललेल्या पार्टमधील कोणताही मॅन्युफॅक्चरिंग दोष, टच न चालणे, डिस्प्ले फ्लिकरिंग किंवा बॅटरीची समस्या मोफत बदलून दिली जाते.",
    },
    {
      categoryKey: "warranty",
      category: "९० दिवसांची वॉरंटी आणि पार्ट्स",
      question: "९० दिवसांच्या वॉरंटीमध्ये काय समाविष्ट नाही?",
      answer:
        "डिलिव्हरीनंतर फोन पुन्हा खाली पडणे, स्क्रीन फुटणे, दाब पडणे किंवा पाण्यात भिजणे यांवर वॉरंटी लागू होत नाही. मात्र आमच्या जुन्या ग्राहकांना पुन्हा दुरुस्तीसाठी विशेष सवलत दिली जाते.",
    },
    {
      categoryKey: "warranty",
      category: "९० दिवसांची वॉरंटी आणि पार्ट्स",
      question: "मी पुण्यात माझी ९० दिवसांची वॉरंटी कशी क्लेम करू शकतो?",
      answer:
        "तुमच्या डिजिटल बिलासह किंवा बुकिंग रेफरन्स कोडसह आमच्या पुणे हेल्पलाईनवर (+91 83086 86454) कॉल किंवा व्हॉट्सॲप करा. आम्ही ₹० व्हिजिट शुल्कात मोफत डोअरस्टेप वॉरंटी पिकअप देतो.",
    },
    {
      categoryKey: "warranty",
      category: "९० दिवसांची वॉरंटी आणि पार्ट्स",
      question: "तुम्ही वापरत असलेल्या स्क्रीन आणि बॅटरी अस्सल OEM ग्रेडच्या असतात का?",
      answer:
        "होय. आम्ही फॅक्टरी-टेस्टेड OEM-ग्रेड डिस्प्ले आणि उच्च क्षमतेच्या लिथियम-आयन बॅटरीच वापरतो ज्या मूळ रिफ्रेश रेट (120Hz), ब्राइटनेस आणि थर्मल सुरक्षिततेशी तंतोतंत जुळतात.",
    },
    {
      categoryKey: "pricing",
      category: "दर आणि पेमेंट",
      question: "'नो फिक्स, नो फी' (No Fix, No Fee) हमीचा अर्थ काय आहे?",
      answer:
        "जर तुमच्या फोनच्या मदरबोर्डमध्ये गंभीर बिघाड असेल आणि आमच्या सदाशिव पेठ लॅबमध्ये तो दुरुस्त होऊ शकला नाही, तर तुमच्याकडून ₹० दुरुस्ती शुल्क आणि ₹० पिकअप शुल्क आकारले जाते.",
    },
    {
      categoryKey: "pricing",
      category: "दर आणि पेमेंट",
      question: "पुण्यात डोअरस्टेप पिकअप आणि डिलिव्हरीसाठी कोणतेही अतिरिक्त शुल्क आहे का?",
      answer:
        "सदाशिव पेठ शॉपच्या २ किमी परिसरातील १५ भागांत (सदाशिव पेठ, नवी पेठ, नारायण पेठ, शनिवार पेठ, बुधवार पेठ, शुक्रवार पेठ, कसबा पेठ, डेक्कन जिमखाना, एरंडवणे, दत्तवाडी, पर्वती पायथा, स्वारगेट, लोकमान्य नगर, राजेंद्र नगर आणि मंडई) डोअरस्टेप पिकअप आणि परतीची डिलिव्हरी पूर्णपणे मोफत (₹०) आहे. इतर पुणे भागांसाठी मोबाईल पिकअपकरिता नाममात्र शुल्क लागू होते, किंवा तुम्ही सदाशिव पेठ शॉपमध्ये मोफत तपासणीसाठी डिव्हाइस जमा करू शकता.",
    },
    {
      categoryKey: "pricing",
      category: "दर आणि पेमेंट",
      question: "मला दुरुस्तीचे पेमेंट कधी आणि कसे करायचे असते?",
      answer:
        "बुकिंग करताना तुम्हाला ₹० द्यावे लागतात. तुमचा दुरुस्त झालेला फोन परत मिळाल्यावर आणि तुम्ही स्वतः तो तपासून समाधानी झाल्यावरच पेमेंट करायचे असते. आम्ही UPI (GPay, PhonePe, Paytm), कार्ड आणि रोख स्वीकारतो.",
    },
    {
      categoryKey: "pricing",
      category: "दर आणि पेमेंट",
      question: "तुम्ही GST बिल आणि कॉर्पोरेट बल्क रिपेअर सवलत देता का?",
      answer:
        "होय! आम्ही व्यवसायांसाठी १००% वैध GST टॅक्स इनव्हॉइस देतो आणि कॉर्पोरेट कंपन्या व बल्क रिपेअरसाठी १५% ते २५% पर्यंत विशेष सूट देतो.",
    },
    {
      categoryKey: "coverage",
      category: "पुणे आणि PCMC कव्हरेज",
      question: "पुण्यातील कोणत्या भागांत मोफत डोअरस्टेप पिकअप मिळतो आणि इतर भागांसाठी काय पर्याय आहेत?",
      answer:
        "आम्ही सदाशिव पेठ शॉपच्या २ किमी परिसरातील १५ भागांत (सदाशिव पेठ, नवी पेठ, नारायण पेठ, शनिवार पेठ, बुधवार पेठ, शुक्रवार पेठ, कसबा पेठ, डेक्कन जिमखाना, एरंडवणे, दत्तवाडी, पर्वती पायथा, स्वारगेट, लोकमान्य नगर, राजेंद्र नगर आणि मंडई) मोफत डोअरस्टेप पिकअप देतो. पुणे आणि PCMC मधील इतर सर्व भागांसाठी (कोथरूड, बाणेर, वाकड, हिंजवडी, विमान नगर, खराडी, हडपसर, कात्रज इ.) नाममात्र शुल्कात मोबाईल डोअरस्टेप पिकअप किंवा सदाशिव पेठ शॉपमध्ये मोफत ड्रॉप-ऑफ तपासणी उपलब्ध आहे.",
    },
    {
      categoryKey: "coverage",
      category: "पुणे आणि PCMC कव्हरेज",
      question: "मी मोफत तपासणीसाठी (Free Inspection) थेट तुमच्या सदाशिव पेठ शॉपमध्ये डिव्हाइस जमा करू शकतो का?",
      answer:
        "नक्कीच. तुम्ही सकाळी ९:०० ते रात्री ९:०० (सोमवार ते रविवार) दरम्यान शॉप क्र. ३, पूर्वा प्लाझा, SP कॉलेजजवळ, सदाशिव पेठ, पुणे - ४११०३० येथे तुमचे डिव्हाइस मोफत तपासणीसाठी जमा करू शकता. आमचे तंत्रज्ञ फोन तपासून पुढील दुरुस्ती आणि खर्चाबाबत तुमच्याशी चर्चा करतील.",
    },
    {
      categoryKey: "coverage",
      category: "पुणे आणि PCMC कव्हरेज",
      question: "तुमचा तंत्रज्ञ हिंजवडी, खराडी किंवा मगरपट्टा IT पार्कच्या ऑफिस गेटवरून फोन पिकअप करू शकतो का?",
      answer:
        "होय! आमचे ४०% हून अधिक दैनंदिन पिकअप हिंजवडी फेज १–३, EON IT पार्क खराडी, मगरपट्टा सायबरसिटी आणि बालेवाडी हाय स्ट्रीटच्या ऑफिस गेटवरून होतात. आम्ही तुमच्या कामाच्या वेळेत पिकअप करून तुम्ही ऑफिसमधून निघण्यापूर्वी फोन परत पोहोचवतो.",
    },
  ],
};

export const ALL_FAQ_ITEMS = FAQ_ITEMS_BY_LOCALE.en;

export function getAllFaqItems(locale: string = "en"): CategorizedFaqItem[] {
  const safeLocale = (["en", "hi", "mr"].includes(locale) ? locale : "en") as
    | "en"
    | "hi"
    | "mr";
  return FAQ_ITEMS_BY_LOCALE[safeLocale];
}

export function getFaqCategoryLabels(locale: string = "en") {
  const safeLocale = (["en", "hi", "mr"].includes(locale) ? locale : "en") as
    | "en"
    | "hi"
    | "mr";
  return FAQ_CATEGORY_LABELS[safeLocale];
}

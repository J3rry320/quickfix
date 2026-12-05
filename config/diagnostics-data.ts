export interface SymptomDiagnosticItem {
  id: string;
  title: string;
  shortLabel: string;
  badge: string;
  iconName: "screen" | "water" | "battery" | "dead" | "charging" | "camera";
  serviceSlug: string;
  recommendedService: string;
  startingPrice: number;
  turnaroundMins: number;
  urgencyLevel: string;
  rootCause: string;
  dos: string[];
  donts: string[];
  affectedBrands: string[];
}

const SYMPTOM_DATA_BY_LOCALE: Record<"en" | "hi" | "mr", SymptomDiagnosticItem[]> = {
  en: [
    {
      id: "green-line-screen",
      title: "Green, Pink, or White Vertical Lines on Display",
      shortLabel: "Green / Pink Screen Line",
      badge: "OLED Flex / Panel Issue",
      iconName: "screen",
      serviceSlug: "screen-replacement",
      recommendedService: "OLED / AMOLED Display Assembly Replacement",
      startingPrice: 1499,
      turnaroundMins: 35,
      urgencyLevel: "High — Avoid Further Damage",
      rootCause:
        "Caused by voltage spikes or thermal stress on the OLED display driver flex bond (COF/COP) after software updates or minor drops. Very common on OnePlus 8/9/10/11 series, Samsung Galaxy S21/S22/S23, and iPhone 13/14 Pro.",
      dos: [
        "Back up important workflows if lines are multiplying across the screen.",
        "Lower screen brightness to reduce heat around the bottom display IC.",
        "Book an ESD-safe OLED replacement with 90-day warranty.",
      ],
      donts: [
        "Do NOT press hard on the bottom bezel—this can turn the entire OLED panel black.",
        "Avoid cheap duplicate TFT screens that overheat the motherboard and disable fingerprint sensors.",
      ],
      affectedBrands: ["OnePlus", "Samsung Galaxy", "Apple iPhone", "Vivo", "Xiaomi"],
    },
    {
      id: "water-monsoon-damage",
      title: "Phone Dropped in Water or Exposed to Pune Monsoon Rain",
      shortLabel: "Water / Liquid Damage",
      badge: "Emergency Rescue",
      iconName: "water",
      serviceSlug: "water-damage-rescue",
      recommendedService: "Ultrasonic Chemical PCB Cleaning & Short-Circuit Revival",
      startingPrice: 799,
      turnaroundMins: 60,
      urgencyLevel: "Critical — Act Immediately",
      rootCause:
        "Water and minerals create electrolytic bridges across motherboard capacitors and display connectors. Corrosion begins forming within 2–4 hours of exposure, especially if battery current is still flowing.",
      dos: [
        "Switch OFF the phone immediately and do not press power buttons repeatedly.",
        "Remove the SIM tray and protective case, and dab exterior moisture with a lint-free cloth.",
        "Book urgent doorstep pickup so our Sadashiv Peth lab can disconnect the battery and perform ultrasonic PCB cleaning.",
      ],
      donts: [
        "NEVER plug in a charger to 'check if it works'—this immediately shorts the Power IC.",
        "Do NOT put the phone in raw rice (starch dust enters the charging port and camera module without removing internal board moisture).",
        "Do NOT use a hot hairdryer (melts internal adhesive seals and damages the OLED polarizer).",
      ],
      affectedBrands: ["All iPhones", "Samsung", "OnePlus", "Xiaomi / Redmi", "Google Pixel"],
    },
    {
      id: "cracked-glass-touch",
      title: "Cracked Screen Glass, Black Ink Spots, or Ghost Touch",
      shortLabel: "Cracked Screen / Ghost Touch",
      badge: "Most Booked in Pune",
      iconName: "screen",
      serviceSlug: "screen-replacement",
      recommendedService: "OEM Screen & Touch Digitizer Replacement",
      startingPrice: 899,
      turnaroundMins: 30,
      urgencyLevel: "High — Avoid Further Damage",
      rootCause:
        "Impact damage fractures either the outer Gorilla Glass/Ceramic Shield or the underlying touch digitizer and OLED matrix. Ghost touches can accidentally enter wrong lock-screen PIN attempts and lock your device.",
      dos: [
        "Place clear tape over shattered glass to prevent glass splinters from injuring your fingers or entering the earpiece.",
        "If ghost touch is randomly typing your passcode, power off the device to avoid a security lockout.",
        "Schedule same-day doorstep pickup—no passcode or factory reset is required.",
      ],
      donts: [
        "Do not continue using a cracked screen in humid or rainy weather, as moisture enters directly onto the logic board.",
        "Do not press on black/purple ink spots—they spread across the liquid crystal/OLED layer.",
      ],
      affectedBrands: ["Apple iPhone", "Samsung", "Xiaomi / POCO", "Realme", "Oppo", "Vivo"],
    },
    {
      id: "battery-swollen-drain",
      title: "Battery Draining Fast, Swollen Back Cover, or Sudden Shutdowns",
      shortLabel: "Battery Drain / Swelling",
      badge: "25-Min Express Swap",
      iconName: "battery",
      serviceSlug: "battery-replacement",
      recommendedService: "High-Capacity OEM Battery Replacement",
      startingPrice: 699,
      turnaroundMins: 25,
      urgencyLevel: "Critical — Act Immediately",
      rootCause:
        "Lithium-ion cells degrade after 500–800 charge cycles or high ambient heat, increasing internal resistance. Gas buildup inside aged cells causes the battery pouch to swell and push against the screen or rear glass.",
      dos: [
        "If the screen or back panel is lifting/bulging, unplug the charger immediately.",
        "Keep the device in a cool, ventilated spot away from direct sunlight.",
        "Book a certified OEM battery swap with thermal sensor calibration.",
      ],
      donts: [
        "NEVER puncture, squeeze, or press down a swollen phone screen/back cover.",
        "Do not leave a rapidly overheating phone charging overnight.",
      ],
      affectedBrands: ["Apple iPhone (Health <80%)", "OnePlus", "Samsung", "Xiaomi", "Google Pixel"],
    },
    {
      id: "dead-phone-bootloop",
      title: "Phone Completely Dead, Stuck on Logo (Boot Loop), or No Network",
      shortLabel: "Dead Phone / Boot Loop",
      badge: "Chip-Level Lab Fix",
      iconName: "dead",
      serviceSlug: "motherboard-chip-level",
      recommendedService: "Motherboard Chip-Level & Power IC Micro-Soldering",
      startingPrice: 999,
      turnaroundMins: 60,
      urgencyLevel: "High — Avoid Further Damage",
      rootCause:
        "Usually caused by a shorted PMIC (Power Management IC), charging IC surge, or solder joint fatigue under the CPU/UFS chip (common on POCO X3 Pro, Redmi Note 10 Pro, OnePlus 9R, and iPhone logic boards).",
      dos: [
        "Let our Sadashiv Peth micro-soldering engineers run a DC power supply current draw test before assuming the phone is dead forever.",
        "Component-level IC repair preserves your onboard photos, contacts, and WhatsApp chats without replacing the entire board.",
      ],
      donts: [
        "Avoid local roadside stalls that apply uncalibrated hot-air guns across the entire motherboard, which permanently warps the PCB.",
      ],
      affectedBrands: ["Xiaomi / POCO", "OnePlus", "Apple iPhone", "Samsung", "Asus / Nothing"],
    },
    {
      id: "charging-camera-port",
      title: "Loose Charging Port, Slow Charging, or Blurry / Shaking Camera",
      shortLabel: "Charging Port / Camera Fix",
      badge: "30-Min Precision Fix",
      iconName: "charging",
      serviceSlug: "charging-port",
      recommendedService: "Charging Dock Flex or Camera OIS Module Replacement",
      startingPrice: 499,
      turnaroundMins: 30,
      urgencyLevel: "Moderate — Same-Day Fix",
      rootCause:
        "Oxidized Type-C/Lightning pins block fast-charge handshake protocols (SuperVOOC/Warp/PD), while bike handlebar vibrations in Pune traffic frequently damage optical image stabilization (OIS) springs in smartphone cameras.",
      dos: [
        "Test with an original cable first to rule out adapter failure.",
        "Cover cracked rear camera lens glass with a clean sticker until replaced so dust doesn't settle on the CMOS sensor.",
      ],
      donts: [
        "Do NOT insert safety pins, toothpicks, or metal needles into the charging port—bending the center tongue shorts the charging IC.",
      ],
      affectedBrands: ["All Android & iPhone Models"],
    },
  ],
  hi: [
    {
      id: "green-line-screen",
      title: "डिस्प्ले पर हरी, गुलाबी या सफेद खड़ी लाइनें (Green/Pink Line)",
      shortLabel: "स्क्रीन पर ग्रीन / पिंक लाइन",
      badge: "OLED फ्लेक्स / पैनल समस्या",
      iconName: "screen",
      serviceSlug: "screen-replacement",
      recommendedService: "OLED / AMOLED डिस्प्ले असेंबली रिप्लेसमेंट",
      startingPrice: 1499,
      turnaroundMins: 35,
      urgencyLevel: "उच्च प्राथमिकता — आगे के नुकसान से बचें",
      rootCause:
        "सॉफ़्टवेयर अपडेट या हल्के झटके के बाद OLED डिस्प्ले ड्राइवर फ्लेक्स (COF/COP) पर वोल्टेज या थर्मल दबाव के कारण यह समस्या आती है। OnePlus 8/9/10/11, Samsung S21/S22/S23 और iPhone 13/14 Pro में यह बहुत आम है।",
      dos: [
        "यदि स्क्रीन पर लाइनें बढ़ रही हैं, तो महत्वपूर्ण डेटा तुरंत सुरक्षित करें।",
        "डिस्प्ले IC के पास गर्मी कम करने के लिए स्क्रीन ब्राइटनेस कम रखें।",
        "90-दिन की वारंटी के साथ ESD-सुरक्षित OLED रिप्लेसमेंट बुक करें।",
      ],
      donts: [
        "स्क्रीन के निचले हिस्से को जोर से न दबाएं—इससे पूरी स्क्रीन काली हो सकती है।",
        "सस्ते डुप्लीकेट TFT स्क्रीन से बचें जो मदरबोर्ड को गर्म करते हैं और फिंगरप्रिंट सेंसर बंद कर देते हैं।",
      ],
      affectedBrands: ["OnePlus", "Samsung Galaxy", "Apple iPhone", "Vivo", "Xiaomi"],
    },
    {
      id: "water-monsoon-damage",
      title: "फोन पानी में गिरना या पुणे की मानसून बारिश में भीगना (Water Damage)",
      shortLabel: "वाटर / लिक्विड डैमेज",
      badge: "इमरजेंसी रेस्क्यू",
      iconName: "water",
      serviceSlug: "water-damage-rescue",
      recommendedService: "अल्ट्रासोनिक केमिकल PCB क्लीनिंग व शॉर्ट-सर्किट रिवाइवल",
      startingPrice: 799,
      turnaroundMins: 60,
      urgencyLevel: "अति गंभीर — तुरंत कदम उठाएं",
      rootCause:
        "पानी और नमी मदरबोर्ड कैपेसिटर और डिस्प्ले कनेक्टर्स के बीच शॉर्ट-सर्किट पैदा करते हैं। यदि बैटरी चालू रहे तो 2–4 घंटों के भीतर जंग (corrosion) लगना शुरू हो जाता है।",
      dos: [
        "फोन को तुरंत स्विच ऑफ (Switch OFF) करें और पावर बटन बार-बार न दबाएं।",
        "सिम ट्रे और कवर निकाल दें और सूखे कपड़े से बाहरी नमी साफ करें।",
        "तुरंत डोरस्टेप पिकअप बुक करें ताकि हमारी सदाशिव पेठ लैब में अल्ट्रासोनिक क्लीनिंग की जा सके।",
      ],
      donts: [
        "फोन चेक करने के लिए कभी भी चार्जर न लगाएं—इससे Power IC तुरंत शॉर्ट हो जाता है।",
        "फोन को कच्चे चावल में न रखें (चावल की धूल चार्जिंग पोर्ट और कैमरे को खराब कर देती है)।",
        "हेयर ड्रायर का उपयोग न करें (गर्म हवा से OLED स्क्रीन और सील पिघल जाती है)।",
      ],
      affectedBrands: ["सभी iPhone", "Samsung", "OnePlus", "Xiaomi / Redmi", "Google Pixel"],
    },
    {
      id: "cracked-glass-touch",
      title: "टूटा हुआ स्क्रीन ग्लास, काले धब्बे (Black Ink) या अपने आप टच होना (Ghost Touch)",
      shortLabel: "टूटी स्क्रीन / घोस्ट टच",
      badge: "पुणे में सर्वाधिक बुक",
      iconName: "screen",
      serviceSlug: "screen-replacement",
      recommendedService: "OEM स्क्रीन और टच डिजिटाइज़र रिप्लेसमेंट",
      startingPrice: 899,
      turnaroundMins: 30,
      urgencyLevel: "उच्च प्राथमिकता — आगे के नुकसान से बचें",
      rootCause:
        "गिरने के कारण बाहरी गोरिल्ला ग्लास या अंदर का टच डिजिटाइज़र/OLED पैनल टूट जाता है। घोस्ट टच के कारण गलत पासवर्ड अपने आप टाइप होकर फोन लॉक हो सकता है।",
      dos: [
        "कांच के टुकड़ों से उंगलियों को बचाने के लिए टूटी स्क्रीन पर पारदर्शी टेप लगाएं।",
        "यदि अपने आप गलत पासकोड दब रहा है, तो फोन बंद कर दें ताकि डेटा लॉक न हो।",
        "बिना पासवर्ड दिए उसी दिन डोरस्टेप स्क्रीन रिप्लेसमेंट बुक करें।",
      ],
      donts: [
        "नमी या बारिश में टूटी स्क्रीन वाला फोन इस्तेमाल न करें, पानी सीधे मदरबोर्ड में जा सकता है।",
        "स्क्रीन के काले या बैंगनी धब्बों को न दबाएं—वे पूरे डिस्प्ले में फैल जाते हैं।",
      ],
      affectedBrands: ["Apple iPhone", "Samsung", "Xiaomi / POCO", "Realme", "Oppo", "Vivo"],
    },
    {
      id: "battery-swollen-drain",
      title: "बैटरी तेजी से खत्म होना, पिछला कवर फूलना या फोन अचानक बंद होना",
      shortLabel: "बैटरी ड्रेन / फूली बैटरी",
      badge: "25-मिनट एक्सप्रेस सर्विस",
      iconName: "battery",
      serviceSlug: "battery-replacement",
      recommendedService: "हाई-कैपेसिटी OEM बैटरी रिप्लेसमेंट",
      startingPrice: 699,
      turnaroundMins: 25,
      urgencyLevel: "अति गंभीर — तुरंत कदम उठाएं",
      rootCause:
        "500–800 चार्ज साइकिल या गर्मी के बाद लिथियम-आयन बैटरी कमजोर हो जाती है। पुरानी बैटरी में गैस बनने से वह फूलने लगती है और स्क्रीन या बैक ग्लास को ऊपर उठा देती है।",
      dos: [
        "यदि स्क्रीन या बैक कवर उभरा हुआ दिखे, तो तुरंत चार्जर हटा दें।",
        "फोन को धूप और गर्मी से दूर ठंडी जगह पर रखें।",
        "थर्मल सेंसर कैलिब्रेशन के साथ प्रमाणित OEM बैटरी रिप्लेसमेंट बुक करें।",
      ],
      donts: [
        "फूली हुई बैटरी या उठे हुए स्क्रीन को कभी भी दबाने या पंचर करने की कोशिश न करें।",
        "अत्यधिक गर्म होने वाले फोन को रात भर चार्ज पर न छोड़ें।",
      ],
      affectedBrands: ["Apple iPhone (Health <80%)", "OnePlus", "Samsung", "Xiaomi", "Google Pixel"],
    },
    {
      id: "dead-phone-bootloop",
      title: "फोन पूरी तरह बंद (Dead Phone), लोगो पर अटकना (Boot Loop) या नो नेटवर्क",
      shortLabel: "डेड फोन / बूट लूप",
      badge: "चिप-लेवल लैब रिपेयर",
      iconName: "dead",
      serviceSlug: "motherboard-chip-level",
      recommendedService: "मदरबोर्ड चिप-लेवल और Power IC माइक्रो-सोल्डरिंग",
      startingPrice: 999,
      turnaroundMins: 60,
      urgencyLevel: "उच्च प्राथमिकता — आगे के नुकसान से बचें",
      rootCause:
        "यह समस्या आमतौर पर Power IC (PMIC) शॉर्ट होने, चार्जिंग सर्ज या CPU/UFS चिप के नीचे सोल्डर जॉइंट ढीले होने से होती है (POCO X3 Pro, Redmi Note 10 Pro, OnePlus और iPhone में आम)।",
      dos: [
        "नया फोन खरीदने से पहले हमारी सदाशिव पेठ लैब में DC पावर सप्लाई डायग्नोस्टिक टेस्ट करवाएं।",
        "चिप-लेवल IC रिपेयर से आपके फोटो, कॉन्टैक्ट्स और व्हाट्सएप चैट 100% सुरक्षित रहते हैं।",
      ],
      donts: [
        "स्थानीय दुकानों पर बिना कैलिब्रेटेड हीट गन से मदरबोर्ड गर्म न करवाएं, इससे बोर्ड हमेशा के लिए खराब हो जाता है।",
      ],
      affectedBrands: ["Xiaomi / POCO", "OnePlus", "Apple iPhone", "Samsung", "Asus / Nothing"],
    },
    {
      id: "charging-camera-port",
      title: "ढीला चार्जिंग पोर्ट, धीमी चार्जिंग या धुंधला / कांपता हुआ कैमरा",
      shortLabel: "चार्जिंग पोर्ट / कैमरा फिक्स",
      badge: "30-मिनट सटीक रिपेयर",
      iconName: "charging",
      serviceSlug: "charging-port",
      recommendedService: "चार्जिंग डॉक फ्लेक्स या कैमरा OIS मॉड्यूल रिप्लेसमेंट",
      startingPrice: 499,
      turnaroundMins: 30,
      urgencyLevel: "सामान्य — उसी दिन समाधान",
      rootCause:
        "चार्जिंग पिन में कार्बन या धूल जमने से फास्ट चार्जिंग (SuperVOOC/Warp/PD) बंद हो जाती है, और बाइक माउंट के कंपन से कैमरे का OIS स्टेबिलाइज़र खराब हो सकता है।",
      dos: [
        "पहले किसी दूसरे ओरिजिनल केबल से चार्ज करके जांच लें।",
        "यदि कैमरे का बाहरी कांच टूटा है, तो धूल से बचाने के लिए उस पर साफ टेप लगा दें।",
      ],
      donts: [
        "चार्जिंग पोर्ट में सुई, सेफ्टी पिन या टूथपिक न डालें—इससे चार्जिंग पिन टूट सकती है।",
      ],
      affectedBrands: ["सभी Android और iPhone मॉडल"],
    },
  ],
  mr: [
    {
      id: "green-line-screen",
      title: "डिस्प्लेवर हिरवी, गुलाबी किंवा पांढरी उभी रेषा (Green/Pink Line)",
      shortLabel: "स्क्रीनवर ग्रीन / पिंक लाईन",
      badge: "OLED फ्लेक्स / पॅनेल समस्या",
      iconName: "screen",
      serviceSlug: "screen-replacement",
      recommendedService: "OLED / AMOLED डिस्प्ले असेंब्ली रिप्लेसमेंट",
      startingPrice: 1499,
      turnaroundMins: 35,
      urgencyLevel: "उच्च प्राधान्य — पुढील नुकसान टाळा",
      rootCause:
        "सॉफ्टवेअर अपडेटनंतर किंवा हलक्या धक्क्यामुळे OLED डिस्प्ले ड्रायव्हर फ्लेक्सवर (COF/COP) व्होल्टेज किंवा उष्णतेचा ताण आल्याने ही समस्या उद्भवते. OnePlus 8/9/10/11, Samsung S21/S22/S23 आणि iPhone 13/14 Pro मध्ये हे खूप सामान्य आहे.",
      dos: [
        "स्क्रीनवरील रेषा वाढत असल्यास महत्त्वाचा डेटा त्वरित बॅकअप करा.",
        "डिस्प्ले IC जवळील उष्णता कमी करण्यासाठी स्क्रीन ब्राइटनेस कमी ठेवा.",
        "९० दिवसांच्या वॉरंटीसह ESD-सुरक्षित OLED रिप्लेसमेंट बुक करा.",
      ],
      donts: [
        "स्क्रीनच्या खालच्या भागावर जोरात दाबू नका—यामुळे संपूर्ण स्क्रीन काळी होऊ शकते.",
        "स्वस्त डुप्लिकेट TFT स्क्रीन टाळा ज्यामुळे मदरबोर्ड गरम होतो आणि फिंगरप्रिंट सेन्सर बंद पडतो.",
      ],
      affectedBrands: ["OnePlus", "Samsung Galaxy", "Apple iPhone", "Vivo", "Xiaomi"],
    },
    {
      id: "water-monsoon-damage",
      title: "फोन पाण्यात पडणे किंवा पुण्याच्या पावसाळ्यात भिजणे (Water Damage)",
      shortLabel: "वॉटर / लिक्विड डॅमेज",
      badge: "तात्काळ बचाव सेवा",
      iconName: "water",
      serviceSlug: "water-damage-rescue",
      recommendedService: "अल्ट्रासोनिक केमिकल PCB क्लीनिंग व शॉर्ट-सर्किट दुरुस्ती",
      startingPrice: 799,
      turnaroundMins: 60,
      urgencyLevel: "अत्यंत गंभीर — तात्काळ कृती करा",
      rootCause:
        "पाणी आणि क्षार मदरबोर्डवरील कॅपेसिटर आणि डिस्प्ले कनेक्टरमध्ये शॉर्ट-सर्किट निर्माण करतात. बॅटरीचा प्रवाह सुरू राहिल्यास २ ते ४ तासांत गंज (corrosion) चढू लागतो.",
      dos: [
        "फोन ताबडतोब स्विच ऑफ (Switch OFF) करा आणि पॉवर बटण वारंवार दाबू नका.",
        "सिम ट्रे आणि कव्हर काढा आणि कोरड्या कापडाने बाहेरील ओलावा टिपून घ्या.",
        "तात्काळ डोअरस्टेप पिकअप बुक करा जेणेकरून सदाशिव पेठ लॅबमध्ये अल्ट्रासोनिक क्लीनिंग करता येईल.",
      ],
      donts: [
        "फोन चालू होतोय का हे पाहण्यासाठी कधीही चार्जर लावू नका—याने Power IC लगेच जळतो.",
        "फोन कच्च्या तांदळात ठेवू नका (तांदळाची धूळ चार्जिंग पोर्ट आणि कॅमेऱ्यात अडकते).",
        "हेअर ड्रायर वापरू नका (गरम हवेने आतील ग्लू आणि OLED स्क्रीन खराब होते).",
      ],
      affectedBrands: ["सर्व iPhones", "Samsung", "OnePlus", "Xiaomi / Redmi", "Google Pixel"],
    },
    {
      id: "cracked-glass-touch",
      title: "फुटलेली स्क्रीन काच, काळे डाग (Black Ink) किंवा आपोआप टच होणे (Ghost Touch)",
      shortLabel: "फुटलेली स्क्रीन / घोस्ट टच",
      badge: "पुण्यात सर्वाधिक मागणी",
      iconName: "screen",
      serviceSlug: "screen-replacement",
      recommendedService: "OEM स्क्रीन आणि टच डिजिटायझर रिप्लेसमेंट",
      startingPrice: 899,
      turnaroundMins: 30,
      urgencyLevel: "उच्च प्राधान्य — पुढील नुकसान टाळा",
      rootCause:
        "खाली पडल्यामुळे बाहेरील गोरिल्ला ग्लास किंवा आतील टच डिजिटायझर/OLED पॅनेल तडकते. घोस्ट टचमुळे चुकीचा पासवर्ड आपोआप टाइप होऊन फोन कायमचा लॉक होऊ शकतो.",
      dos: [
        "काचेचे तुकडे बोटांना लागू नयेत म्हणून फुटलेल्या स्क्रीनवर पारदर्शक चिकटपट्टी (tape) लावा.",
        "आपोआप चुकीचा पासकोड दाबला जात असल्यास फोन बंद ठेवा.",
        "पासवर्ड न देता त्याच दिवशी डोअरस्टेप स्क्रीन रिप्लेसमेंट बुक करा.",
      ],
      donts: [
        "दमट हवेत किंवा पावसात फुटलेली स्क्रीन असलेला फोन वापरू नका, ओलावा थेट मदरबोर्डवर जातो.",
        "स्क्रीनवरील काळ्या किंवा जांभळ्या डागांवर दाबू नका—ते संपूर्ण डिस्प्लेवर पसरतात.",
      ],
      affectedBrands: ["Apple iPhone", "Samsung", "Xiaomi / POCO", "Realme", "Oppo", "Vivo"],
    },
    {
      id: "battery-swollen-drain",
      title: "बॅटरी लवकर संपणे, मागचे कव्हर फुगणे किंवा फोन अचानक बंद पडणे",
      shortLabel: "बॅटरी ड्रेन / फुगलेली बॅटरी",
      badge: "२५-मिनिट एक्सप्रेस बदल",
      iconName: "battery",
      serviceSlug: "battery-replacement",
      recommendedService: "हाय-कॅपॅसिटी OEM बॅटरी रिप्लेसमेंट",
      startingPrice: 699,
      turnaroundMins: 25,
      urgencyLevel: "अत्यंत गंभीर — तात्काळ कृती करा",
      rootCause:
        "५००–८०० चार्ज सायकल किंवा उष्णतेमुळे लिथियम-आयन बॅटरीची क्षमता कमी होते. जुन्या बॅटरीमध्ये गॅस तयार झाल्याने ती फुगते आणि स्क्रीन किंवा मागचे कव्हर वर उचलले जाते.",
      dos: [
        "स्क्रीन किंवा मागचे पॅनेल फुगलेले दिसल्यास ताबडतोब चार्जर काढा.",
        "फोन उन्हापासून दूर थंड व हवेशीर ठिकाणी ठेवा.",
        "थर्मल सेन्सर कॅलिब्रेशनसह प्रमाणित OEM बॅटरी रिप्लेसमेंट बुक करा.",
      ],
      donts: [
        "फुगलेली बॅटरी किंवा वर आलेली स्क्रीन कधीही दाबण्याचा किंवा टोचण्याचा प्रयत्न करू नका.",
        "खूप गरम होणारा फोन रात्रभर चार्जिंगला लावून ठेवू नका.",
      ],
      affectedBrands: ["Apple iPhone (Health <80%)", "OnePlus", "Samsung", "Xiaomi", "Google Pixel"],
    },
    {
      id: "dead-phone-bootloop",
      title: "फोन पूर्णपणे बंद पडणे (Dead Phone), लोगोवर अडकणे (Boot Loop) किंवा नो नेटवर्क",
      shortLabel: "डेड फोन / बूट लूप",
      badge: "चिप-लेव्हल लॅब दुरुस्ती",
      iconName: "dead",
      serviceSlug: "motherboard-chip-level",
      recommendedService: "मदरबोर्ड चिप-लेव्हल आणि Power IC मायक्रो-सोल्डरिंग",
      startingPrice: 999,
      turnaroundMins: 60,
      urgencyLevel: "उच्च प्राधान्य — पुढील नुकसान टाळा",
      rootCause:
        "ही समस्या सामान्यतः Power IC (PMIC) शॉर्ट झाल्यामुळे किंवा CPU/UFS चिपखालील सोल्डर जॉइंट सैल झाल्यामुळे होते (POCO X3 Pro, Redmi Note 10 Pro, OnePlus आणि iPhone मध्ये सामान्य).",
      dos: [
        "फोन कायमचा खराब झाला असे समजण्यापूर्वी आमच्या सदाशिव पेठ लॅबमध्ये DC पॉवर सप्लाय चाचणी करून घ्या.",
        "चिप-लेव्हल IC रिपेअरमुळे तुमचे फोटो, कॉन्टॅक्ट्स आणि व्हॉट्सॲप चॅट्स १००% सुरक्षित राहतात.",
      ],
      donts: [
        "स्थानिक दुकानात अनियंत्रित हॉट-एअर गनने मदरबोर्ड गरम करू देऊ नका, याने PCB कायमचा खराब होतो.",
      ],
      affectedBrands: ["Xiaomi / POCO", "OnePlus", "Apple iPhone", "Samsung", "Asus / Nothing"],
    },
    {
      id: "charging-camera-port",
      title: "सैल चार्जिंग पोर्ट, हळू चार्जिंग किंवा अंधूक / थरथरणारा कॅमेरा",
      shortLabel: "चार्जिंग पोर्ट / कॅमेरा फिक्स",
      badge: "३०-मिनिट अचूक दुरुस्ती",
      iconName: "charging",
      serviceSlug: "charging-port",
      recommendedService: "चार्जिंग डॉक फ्लेक्स किंवा कॅमेरा OIS मॉड्यूल रिप्लेसमेंट",
      startingPrice: 499,
      turnaroundMins: 30,
      urgencyLevel: "सामान्य — त्याच दिवशी दुरुस्ती",
      rootCause:
        "चार्जिंग पिनमध्ये कार्बन किंवा धूळ साचल्याने फास्ट चार्जिंग (SuperVOOC/Warp/PD) बंद पडते, तसेच दुचाकीवरील हँडलबारच्या कंपनामुळे कॅमेऱ्याचे OIS स्प्रिंग खराब होऊ शकते.",
      dos: [
        "अडॅप्टर खराब नाही याची खात्री करण्यासाठी आधी दुसऱ्या ओरिजिनल केबलने तपासा.",
        "कॅमेऱ्याची काच फुटली असल्यास आत धूळ जाऊ नये म्हणून त्यावर स्वच्छ स्टिकर लावा.",
      ],
      donts: [
        "चार्जिंग पोर्टमध्ये टाचणी, सेफ्टी पिन किंवा टूथपिक घालू नका—आतील पिन वाकल्यास चार्जिंग IC शॉर्ट होतो.",
      ],
      affectedBrands: ["सर्व Android आणि iPhone मॉडेल्स"],
    },
  ],
};

export const SYMPTOM_DIAGNOSTICS_DATA = SYMPTOM_DATA_BY_LOCALE.en;

export function getSymptomDiagnosticsData(locale: string = "en"): SymptomDiagnosticItem[] {
  const safeLocale = (["en", "hi", "mr"].includes(locale) ? locale : "en") as
    | "en"
    | "hi"
    | "mr";
  return SYMPTOM_DATA_BY_LOCALE[safeLocale];
}

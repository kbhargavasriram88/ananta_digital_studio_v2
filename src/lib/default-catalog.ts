export type PublicSettingsDTO = {
  studioName: string;
  locationEn: string;
  locationTe: string;
  whatsappNumber: string;
  phoneDisplay: string;
  email: string;
  instagramUrl: string;
  hoursEn: string;
  hoursTe: string;
  headlineEn: string;
  headlineTe: string;
  upiId: string;
  upiPayeeName: string;
  upiQrImageUrl: string;
  upiQrEnabled: boolean;
  googleMapsEmbedUrl: string;
  googleMapsLinkUrl: string;
  googleMapsEnabled: boolean;
  packageRulesEn: string;
  packageRulesTe: string;
  packageRulesEnabled: boolean;
};

export type PublicServiceDTO = {
  id: number;
  slugKey: string;
  nameEn: string;
  nameTe: string;
  descriptionEn: string;
  descriptionTe: string;
  samplePhoto: string;
  imageUrl: string;
};

export type PublicProductDTO = {
  id: number;
  nameEn: string;
  nameTe: string;
  category: string;
  sizesEn: string;
  sizesTe: string;
  priceInr: number;
  descriptionEn: string;
  descriptionTe: string;
  samplePhoto: string;
  imageUrl: string;
};

export type PublicPackageDTO = {
  id: number;
  nameEn: string;
  nameTe: string;
  priceInr: number;
  featuresEn: string;
  featuresTe: string;
  rulesEn: string;
  rulesTe: string;
  serviceKey: string;
  featured: boolean;
};

export type PublicGalleryDTO = {
  id: number;
  titleEn: string;
  titleTe: string;
  category: string;
  mediaType: "photo" | "video";
  samplePhoto: string;
  imageUrl: string;
  videoUrl: string;
};

export type PublicTestimonialDTO = {
  id: number;
  clientNameEn: string;
  clientNameTe: string;
  quoteEn: string;
  quoteTe: string;
  rating: number;
};

export type PublicOfferDTO = {
  id: number;
  titleEn: string;
  titleTe: string;
  descriptionEn: string;
  descriptionTe: string;
  discountPercent: number;
  couponCode: string;
  expiryDate: string;
};

export const DEFAULT_SETTINGS: PublicSettingsDTO = {
  studioName: "Anantha Digital Studio",
  locationEn: "Malikipuram, Andhra Pradesh, India",
  locationTe: "మలికిపురం, ఆంధ్రప్రదేశ్, ఇండియా",
  whatsappNumber: "919441974711",
  phoneDisplay: "+91 9441974711",
  email: "ananthastudio974@gmail.com",
  instagramUrl: "https://www.instagram.com/anantha_digitalstudio/",
  hoursEn: "Open daily · Contact studio for shoot & print timings",
  hoursTe: "ప్రతి రోజు తెరిచి ఉంటుంది · షూట్ & ప్రింట్ సమయాల కోసం సంప్రదించండి",
  headlineEn: "Moments that stay with you.",
  headlineTe: "జ్ఞాపకాలుగా మారే అందమైన క్షణాలు.",
  upiId: "",
  upiPayeeName: "Anantha Digital Studio",
  upiQrImageUrl: "",
  upiQrEnabled: false,
  googleMapsEmbedUrl:
    "https://maps.google.com/maps?q=Anantha%20Digital%20Studio,%20Opposite%20SKFC,%20Malikipuram,%20Andhra%20Pradesh,%20India&t=&z=16&ie=UTF8&iwloc=B&output=embed",
  googleMapsLinkUrl:
    "https://www.google.com/maps/search/?api=1&query=Anantha+Digital+Studio+Opposite+SKFC+Malikipuram+Andhra+Pradesh+India",
  googleMapsEnabled: true,
  packageRulesEn: [
    "30% booking advance is required to lock your event date and crew.",
    "Travel and accommodation charges apply separately for outstation shoots outside Malikipuram.",
    "Remaining balance is payable on the event day or prior to final album and film delivery.",
    "Edited photographs and Karizma albums are delivered within 15–30 working days after photo selection.",
    "Date rescheduling requests must be informed at least 7 days in advance and are subject to availability.",
  ].join("\n"),
  packageRulesTe: [
    "మీ వేడుక తేదీని ఖరారు చేయడానికి 30% అడ్వాన్స్ చెల్లింపు అవసరం.",
    "మలికిపురం బయట జరిగే అవుట్‌స్టేషన్ షూట్లకు ప్రయాణ మరియు వసతి ఖర్చులు అదనంగా వర్తిస్తాయి.",
    "మిగిలిన మొత్తాన్ని వేడుక రోజున లేదా ఫైనల్ ఆల్బమ్ & వీడియో డెలివరీకి ముందు చెల్లించాలి.",
    "ఫోటోల ఎంపిక పూర్తయిన తర్వాత 15–30 పని దినాల్లో ఎడిట్ చేసిన ఫోటోలు మరియు ఆల్బమ్ అందజేయబడతాయి.",
    "తేదీ మార్పు కోరికలను కనీసం 7 రోజుల ముందుగా తెలియజేయాలి; అందుబాటును బట్టి మార్పు చేయబడుతుంది.",
  ].join("\n"),
  packageRulesEnabled: true,
};

export const DEFAULT_SERVICES: PublicServiceDTO[] = [
  {
    id: 1,
    slugKey: "Wedding",
    nameEn: "Wedding photography",
    nameTe: "వివాహ ఫోటోగ్రఫీ",
    descriptionEn: "From sacred rituals to candid celebrations, preserve every chapter of your wedding day.",
    descriptionTe: "పవిత్ర ఆచారాల నుంచి సహజమైన ఆనంద క్షణాల వరకు మీ వివాహ కథను భద్రపరుస్తాం.",
    samplePhoto: "wedding",
    imageUrl: "",
  },
  {
    id: 2,
    slugKey: "Pre-wedding",
    nameEn: "Pre-wedding & engagement",
    nameTe: "ప్రీ-వెడ్డింగ్ & నిశ్చితార్థం",
    descriptionEn: "Natural, editorial portraits that celebrate the beginning of a new chapter together.",
    descriptionTe: "కొత్త జీవితం ప్రారంభాన్ని అందమైన సహజ పోర్ట్రెయిట్‌లతో బంధిస్తాం.",
    samplePhoto: "engagement",
    imageUrl: "",
  },
  {
    id: 3,
    slugKey: "Cinematic film",
    nameEn: "Cinematic videography",
    nameTe: "సినిమాటిక్ వీడియోలు",
    descriptionEn: "Thoughtful storytelling, 4K highlights and memorable wedding & event films.",
    descriptionTe: "అందమైన ఫ్రేమ్‌లు, కథనం, వేడుకల ముఖ్య క్షణాలతో సినిమాటిక్ వీడియోలు.",
    samplePhoto: "bridal",
    imageUrl: "",
  },
  {
    id: 4,
    slugKey: "Events",
    nameEn: "Events & celebrations",
    nameTe: "ఈవెంట్స్ & వేడుకలు",
    descriptionEn: "Birthdays, family gatherings and milestone celebrations captured with care.",
    descriptionTe: "పుట్టినరోజులు, కుటుంబ సమావేశాలు, ప్రత్యేక వేడుకలను జాగ్రత్తగా చిత్రీకరిస్తాం.",
    samplePhoto: "events",
    imageUrl: "",
  },
  {
    id: 5,
    slugKey: "Portrait",
    nameEn: "Portrait & studio sessions",
    nameTe: "పోర్ట్రెయిట్ & స్టూడియో షూట్స్",
    descriptionEn: "Personal, passport, family and studio portraits in warm, comfortable lighting.",
    descriptionTe: "సౌకర్యవంతమైన వాతావరణంలో వ్యక్తిగత, కుటుంబ, స్టూడియో పోర్ట్రెయిట్‌లు.",
    samplePhoto: "portrait",
    imageUrl: "",
  },
  {
    id: 6,
    slugKey: "Albums",
    nameEn: "Photo frames & laminations",
    nameTe: "ఫోటో ఫ్రేమ్స్ & లామినేషన్లు",
    descriptionEn: "Curated Karizma albums, handcrafted wooden frames and moisture-resistant laminations.",
    descriptionTe: "కరిష్మా ఆల్బమ్స్, చెక్క ఫోటో ఫ్రేమ్స్ మరియు మన్నికైన ఫోటో లామినేషన్ సేవలు.",
    samplePhoto: "frames",
    imageUrl: "",
  },
  {
    id: 7,
    slugKey: "Flex banners",
    nameEn: "Flex banners & digital printing",
    nameTe: "ఫ్లెక్స్ బ్యానర్లు & డిజిటల్ ప్రింటింగ్",
    descriptionEn: "Custom Telugu & English wedding welcome flex boards, event backdrops and shop signage.",
    descriptionTe: "తెలుగు & ఇంగ్లీష్‌లో వివాహ స్వాగత బ్యానర్లు, వేడుకల బ్యాక్‌డ్రాప్స్ మరియు షాప్ సైనేజ్.",
    samplePhoto: "flex",
    imageUrl: "",
  },
];

export const DEFAULT_PRODUCTS: PublicProductDTO[] = [
  {
    id: 1,
    nameEn: "Wooden photo frames",
    nameTe: "చెక్క ఫోటో ఫ్రేమ్స్",
    category: "frames",
    sizesEn: "8×12, 12×18, 16×24 in",
    sizesTe: "8×12, 12×18, 16×24 అంగుళాలు",
    priceInr: 450,
    descriptionEn: "Handcrafted teak and walnut-finish frames with crisp matte or textured print mounting.",
    descriptionTe: "అందమైన ప్రింట్ మౌంటింగ్‌తో టేకు మరియు వాల్‌నట్ ఫినిష్ చెక్క ఫోటో ఫ్రేమ్స్.",
    samplePhoto: "frames",
    imageUrl: "",
  },
  {
    id: 2,
    nameEn: "Glass & acrylic wall frames",
    nameTe: "గ్లాస్ & అక్రిలిక్ వాల్ ఫ్రేమ్స్",
    category: "frames",
    sizesEn: "12×18, 20×30 in",
    sizesTe: "12×18, 20×30 అంగుళాలు",
    priceInr: 950,
    descriptionEn: "Modern borderless acrylic blocks and classic gold-trimmed wall frames for weddings and homes.",
    descriptionTe: "వివాహాలు మరియు ఇళ్ల కోసం ఆధునిక అక్రిలిక్ బ్లాక్స్, గోల్డ్ ట్రిమ్ వాల్ ఫ్రేమ్స్.",
    samplePhoto: "frames",
    imageUrl: "",
  },
  {
    id: 3,
    nameEn: "Glossy & matte photo lamination",
    nameTe: "గ్లాసీ & మ్యాట్ ఫోటో లామినేషన్",
    category: "lamination",
    sizesEn: "A4, 12×18, 16×24 in",
    sizesTe: "A4, 12×18, 16×24 అంగుళాలు",
    priceInr: 250,
    descriptionEn: "Moisture-resistant glossy and anti-glare matte lamination to keep cherished prints vibrant.",
    descriptionTe: "ఫోటోలు ఎప్పటికీ కొత్తగా ఉండేలా తేమ నిరోధక గ్లాసీ మరియు మ్యాట్ లామినేషన్.",
    samplePhoto: "lamination",
    imageUrl: "",
  },
  {
    id: 4,
    nameEn: "Wooden plaque & sparkle lamination",
    nameTe: "వుడెన్ ప్లాక్ & స్పార్కిల్ లామినేషన్",
    category: "lamination",
    sizesEn: "10×15, 12×18 in",
    sizesTe: "10×15, 12×18 అంగుళాలు",
    priceInr: 550,
    descriptionEn: "Thick MDF wooden plaque mounting with velvet, glitter, or crystal lamination finishes.",
    descriptionTe: "వెల్వెట్, స్పార్కిల్ లేదా క్రిస్టల్ ఫినిష్‌తో మన్నికైన వుడెన్ ప్లాక్ లామినేషన్.",
    samplePhoto: "lamination",
    imageUrl: "",
  },
  {
    id: 5,
    nameEn: "Wedding & event flex banners",
    nameTe: "వివాహ & వేడుకల ఫ్లెక్స్ బ్యానర్లు",
    category: "flex",
    sizesEn: "6×4, 10×4, 12×8 ft",
    sizesTe: "6×4, 10×4, 12×8 అడుగులు",
    priceInr: 600,
    descriptionEn: "Custom bilingual Telugu and English wedding welcome boards, birthday banners and stage backdrops.",
    descriptionTe: "తెలుగు & ఇంగ్లీష్‌లో వివాహ స్వాగత బోర్డులు, పుట్టినరోజు మరియు వేదిక ఫ్లెక్స్ బ్యానర్లు.",
    samplePhoto: "flex",
    imageUrl: "",
  },
  {
    id: 6,
    nameEn: "Shop star flex & roll-up standees",
    nameTe: "షాప్ స్టార్ ఫ్లెక్స్ & స్టాండీలు",
    category: "flex",
    sizesEn: "8×3, 10×4 ft & 6×3 ft standee",
    sizesTe: "8×3, 10×4 అడుగులు & 6×3 అడుగుల స్టాండీ",
    priceInr: 850,
    descriptionEn: "High-contrast outdoor star flex signage, backlit boards and portable roll-up standees.",
    descriptionTe: "దుకాణాలకు ఆకర్షణీయమైన స్టార్ ఫ్లెక్స్ బోర్డులు మరియు పోర్టబుల్ రోల్-అప్ స్టాండీలు.",
    samplePhoto: "flex",
    imageUrl: "",
  },
  {
    id: 7,
    nameEn: "Custom Karizma & layflat albums",
    nameTe: "కస్టమ్ కరిష్మా & లేఫ్లాట్ ఆల్బమ్స్",
    category: "albums",
    sizesEn: "12×36 in · 30–60 sheets",
    sizesTe: "12×36 అంగుళాలు · 30–60 షీట్లు",
    priceInr: 4500,
    descriptionEn: "Seamless panoramic wedding album printing with custom acrylic or leatherette covers.",
    descriptionTe: "కస్టమ్ అక్రిలిక్ లేదా లెదర్ కవర్లతో నాణ్యమైన వివాహ ఆల్బమ్ ప్రింటింగ్.",
    samplePhoto: "gifts",
    imageUrl: "",
  },
  {
    id: 8,
    nameEn: "Photo mugs, pillows & gift prints",
    nameTe: "ఫోటో మగ్స్, పిల్లోస్ & గిఫ్ట్ ప్రింట్స్",
    category: "gifts",
    sizesEn: "Custom sizes & gift combos",
    sizesTe: "కస్టమ్ సైజులు & గిఫ్ట్ కాంబోలు",
    priceInr: 350,
    descriptionEn: "Personalized ceramic mugs, tabletop calendars, crystal blocks and keepsake photo gifts.",
    descriptionTe: "వ్యక్తిగత ఫోటో మగ్స్, టేబుల్ క్యాలెండర్లు, క్రిస్టల్ బ్లాక్స్ మరియు గిఫ్ట్ ప్రింట్లు.",
    samplePhoto: "gifts",
    imageUrl: "",
  },
];

export const DEFAULT_PACKAGES: PublicPackageDTO[] = [
  {
    id: 1,
    nameEn: "Studio portrait session",
    nameTe: "స్టూడియో పోర్ట్రెయిట్ సెషన్",
    priceInr: 2500,
    featuresEn: "One-hour studio session\nEdited digital photographs\nSelected laminated prints",
    featuresTe: "ఒక గంట స్టూడియో షూట్\nఎడిట్ చేసిన డిజిటల్ ఫోటోలు\nఎంపిక చేసిన లామినేషన్ ప్రింట్లు",
    rulesEn: "",
    rulesTe: "",
    serviceKey: "Portrait",
    featured: false,
  },
  {
    id: 2,
    nameEn: "Event celebration coverage",
    nameTe: "ఈవెంట్ వేడుక కవరేజ్",
    priceInr: 12000,
    featuresEn: "Up to four hours coverage\nCandid & traditional photography\nHigh-resolution digital gallery",
    featuresTe: "నాలుగు గంటల వరకు కవరేజ్\nక్యాండిడ్ & సంప్రదాయ ఫోటోగ్రఫీ\nహై-రిజల్యూషన్ డిజిటల్ గ్యాలరీ",
    rulesEn: "",
    rulesTe: "",
    serviceKey: "Events",
    featured: true,
  },
  {
    id: 3,
    nameEn: "Complete wedding story",
    nameTe: "సంపూర్ణ వివాహ కథ",
    priceInr: 35000,
    featuresEn: "Full-day wedding photography\nCandid + traditional coverage\nCurated Karizma album & online gallery",
    featuresTe: "పూర్తి రోజు వివాహ ఫోటోగ్రఫీ\nక్యాండిడ్ + సంప్రదాయ కవరేజ్\nకరిష్మా ఆల్బమ్ & ఆన్‌లైన్ గ్యాలరీ",
    rulesEn: "",
    rulesTe: "",
    serviceKey: "Wedding",
    featured: false,
  },
];

export const DEFAULT_GALLERY: PublicGalleryDTO[] = [
  { id: 1, titleEn: "Wedding traditions", titleTe: "వివాహ సంప్రదాయాలు", category: "wedding", mediaType: "photo", samplePhoto: "wedding", imageUrl: "", videoUrl: "" },
  { id: 2, titleEn: "Bridal moments", titleTe: "పెళ్లికూతురు క్షణాలు", category: "wedding", mediaType: "photo", samplePhoto: "bridal", imageUrl: "", videoUrl: "" },
  { id: 3, titleEn: "Engagement stories", titleTe: "నిశ్చితార్థ కథలు", category: "engagement", mediaType: "photo", samplePhoto: "engagement", imageUrl: "", videoUrl: "" },
  { id: 4, titleEn: "Celebration details", titleTe: "వేడుకల అందాలు", category: "events", mediaType: "photo", samplePhoto: "events", imageUrl: "", videoUrl: "" },
  { id: 5, titleEn: "Studio portrait", titleTe: "స్టూడియో పోర్ట్రెయిట్", category: "portrait", mediaType: "photo", samplePhoto: "portrait", imageUrl: "", videoUrl: "" },
  { id: 6, titleEn: "Behind the lens", titleTe: "కెమెరా వెనుక", category: "studio", mediaType: "photo", samplePhoto: "studio", imageUrl: "", videoUrl: "" },
  {
    id: 7,
    titleEn: "Wedding highlight film",
    titleTe: "వివాహ హైలైట్ ఫిల్మ్",
    category: "videos",
    mediaType: "video",
    samplePhoto: "wedding",
    imageUrl: "",
    videoUrl: "https://www.instagram.com/anantha_digitalstudio/",
  },
  {
    id: 8,
    titleEn: "Pre-wedding cinematic teaser",
    titleTe: "ప్రీ-వెడ్డింగ్ సినిమాటిక్ టీజర్",
    category: "videos",
    mediaType: "video",
    samplePhoto: "engagement",
    imageUrl: "",
    videoUrl: "https://www.instagram.com/anantha_digitalstudio/",
  },
];

export const DEFAULT_TESTIMONIALS: PublicTestimonialDTO[] = [
  {
    id: 1,
    clientNameEn: "Malikipuram Wedding Family",
    clientNameTe: "మలికిపురం వివాహ కుటుంబం",
    quoteEn: "“Every sacred ritual and candid smile was captured with warmth and timeless grace.”",
    quoteTe: "“వివాహ వేడుకలోని ప్రతి ఆచారం, సహజమైన చిరునవ్వులను ఎంతో అందంగా బంధించారు.”",
    rating: 5,
  },
  {
    id: 2,
    clientNameEn: "Studio Portrait & Print Client",
    clientNameTe: "స్టూడియో పోర్ట్రెయిట్ & ప్రింట్ కస్టమర్",
    quoteEn: "“From comfortable family portraits to custom wooden frames, the finish exceeded expectations.”",
    quoteTe: "“సౌకర్యవంతమైన కుటుంబ పోర్ట్రెయిట్ షూట్ నుంచి చెక్క ఫ్రేమ్స్ వరకు నాణ్యత అద్భుతంగా ఉంది.”",
    rating: 5,
  },
];

export type Lang = "en" | "te";
export type Theme = "light" | "dark";

export function pickText(lang: Lang, en: string, te?: string | null): string {
  return lang === "te" ? te || en : en;
}

export function formatInr(amount: number): string {
  return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
}

export const PRODUCT_CATEGORY_LABELS: Record<string, [string, string]> = {
  frames: ["Photo frames", "ఫోటో ఫ్రేమ్స్"],
  lamination: ["Laminations", "లామినేషన్లు"],
  flex: ["Flex banners", "ఫ్లెక్స్ బ్యానర్లు"],
  albums: ["Albums", "ఆల్బమ్స్"],
  gifts: ["Gifts", "గిఫ్ట్స్"],
};

export const GALLERY_CATEGORY_LABELS: Record<string, [string, string]> = {
  wedding: ["Weddings", "వివాహాలు"],
  engagement: ["Engagement", "నిశ్చితార్థం"],
  events: ["Events", "వేడుకలు"],
  portrait: ["Portraits", "పోర్ట్రెయిట్‌లు"],
  studio: ["Studio", "స్టూడియో"],
  videos: ["Videos", "వీడియోలు"],
};

export const ENQUIRY_STATUS_LABELS: Record<string, [string, string]> = {
  New: ["New", "కొత్తది"],
  Contacted: ["Contacted", "సంప్రదించారు"],
  Converted: ["Converted", "బుకింగ్‌గా మార్చారు"],
  Closed: ["Closed", "ముగిసింది"],
};

export const BOOKING_STATUS_LABELS: Record<string, [string, string]> = {
  Pending: ["Pending", "పెండింగ్"],
  Confirmed: ["Confirmed", "నిర్ధారిత"],
  Completed: ["Completed", "పూర్తయింది"],
  Cancelled: ["Cancelled", "రద్దు"],
};

export const PAYMENT_STATUS_LABELS: Record<string, [string, string]> = {
  Unpaid: ["Unpaid", "చెల్లించలేదు"],
  "Advance Paid": ["Advance Paid", "అడ్వాన్స్ చెల్లించారు"],
  Paid: ["Paid", "పూర్తిగా చెల్లించారు"],
  Refunded: ["Refunded", "రీఫండ్ చేయబడింది"],
};

export function productServiceKeyForCategory(category: string): string {
  if (category === "flex") return "Flex banners";
  if (category === "frames") return "Photo frames";
  if (category === "lamination") return "Photo lamination";
  return "Albums";
}

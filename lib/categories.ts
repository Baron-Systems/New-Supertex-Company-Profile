export const CATEGORIES = [
  "surgical-or",
  "sutures",
  "infection-ppe",
  "wound-care",
  "anesthesia-respiratory",
  "critical-care",
  "urology",
  "gynecology",
  "cardiology",
  "diabetes",
  "laboratory",
  "orthopedics",
  "patient-care",
  "apparel-footwear",
] as const;

export type CategoryKey = (typeof CATEGORIES)[number];

export function isCategory(v: unknown): v is CategoryKey {
  return typeof v === "string" && (CATEGORIES as readonly string[]).includes(v);
}

/** English labels, used by the admin UI. Public labels come from the dictionaries. */
export const CATEGORY_LABEL_EN: Record<CategoryKey, string> = {
  "surgical-or": "Surgical & Operating Room",
  sutures: "Surgical Sutures",
  "infection-ppe": "Infection Prevention & PPE",
  "wound-care": "Wound Care",
  "anesthesia-respiratory": "Anesthesia & Respiratory",
  "critical-care": "Critical Care & ICU",
  urology: "Urology",
  gynecology: "Gynecology & Obstetrics",
  cardiology: "Cardiology",
  diabetes: "Diabetes Care",
  laboratory: "Laboratory & Diagnostics",
  orthopedics: "Orthopedics",
  "patient-care": "Patient Care & General Hospital",
  "apparel-footwear": "Medical Apparel & Footwear",
};

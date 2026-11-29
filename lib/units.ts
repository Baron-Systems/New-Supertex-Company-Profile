/** Units a customer can pick for each product in a quote request. */
export const UNITS = [
  { key: "piece", en: "Piece", ar: "قطعة" },
  { key: "box", en: "Box", ar: "علبة" },
  { key: "carton", en: "Carton", ar: "كرتونة" },
  { key: "pack", en: "Pack", ar: "باكيت" },
  { key: "bag", en: "Bag", ar: "كيس" },
  { key: "bottle", en: "Bottle", ar: "زجاجة" },
  { key: "vial", en: "Vial", ar: "فيال" },
  { key: "ampoule", en: "Ampoule", ar: "أمبولة" },
  { key: "tube", en: "Tube", ar: "أنبوب" },
  { key: "roll", en: "Roll", ar: "لفّة" },
  { key: "pair", en: "Pair", ar: "زوج" },
  { key: "set", en: "Set", ar: "طقم" },
  { key: "kit", en: "Kit", ar: "عُدّة" },
  { key: "liter", en: "Liter", ar: "لتر" },
  { key: "kg", en: "Kilogram", ar: "كيلوغرام" },
  { key: "meter", en: "Meter", ar: "متر" },
] as const;

export type UnitKey = (typeof UNITS)[number]["key"];
export const UNIT_KEYS = UNITS.map((u) => u.key) as [UnitKey, ...UnitKey[]];
export const DEFAULT_UNIT: UnitKey = "piece";
export const MAX_QTY = 1_000_000;

/** Parse the stored comma list into known unit keys, in catalog order; never empty. */
export function parseUnits(raw: string | null | undefined): UnitKey[] {
  const set = new Set(String(raw ?? "").split(","));
  const out = UNIT_KEYS.filter((k) => set.has(k));
  return out.length ? out : [DEFAULT_UNIT];
}

export const isUnit = (v: unknown): v is UnitKey => typeof v === "string" && (UNIT_KEYS as string[]).includes(v);
export const unitLabel = (key: string, locale: "ar" | "en") => UNITS.find((u) => u.key === key)?.[locale] ?? key;

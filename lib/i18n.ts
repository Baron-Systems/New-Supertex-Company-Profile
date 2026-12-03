import "server-only";
import en from "@/dictionaries/en.json";
import ar from "@/dictionaries/ar.json";

export const LOCALES = ["en", "ar"] as const;
export type Locale = (typeof LOCALES)[number];
export type Dictionary = typeof en;

const dicts: Record<Locale, Dictionary> = { en, ar: ar as Dictionary };

export function isLocale(v: string): v is Locale {
  return (LOCALES as readonly string[]).includes(v);
}

export function getDictionary(locale: Locale): Dictionary {
  return dicts[locale];
}

export const dirOf = (l: Locale) => (l === "ar" ? "rtl" : "ltr");

type PageKey = "about" | "solutions" | "distribution" | "manufacturers" | "contact" | "news";

/** Metadata for the inner pages, with hreflang alternates. */
export function pageMetadata(locale: string, key: PageKey) {
  if (!isLocale(locale)) return {};
  const p = getDictionary(locale).pages[key];
  return {
    title: p.title,
    description: p.lead,
    alternates: { canonical: `/${locale}/${key}`, languages: { ar: `/ar/${key}`, en: `/en/${key}` } },
  };
}

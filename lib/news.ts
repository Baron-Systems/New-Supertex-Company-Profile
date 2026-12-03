import "server-only";
import type { News } from "@prisma/client";
import { db } from "@/lib/db";
import type { Locale } from "@/lib/i18n";

export const NEWS_PAGE_SIZE = 9;

export type NewsCard = { slug: string; title: string; excerpt: string; image: string | null; date: Date };

/** Published articles that exist in this language (English needs an English title). */
function visibleWhere(locale: Locale) {
  return { published: true, publishedAt: { lte: new Date() }, ...(locale === "en" ? { titleEn: { not: "" } } : {}) };
}

/** First lines of the body when no summary was written. */
function autoExcerpt(body: string, max = 180) {
  const text = body.replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max).replace(/\s+\S*$/, "")}…` : text;
}

export function localize(n: News, locale: Locale) {
  const ar = locale === "ar";
  const title = ar ? n.titleAr : n.titleEn;
  const body = ar ? n.bodyAr : n.bodyEn || n.bodyAr;
  const excerpt = (ar ? n.excerptAr : n.excerptEn) || autoExcerpt(body);
  return { title, body, excerpt };
}

function toCard(n: News, locale: Locale): NewsCard {
  const { title, excerpt } = localize(n, locale);
  return { slug: n.slug, title, excerpt, image: n.image, date: n.publishedAt };
}

export async function listNews(locale: Locale, page = 1) {
  const where = visibleWhere(locale);
  const [total, rows] = await Promise.all([
    db.news.count({ where }),
    db.news.findMany({ where, orderBy: [{ publishedAt: "desc" }, { id: "desc" }], skip: (page - 1) * NEWS_PAGE_SIZE, take: NEWS_PAGE_SIZE }),
  ]);
  return { total, pages: Math.max(1, Math.ceil(total / NEWS_PAGE_SIZE)), items: rows.map((n) => toCard(n, locale)) };
}

export async function getNews(slug: string, locale: Locale) {
  return db.news.findFirst({ where: { slug, ...visibleWhere(locale) } });
}

export async function otherNews(locale: Locale, exceptId: number, take = 3) {
  const rows = await db.news.findMany({
    where: { ...visibleWhere(locale), id: { not: exceptId } },
    orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
    take,
  });
  return rows.map((n) => toCard(n, locale));
}

export async function publicNewsSlugs() {
  return db.news.findMany({ where: { published: true, publishedAt: { lte: new Date() } }, select: { slug: true, titleEn: true } });
}

/** "3 December 2026" / "3 ديسمبر 2026", Latin digits in both languages, Hebron time. */
export function formatNewsDate(d: Date, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-u-nu-latn" : "en-GB", {
    day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Hebron",
  }).format(d);
}

export async function latestNews(locale: Locale, take = 3) {
  const rows = await db.news.findMany({ where: visibleWhere(locale), orderBy: [{ publishedAt: "desc" }, { id: "desc" }], take });
  return rows.map((n) => toCard(n, locale));
}

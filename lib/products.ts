import "server-only";
import { db } from "@/lib/db";
import { CATEGORIES, isCategory, type CategoryKey } from "@/lib/categories";
import type { Dictionary } from "@/lib/i18n";
import type { CardProduct } from "@/components/ProductCard";
import { parseUnits } from "@/lib/units";

const order = [{ sortOrder: "asc" as const }, { createdAt: "desc" as const }];

/** Categories the admin has hidden from the public site. */
export async function hiddenCategories(): Promise<CategoryKey[]> {
  const rows = await db.categorySetting.findMany({ where: { hidden: true }, select: { key: true } });
  return rows.map((r) => r.key).filter(isCategory);
}

/** Categories shown on the public site, in catalog order. */
export async function visibleCategories(): Promise<CategoryKey[]> {
  const hidden = new Set(await hiddenCategories());
  return CATEGORIES.filter((k) => !hidden.has(k));
}

/** Filter for products visitors may see: published and not in a hidden category. */
export async function publicWhere() {
  return { published: true, category: { notIn: await hiddenCategories() } };
}

export async function categoryCounts() {
  const rows = await db.product.groupBy({ by: ["category"], where: await publicWhere(), _count: { _all: true } });
  const out: Partial<Record<CategoryKey, number>> = {};
  for (const r of rows) if (isCategory(r.category)) out[r.category] = r._count._all;
  return out;
}

function toCard(t: Dictionary, p: { slug: string; nameEn: string; nameAr: string; image: string | null; category: string; units: string }): CardProduct {
  const label = isCategory(p.category) ? t.portfolio.items[p.category].name : "";
  return { slug: p.slug, nameEn: p.nameEn, nameAr: p.nameAr, image: p.image, categoryLabel: label, units: parseUnits(p.units) };
}

export async function featuredProducts(t: Dictionary) {
  const rows = await db.product.findMany({ where: { ...(await publicWhere()), featured: true }, orderBy: order, take: 8 });
  return rows.map((p) => toCard(t, p));
}

export async function listProducts(t: Dictionary, category?: CategoryKey, q?: string) {
  const query = q?.trim().slice(0, 80);
  const rows = await db.product.findMany({
    where: {
      ...(await publicWhere()),
      ...(category ? { category } : {}),
      ...(query ? { OR: [{ nameEn: { contains: query } }, { nameAr: { contains: query } }, { descriptionEn: { contains: query } }, { descriptionAr: { contains: query } }] } : {}),
    },
    orderBy: order,
  });
  return rows.map((p) => toCard(t, p));
}

/** One row of products per category that has products (home page), most stocked categories first. */
export async function categoryRows(t: Dictionary, perRow = 10, maxRows = 6) {
  const counts = await categoryCounts();
  const keys = CATEGORIES.filter((k) => (counts[k] ?? 0) > 0).sort((a, b) => (counts[b] ?? 0) - (counts[a] ?? 0)).slice(0, maxRows);
  return Promise.all(
    keys.map(async (key) => {
      const rows = await db.product.findMany({ where: { ...(await publicWhere()), category: key }, orderBy: order, take: perRow });
      return { key, total: counts[key] ?? 0, products: rows.map((p) => toCard(t, p)) };
    }),
  );
}

export async function getProduct(slug: string) {
  return db.product.findFirst({ where: { ...(await publicWhere()), slug } });
}

export async function relatedProducts(t: Dictionary, category: string, exceptId: number) {
  const rows = await db.product.findMany({ where: { ...(await publicWhere()), category, NOT: { id: exceptId } }, orderBy: order, take: 4 });
  return rows.map((p) => toCard(t, p));
}

export async function activeBanners() {
  return db.banner.findMany({ where: { active: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], take: 8 });
}

export async function allBrands() {
  return db.brand.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
}

export async function categoryImages() {
  const rows = await db.categorySetting.findMany();
  const out: Partial<Record<CategoryKey, string>> = {};
  for (const r of rows) if (isCategory(r.key) && r.image) out[r.key] = r.image;
  return out;
}

export { CATEGORIES };

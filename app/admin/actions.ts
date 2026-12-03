"use server";

import { z } from "zod";
import { UNIT_KEYS, parseUnits } from "@/lib/units";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { CATEGORIES } from "@/lib/categories";
import { deleteImage, saveImage } from "@/lib/images";
import {
  checkCredentials, clearFailures, clientIp, endSession, isRateLimited, recordFailure, requireAdmin, startSession,
} from "@/lib/auth";

/* ---------- auth ---------- */

export type LoginState = { error?: string };

export async function loginAction(_prev: LoginState, form: FormData): Promise<LoginState> {
  const ip = await clientIp();
  if (await isRateLimited(ip)) return { error: "Too many failed attempts. Try again in 15 minutes." };

  const user = String(form.get("username") ?? "").slice(0, 100);
  const pass = String(form.get("password") ?? "").slice(0, 200);
  if (!(await checkCredentials(user, pass))) {
    await recordFailure(ip);
    return { error: "Incorrect username or password." };
  }
  await clearFailures(ip);
  await startSession();
  redirect("/admin");
}

export async function logoutAction() {
  await endSession();
  redirect("/admin/login");
}

/* ---------- products ---------- */

const productSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  nameEn: z.string().trim().min(2, "Required").max(200),
  nameAr: z.string().trim().min(2, "Required").max(200),
  category: z.enum(CATEGORIES, "Choose a category"),
  descriptionEn: z.string().trim().max(5000),
  descriptionAr: z.string().trim().max(5000),
  origin: z.string().trim().max(100),
  sortOrder: z.coerce.number().int().min(-9999).max(9999),
  featured: z.boolean(),
  published: z.boolean(),
  units: z.array(z.enum(UNIT_KEYS)).min(1, "Choose at least one unit"),
});

export type ProductFormState = { error?: string; fieldErrors?: Record<string, string[] | undefined> };

function slugify(s: string) {
  return (
    s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase()
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "product"
  );
}

async function uniqueSlug(base: string) {
  let slug = base;
  for (let i = 2; await db.product.findUnique({ where: { slug }, select: { id: true } }); i++) slug = `${base}-${i}`;
  return slug;
}

function refreshPublic() {
  revalidatePath("/[locale]", "layout");
  revalidatePath("/admin");
}

export async function saveProductAction(_prev: ProductFormState, form: FormData): Promise<ProductFormState> {
  await requireAdmin();

  const parsed = productSchema.safeParse({
    id: form.get("id") || undefined,
    nameEn: form.get("nameEn") ?? "",
    nameAr: form.get("nameAr") ?? "",
    category: form.get("category") ?? "",
    descriptionEn: form.get("descriptionEn") ?? "",
    descriptionAr: form.get("descriptionAr") ?? "",
    origin: form.get("origin") ?? "",
    sortOrder: form.get("sortOrder") || 0,
    featured: form.get("featured") === "on",
    published: form.get("published") === "on",
    units: form.getAll("units").map(String),
  });
  if (!parsed.success) {
    return { error: "Please fix the highlighted fields.", fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const { id, origin, ...data } = parsed.data;

  const existing = id ? await db.product.findUnique({ where: { id } }) : null;
  if (id && !existing) return { error: "This product no longer exists." };

  let image = existing?.image ?? null;
  const file = form.get("image");
  if (file && typeof file === "object" && "arrayBuffer" in file && file.size > 0) {
    const saved = await saveImage(file);
    if (!saved.ok) return { error: saved.error, fieldErrors: { image: [saved.error] } };
    image = saved.name;
  } else if (form.get("removeImage") === "on") {
    image = null;
  }

  const values = { ...data, units: parseUnits(data.units.join(",")).join(","), origin: origin || null, image };
  if (existing) {
    await db.product.update({ where: { id: existing.id }, data: values });
    if (existing.image && existing.image !== image) await deleteImage(existing.image);
  } else {
    await db.product.create({ data: { ...values, slug: await uniqueSlug(slugify(data.nameEn)) } });
  }

  refreshPublic();
  redirect(`/admin?saved=${existing ? "updated" : "created"}`);
}

export async function deleteProductAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  if (!Number.isInteger(id)) return;
  const p = await db.product.findUnique({ where: { id } });
  if (!p) return;
  await db.product.delete({ where: { id } });
  await deleteImage(p.image);
  refreshPublic();
}

export async function toggleProductAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  const field = form.get("field");
  if (!Number.isInteger(id) || (field !== "published" && field !== "featured")) return;
  const p = await db.product.findUnique({ where: { id }, select: { published: true, featured: true } });
  if (!p) return;
  await db.product.update({ where: { id }, data: { [field]: !p[field] } });
  refreshPublic();
}

/* ---------- quote requests ---------- */

export async function toggleRequestAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  if (!Number.isInteger(id)) return;
  const r = await db.quoteRequest.findUnique({ where: { id }, select: { handled: true } });
  if (!r) return;
  await db.quoteRequest.update({ where: { id }, data: { handled: !r.handled } });
  revalidatePath("/admin", "layout");
}

export async function deleteRequestAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  if (!Number.isInteger(id)) return;
  await db.quoteRequest.deleteMany({ where: { id } });
  revalidatePath("/admin", "layout");
}

/* ---------- shared helpers for banners, brands, category photos ---------- */

export type SimpleFormState = { error?: string; ok?: boolean };

function uploadedFile(form: FormData, key: string) {
  const f = form.get(key);
  return f && typeof f === "object" && "arrayBuffer" in f && f.size > 0 ? f : null;
}

const linkSchema = z
  .string().trim().max(300)
  .refine((v) => v === "" || v.startsWith("/") || /^https?:\/\/[^\s]+$/i.test(v), "Link must start with / or https://")
  .refine((v) => !v.startsWith("//"), "Link must start with / or https://");

/* ---------- banners (home slider) ---------- */

const bannerSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  titleAr: z.string().trim().min(2, "Arabic title is required").max(120),
  titleEn: z.string().trim().min(2, "English title is required").max(120),
  subtitleAr: z.string().trim().max(240),
  subtitleEn: z.string().trim().max(240),
  ctaAr: z.string().trim().max(40),
  ctaEn: z.string().trim().max(40),
  link: linkSchema,
  sortOrder: z.coerce.number().int().min(-999).max(999),
  active: z.boolean(),
});

export async function saveBannerAction(_prev: SimpleFormState, form: FormData): Promise<SimpleFormState> {
  await requireAdmin();
  const parsed = bannerSchema.safeParse({
    id: form.get("id") || undefined,
    titleAr: form.get("titleAr") ?? "", titleEn: form.get("titleEn") ?? "",
    subtitleAr: form.get("subtitleAr") ?? "", subtitleEn: form.get("subtitleEn") ?? "",
    ctaAr: form.get("ctaAr") ?? "", ctaEn: form.get("ctaEn") ?? "",
    link: form.get("link") ?? "", sortOrder: form.get("sortOrder") || 0, active: form.get("active") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the fields." };
  const { id, ...data } = parsed.data;
  const existing = id ? await db.banner.findUnique({ where: { id } }) : null;
  if (id && !existing) return { error: "This banner no longer exists." };

  let image = existing?.image ?? "";
  const file = uploadedFile(form, "image");
  if (file) {
    const saved = await saveImage(file);
    if (!saved.ok) return { error: saved.error };
    image = saved.name;
  }
  if (!image) return { error: "Please choose a banner image (wide photo, at least 1600px)." };

  if (existing) {
    await db.banner.update({ where: { id: existing.id }, data: { ...data, image } });
    if (existing.image !== image) await deleteImage(existing.image);
  } else {
    await db.banner.create({ data: { ...data, image } });
  }
  revalidatePath("/[locale]", "layout");
  redirect("/admin/banners?saved=1");
}

export async function toggleBannerAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  const b = Number.isInteger(id) ? await db.banner.findUnique({ where: { id } }) : null;
  if (!b) return;
  await db.banner.update({ where: { id }, data: { active: !b.active } });
  revalidatePath("/[locale]", "layout");
  revalidatePath("/admin/banners");
}

export async function deleteBannerAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  const b = Number.isInteger(id) ? await db.banner.findUnique({ where: { id } }) : null;
  if (!b) return;
  await db.banner.delete({ where: { id } });
  await deleteImage(b.image);
  revalidatePath("/[locale]", "layout");
  revalidatePath("/admin/banners");
}

/* ---------- brands ---------- */

const brandSchema = z.object({
  name: z.string().trim().min(1, "Brand name is required").max(80),
  url: z.string().trim().max(300).refine((v) => v === "" || /^https?:\/\/[^\s]+$/i.test(v), "Website must start with https://"),
  sortOrder: z.coerce.number().int().min(-999).max(999),
});

export async function saveBrandAction(_prev: SimpleFormState, form: FormData): Promise<SimpleFormState> {
  await requireAdmin();
  const parsed = brandSchema.safeParse({ name: form.get("name") ?? "", url: form.get("url") ?? "", sortOrder: form.get("sortOrder") || 0 });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the fields." };
  const file = uploadedFile(form, "logo");
  if (!file) return { error: "Please choose the brand logo (PNG with transparent background works best)." };
  const saved = await saveImage(file);
  if (!saved.ok) return { error: saved.error };
  await db.brand.create({ data: { ...parsed.data, logo: saved.name } });
  revalidatePath("/[locale]", "layout");
  revalidatePath("/admin/brands");
  return { ok: true };
}

export async function deleteBrandAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  const b = Number.isInteger(id) ? await db.brand.findUnique({ where: { id } }) : null;
  if (!b) return;
  await db.brand.delete({ where: { id } });
  await deleteImage(b.logo);
  revalidatePath("/[locale]", "layout");
  revalidatePath("/admin/brands");
}

/* ---------- category photos ---------- */

export async function toggleCategoryHiddenAction(form: FormData) {
  await requireAdmin();
  const key = String(form.get("key") ?? "");
  if (!(CATEGORIES as readonly string[]).includes(key)) return;
  const current = await db.categorySetting.findUnique({ where: { key } });
  const hidden = !current?.hidden;
  await db.categorySetting.upsert({ where: { key }, create: { key, hidden }, update: { hidden } });
  revalidatePath("/[locale]", "layout");
  revalidatePath("/admin", "layout");
}

export async function saveCategoryImageAction(_prev: SimpleFormState, form: FormData): Promise<SimpleFormState> {
  await requireAdmin();
  const key = String(form.get("key") ?? "");
  if (!(CATEGORIES as readonly string[]).includes(key)) return { error: "Unknown category." };
  const current = await db.categorySetting.findUnique({ where: { key } });
  let image: string | null = current?.image ?? null;
  if (form.get("remove") === "1") {
    image = null;
  } else {
    const file = uploadedFile(form, "image");
    if (!file) return { error: "Choose a photo first." };
    const saved = await saveImage(file);
    if (!saved.ok) return { error: saved.error };
    image = saved.name;
  }
  await db.categorySetting.upsert({ where: { key }, create: { key, image }, update: { image } });
  if (current?.image && current.image !== image) await deleteImage(current.image);
  revalidatePath("/[locale]", "layout");
  revalidatePath("/admin/categories");
  return { ok: true };
}

/* ---------- news ---------- */

const newsSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  titleAr: z.string().trim().min(3, "Required").max(200),
  titleEn: z.string().trim().max(200),
  excerptAr: z.string().trim().max(400),
  excerptEn: z.string().trim().max(400),
  bodyAr: z.string().trim().min(10, "Write the article text").max(20000),
  bodyEn: z.string().trim().max(20000),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date"),
  published: z.boolean(),
}).refine((v) => !v.bodyEn || v.titleEn, { message: "Add an English title, or leave the English text empty", path: ["titleEn"] });

export type NewsFormState = ProductFormState;

async function uniqueNewsSlug(base: string) {
  let slug = base;
  for (let i = 2; await db.news.findUnique({ where: { slug }, select: { id: true } }); i++) slug = `${base}-${i}`;
  return slug;
}

function refreshNews() {
  revalidatePath("/[locale]", "layout");
  revalidatePath("/admin/news");
}

export async function saveNewsAction(_prev: NewsFormState, form: FormData): Promise<NewsFormState> {
  await requireAdmin();
  const parsed = newsSchema.safeParse({
    id: form.get("id") || undefined,
    titleAr: form.get("titleAr") ?? "", titleEn: form.get("titleEn") ?? "",
    excerptAr: form.get("excerptAr") ?? "", excerptEn: form.get("excerptEn") ?? "",
    bodyAr: form.get("bodyAr") ?? "", bodyEn: form.get("bodyEn") ?? "",
    publishedAt: form.get("publishedAt") ?? "",
    published: form.get("published") === "on",
  });
  if (!parsed.success) {
    return { error: "Please fix the highlighted fields.", fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const { id, publishedAt, ...data } = parsed.data;
  const existing = id ? await db.news.findUnique({ where: { id } }) : null;
  if (id && !existing) return { error: "This article no longer exists." };

  let image = existing?.image ?? null;
  const file = uploadedFile(form, "image");
  if (file) {
    const saved = await saveImage(file);
    if (!saved.ok) return { error: saved.error, fieldErrors: { image: [saved.error] } };
    image = saved.name;
  } else if (form.get("removeImage") === "on") {
    image = null;
  }

  // Today → live now; a past day → midday; a future day → the start of that day (Hebron time).
  // Editing an article without changing its date keeps the original time.
  const todayHebron = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Hebron" }).format(new Date());
  const day = publishedAt === todayHebron ? new Date()
    : publishedAt < todayHebron ? new Date(`${publishedAt}T10:00:00Z`)
    : new Date(`${publishedAt}T00:00:00+02:00`);
  const sameDay = existing && new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Hebron" }).format(existing.publishedAt) === publishedAt;
  const values = { ...data, image, publishedAt: sameDay ? existing.publishedAt : day };

  if (existing) {
    await db.news.update({ where: { id: existing.id }, data: values });
    if (existing.image && existing.image !== image) await deleteImage(existing.image);
  } else {
    const base = data.titleEn ? slugify(data.titleEn) : `news-${publishedAt}`;
    await db.news.create({ data: { ...values, slug: await uniqueNewsSlug(base === "product" ? `news-${publishedAt}` : base) } });
  }
  refreshNews();
  redirect(`/admin/news?saved=${existing ? "updated" : "created"}`);
}

export async function toggleNewsAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  const n = Number.isInteger(id) ? await db.news.findUnique({ where: { id }, select: { published: true } }) : null;
  if (!n) return;
  await db.news.update({ where: { id }, data: { published: !n.published } });
  refreshNews();
}

export async function deleteNewsAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  const n = Number.isInteger(id) ? await db.news.findUnique({ where: { id } }) : null;
  if (!n) return;
  await db.news.delete({ where: { id } });
  await deleteImage(n.image);
  refreshNews();
}

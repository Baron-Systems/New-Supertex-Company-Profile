"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { clientIp } from "@/lib/auth";
import { MAX_QTY, UNIT_KEYS, parseUnits } from "@/lib/units";
import { publicWhere } from "@/lib/products";

export type QuoteState = { ok?: boolean; error?: "invalid" | "rateLimited" | "unitChanged"; fieldErrors?: Record<string, "required" | "phoneInvalid" | "invalid"> };

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  organization: z.string().trim().max(160),
  phone: z.string().trim().regex(/^[+0-9()\-\s]{7,20}$/),
  email: z.union([z.literal(""), z.string().trim().email().max(160)]),
  message: z.string().trim().max(3000),
  product: z.string().trim().max(2000),
  locale: z.enum(["ar", "en"]),
});

const itemsSchema = z.array(z.object({
  slug: z.string().trim().min(1).max(200),
  qty: z.number().int().min(1).max(MAX_QTY),
  unit: z.enum(UNIT_KEYS),
})).max(50);

function parseItems(raw: FormDataEntryValue | null) {
  try {
    return itemsSchema.safeParse(JSON.parse(String(raw ?? "[]") || "[]"));
  } catch {
    return itemsSchema.safeParse(null);
  }
}

const MAX_PER_HOUR = 5;

export async function submitQuoteAction(_prev: QuoteState, form: FormData): Promise<QuoteState> {
  // Honeypot: real visitors never see or fill this field.
  if (String(form.get("website") ?? "") !== "") return { ok: true };

  const parsed = schema.safeParse({
    name: form.get("name") ?? "",
    organization: form.get("organization") ?? "",
    phone: form.get("phone") ?? "",
    email: form.get("email") ?? "",
    message: form.get("message") ?? "",
    product: form.get("product") ?? "",
    locale: form.get("locale") === "en" ? "en" : "ar",
  });
  const items = parseItems(form.get("items"));
  if (!items.success) return { error: "invalid" };
  // Either a message or at least one product from the quote list is required.
  if (parsed.success && parsed.data.message.length < 5 && !parsed.data.product && items.data.length === 0) {
    return { error: "invalid", fieldErrors: { message: "required" } };
  }
  if (!parsed.success) {
    const fieldErrors: QuoteState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const k = String(issue.path[0]);
      fieldErrors[k] = k === "phone" && String(form.get("phone") ?? "").trim() ? "phoneInvalid" : issue.code === "too_small" ? "required" : "invalid";
    }
    return { error: "invalid", fieldErrors };
  }

  const ip = await clientIp();
  const recent = await db.quoteRequest.count({ where: { ip, createdAt: { gt: new Date(Date.now() - 3600_000) } } });
  if (recent >= MAX_PER_HOUR) return { error: "rateLimited" };

  // Names and allowed units come from the database, not from the browser.
  const products = await db.product.findMany({ where: { ...(await publicWhere()), slug: { in: items.data.map((i) => i.slug) } } });
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const saved = [];
  for (const it of items.data) {
    const p = bySlug.get(it.slug);
    if (!p) continue; // product removed or unpublished since it was added
    if (!parseUnits(p.units).includes(it.unit)) return { error: "unitChanged" };
    saved.push({ slug: p.slug, nameEn: p.nameEn, nameAr: p.nameAr, qty: it.qty, unit: it.unit });
  }
  if (saved.length === 0 && items.data.length > 0 && parsed.data.message.length < 5 && !parsed.data.product) {
    return { error: "invalid", fieldErrors: { message: "required" } };
  }

  await db.quoteRequest.create({ data: { ...parsed.data, items: JSON.stringify(saved), ip } });
  revalidatePath("/admin", "layout");
  return { ok: true };
}

import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { site } from "@/lib/site";
import { publicWhere } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await db.product.findMany({ where: await publicWhere(), select: { slug: true, updatedAt: true } });
  const pages = ["", "/about", "/products", "/solutions", "/distribution", "/manufacturers", "/contact", ...products.map((p) => `/products/${p.slug}`)];
  return pages.flatMap((p) =>
    (["ar", "en"] as const).map((l) => ({
      url: `${site.url}/${l}${p}`,
      alternates: { languages: { en: `${site.url}/en${p}`, ar: `${site.url}/ar${p}` } },
    })),
  );
}

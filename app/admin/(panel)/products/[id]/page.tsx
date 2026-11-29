import { parseUnits } from "@/lib/units";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { imageUrl } from "@/lib/image-url";
import ProductForm from "@/components/admin/ProductForm";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const p = await db.product.findUnique({ where: { id } });
  if (!p) notFound();
  return (
    <>
      <Link href="/admin" className="text-sm text-slate hover:text-brand">← Products</Link>
      <div className="mb-8 mt-2 flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-2xl font-semibold text-navy">Edit product</h1>
        <p className="num text-xs text-slate">URL: /products/{p.slug}</p>
      </div>
      <ProductForm
        product={{
          id: p.id, nameEn: p.nameEn, nameAr: p.nameAr, category: p.category, descriptionEn: p.descriptionEn,
          descriptionAr: p.descriptionAr, origin: p.origin ?? "", sortOrder: p.sortOrder, featured: p.featured,
          published: p.published, imageUrl: imageUrl(p.image), units: parseUnits(p.units),
        }}
      />
    </>
  );
}

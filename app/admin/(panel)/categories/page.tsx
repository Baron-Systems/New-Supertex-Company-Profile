import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { CATEGORIES, CATEGORY_LABEL_EN } from "@/lib/categories";
import { imageUrl } from "@/lib/image-url";
import { CategoryPhotoForm } from "@/components/admin/SimpleForms";

export default async function CategoriesPage() {
  await requireAdmin();
  const [rows, counts] = await Promise.all([
    db.categorySetting.findMany(),
    db.product.groupBy({ by: ["category"], _count: { _all: true } }),
  ]);
  const map = new Map(rows.map((r) => [r.key, r]));
  const countOf = new Map(counts.map((c) => [c.category, c._count._all]));
  const hiddenCount = rows.filter((r) => r.hidden).length;
  return (
    <>
      <h1 className="text-2xl font-bold text-navy">Categories</h1>
      <p className="mt-1 max-w-3xl text-sm text-slate">
        Hide a category to remove it, and all its products, from the website (menu, home page, catalog, search and product pages). Nothing is deleted: show it again at any time.
        Photos: once any visible category has a photo, the home page switches to photo tiles; categories without a photo keep their icon.
      </p>
      {hiddenCount > 0 && <p className="mt-3 text-sm font-medium text-navy">{hiddenCount} of {CATEGORIES.length} categories hidden.</p>}
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CATEGORIES.map((key) => (
          <li key={key}>
            <CategoryPhotoForm catKey={key} label={CATEGORY_LABEL_EN[key]} current={imageUrl(map.get(key)?.image)} hidden={!!map.get(key)?.hidden} count={countOf.get(key) ?? 0} />
          </li>
        ))}
      </ul>
    </>
  );
}

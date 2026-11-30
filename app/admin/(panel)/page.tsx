import Link from "next/link";
import { Plus, Package, Pencil } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { CATEGORIES, CATEGORY_LABEL_EN, isCategory } from "@/lib/categories";
import { imageUrl } from "@/lib/image-url";
import { DeleteForm, ToggleForm } from "@/components/admin/RowActions";

type Props = { searchParams: Promise<{ q?: string; category?: string; saved?: string }> };

export default async function AdminProducts({ searchParams }: Props) {
  await requireAdmin();
  const { q = "", category, saved } = await searchParams;
  const query = q.trim().slice(0, 100);
  const cat = isCategory(category) ? category : undefined;

  const [products, total, hiddenRows] = await Promise.all([
    db.product.findMany({
      where: {
        ...(cat ? { category: cat } : {}),
        ...(query ? { OR: [{ nameEn: { contains: query } }, { nameAr: { contains: query } }, { slug: { contains: query } }] } : {}),
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    db.product.count(),
    db.categorySetting.findMany({ where: { hidden: true }, select: { key: true } }),
  ]);
  const hidden = new Set(hiddenRows.map((r) => r.key));

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy">Products</h1>
          <p className="mt-1 text-sm text-slate">{total} in total · shown on the website when published</p>
        </div>
        <Link href="/admin/products/new" className="btn-primary"><Plus className="h-4 w-4" />Add product</Link>
      </div>

      {saved && (
        <p role="status" className="mt-6 rounded border border-teal/40 bg-teal-50 px-4 py-3 text-sm text-teal-700">
          Product {saved === "created" ? "added" : "updated"}.
        </p>
      )}

      <form className="mt-6 grid grid-cols-[1fr_auto] gap-3 sm:mt-8 sm:flex sm:flex-wrap" role="search">
        <input name="q" defaultValue={query} placeholder="Search by name…" className="field col-span-2 sm:max-w-xs" />
        <select name="category" defaultValue={cat ?? ""} className="field min-w-0 sm:max-w-xs">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL_EN[c]}{hidden.has(c) ? " (hidden)" : ""}</option>)}
        </select>
        <button className="btn-outline h-[46px]">Filter</button>
        {(query || cat) && <Link href="/admin" className="btn col-span-2 h-[46px] text-slate sm:col-auto">Clear</Link>}
      </form>

      {/* Phones: one card per product */}
      <ul className="mt-6 space-y-3 md:hidden">
        {products.length === 0 && (
          <li className="rounded border border-line bg-white px-4 py-12 text-center text-sm text-slate">
            {total === 0 ? "No products yet. Tap “Add product” to create the first one." : "No products match this filter."}
          </li>
        )}
        {products.map((p) => {
          const src = imageUrl(p.image);
          return (
            <li key={p.id} className="rounded border border-line bg-white p-4">
              <div className="flex gap-3">
                <Link href={`/admin/products/${p.id}`} className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded border border-line bg-paper">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {src ? <img src={src} alt="" className="h-full w-full object-contain" /> : <Package className="h-5 w-5 text-slate-400" />}
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={`/admin/products/${p.id}`} className="block font-semibold leading-snug text-navy">{p.nameEn}</Link>
                  <p className="font-ar text-sm text-slate"><bdi>{p.nameAr}</bdi></p>
                  <p className="mt-1 text-xs text-slate">
                    {isCategory(p.category) ? CATEGORY_LABEL_EN[p.category] : p.category}
                    {hidden.has(p.category) && <span className="ms-1.5 rounded-sm bg-paper px-1.5 py-0.5 text-[11px] font-semibold">Hidden category</span>}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3">
                <div className="flex items-center gap-4 text-xs font-medium text-slate">
                  <span className="flex items-center gap-2"><ToggleForm id={p.id} field="published" on={p.published} label={`Published: ${p.nameEn}`} />Published</span>
                  <span className="flex items-center gap-2"><ToggleForm id={p.id} field="featured" on={p.featured} label={`Featured: ${p.nameEn}`} />Featured</span>
                </div>
                <div className="flex items-center gap-1">
                  <Link href={`/admin/products/${p.id}`} className="flex h-9 w-9 items-center justify-center rounded text-slate hover:bg-paper hover:text-navy" aria-label={`Edit ${p.nameEn}`}>
                    <Pencil className="h-4 w-4" />
                  </Link>
                  <DeleteForm id={p.id} name={p.nameEn} />
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 hidden overflow-x-auto rounded border border-line bg-white md:block">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="border-b border-line bg-paper text-left text-xs font-semibold text-slate">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3 text-center">Published</th>
              <th className="px-4 py-3 text-center">Featured</th>
              <th className="px-4 py-3">Updated</th>
              <th className="px-4 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {products.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-14 text-center text-slate">
                {total === 0 ? "No products yet. Click “Add product” to create the first one." : "No products match this filter."}
              </td></tr>
            )}
            {products.map((p) => {
              const src = imageUrl(p.image);
              return (
                <tr key={p.id} className="align-middle">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded border border-line bg-paper">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {src ? <img src={src} alt="" className="h-full w-full object-contain" /> : <Package className="h-5 w-5 text-slate-400" />}
                      </div>
                      <div className="min-w-0">
                        <Link href={`/admin/products/${p.id}`} className="font-medium text-navy hover:text-brand">{p.nameEn}</Link>
                        <p className="font-ar text-slate" dir="rtl" style={{ textAlign: "left" }}>{p.nameAr}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate">{isCategory(p.category) ? CATEGORY_LABEL_EN[p.category] : p.category}{hidden.has(p.category) && <span className="ms-2 whitespace-nowrap rounded-sm bg-paper px-1.5 py-0.5 text-[11px] font-semibold text-slate" title="This category is hidden, so the product is not shown on the website">Hidden category</span>}</td>
                  <td className="px-4 py-3"><div className="flex justify-center"><ToggleForm id={p.id} field="published" on={p.published} label={`Published: ${p.nameEn}`} /></div></td>
                  <td className="px-4 py-3"><div className="flex justify-center"><ToggleForm id={p.id} field="featured" on={p.featured} label={`Featured: ${p.nameEn}`} /></div></td>
                  <td className="num px-4 py-3 text-slate">{p.updatedAt.toISOString().slice(0, 10)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      {p.published && (
                        <a href={`/en/products/${p.slug}`} target="_blank" className="flex h-8 items-center rounded px-2 text-xs text-slate hover:bg-paper hover:text-navy">View</a>
                      )}
                      <Link href={`/admin/products/${p.id}`} className="flex h-8 w-8 items-center justify-center rounded text-slate hover:bg-paper hover:text-navy" aria-label={`Edit ${p.nameEn}`}>
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <DeleteForm id={p.id} name={p.nameEn} />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-xs text-slate">Featured products (up to 8) appear on the home page. Lower “sort order” numbers appear first.</p>
    </>
  );
}

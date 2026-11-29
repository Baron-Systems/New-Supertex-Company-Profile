import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { imageUrl } from "@/lib/image-url";
import { BrandForm, DeleteBrand } from "@/components/admin/SimpleForms";

export default async function BrandsPage() {
  await requireAdmin();
  const brands = await db.brand.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
  return (
    <>
      <h1 className="text-2xl font-bold text-navy">Brands</h1>
      <p className="mt-1 text-sm text-slate">Logos shown on the home page. Add only brands whose supply relationship is formally confirmed. The section is hidden while this list is empty.</p>
      <h2 className="mb-3 mt-8 text-lg font-semibold text-navy">Add a brand</h2>
      <BrandForm />
      <h2 className="mb-3 mt-10 text-lg font-semibold text-navy">Brands ({brands.length})</h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {brands.length === 0 && <li className="col-span-full rounded border border-line bg-white p-8 text-center text-slate">No brands yet.</li>}
        {brands.map((b) => (
          <li key={b.id} className="rounded border border-line bg-white p-3">
            <div className="flex h-20 items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl(b.logo)!} alt={b.name} className="max-h-16 max-w-full object-contain" />
            </div>
            <div className="mt-2 flex items-center justify-between gap-2">
              <p className="truncate text-sm font-medium text-navy">{b.name}</p>
              <DeleteBrand id={b.id} name={b.name} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

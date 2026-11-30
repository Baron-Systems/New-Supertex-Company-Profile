"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useState } from "react";
import { ImagePlus } from "lucide-react";
import { saveProductAction, type ProductFormState } from "@/app/admin/actions";
import { CATEGORIES, CATEGORY_LABEL_EN } from "@/lib/categories";
import { DEFAULT_UNIT, UNITS, type UnitKey } from "@/lib/units";

export type ProductInput = {
  id?: number; nameEn: string; nameAr: string; category: string; descriptionEn: string; descriptionAr: string;
  origin: string; sortOrder: number; featured: boolean; published: boolean; imageUrl: string | null; units: UnitKey[];
};

const empty: ProductInput = {
  nameEn: "", nameAr: "", category: "", descriptionEn: "", descriptionAr: "", origin: "", sortOrder: 0,
  featured: false, published: true, imageUrl: null, units: [DEFAULT_UNIT],
};

export default function ProductForm({ product = empty }: { product?: ProductInput }) {
  const [state, action, pending] = useActionState<ProductFormState, FormData>(saveProductAction, {});
  const [preview, setPreview] = useState<string | null>(product.imageUrl);
  const [removed, setRemoved] = useState(false);
  const err = (k: string) => state.fieldErrors?.[k]?.[0];

  useEffect(() => () => { if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview); }, [preview]);

  const Label = ({ children, hint }: { children: React.ReactNode; hint?: string }) => (
    <span className="flex items-baseline justify-between text-sm font-medium text-navy">{children}{hint && <span className="text-xs font-normal text-slate">{hint}</span>}</span>
  );
  const Err = ({ k }: { k: string }) => (err(k) ? <span className="mt-1 block text-xs text-red-600">{err(k)}</span> : null);

  return (
    <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => action(fd)); }} className="grid gap-8 pb-28 lg:grid-cols-12 lg:pb-0">
      {product.id && <input type="hidden" name="id" value={product.id} />}

      <div className="space-y-8 lg:col-span-8">
        <fieldset className="rounded border border-line bg-white p-6">
          <legend className="px-1 text-sm font-semibold text-navy">Name & description</legend>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate">English</p>
              <label className="block">
                <Label>Product name</Label>
                <input name="nameEn" defaultValue={product.nameEn} required maxLength={200} aria-invalid={!!err("nameEn")} className="field mt-1.5" />
                <Err k="nameEn" />
              </label>
              <label className="block">
                <Label hint="optional">Description</Label>
                <textarea name="descriptionEn" defaultValue={product.descriptionEn} rows={7} maxLength={5000} className="field mt-1.5" />
              </label>
            </div>
            <div className="space-y-5" dir="rtl">
              <p className="font-ar text-xs font-semibold text-slate">العربية</p>
              <label className="block">
                <span className="font-ar text-sm font-medium text-navy">اسم المنتج</span>
                <input name="nameAr" defaultValue={product.nameAr} required maxLength={200} aria-invalid={!!err("nameAr")} className="field mt-1.5 font-ar" />
                <Err k="nameAr" />
              </label>
              <label className="block">
                <span className="font-ar text-sm font-medium text-navy">الوصف <span className="text-xs font-normal text-slate">(اختياري)</span></span>
                <textarea name="descriptionAr" defaultValue={product.descriptionAr} rows={7} maxLength={5000} className="field mt-1.5 font-ar" />
              </label>
            </div>
          </div>
        </fieldset>

        <fieldset className="rounded border border-line bg-white p-6">
          <legend className="px-1 text-sm font-semibold text-navy">Details</legend>
          <div className="grid gap-5 md:grid-cols-3">
            <label className="block md:col-span-2">
              <Label>Category</Label>
              <select name="category" defaultValue={product.category} required aria-invalid={!!err("category")} className="field mt-1.5">
                <option value="" disabled>Choose a category…</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL_EN[c]}</option>)}
              </select>
              <Err k="category" />
            </label>
            <label className="block">
              <Label hint="optional">Country of origin</Label>
              <input name="origin" defaultValue={product.origin} maxLength={100} placeholder="e.g. Germany" className="field mt-1.5" />
            </label>
            <label className="block">
              <Label hint="lower = first">Sort order</Label>
              <input name="sortOrder" type="number" defaultValue={product.sortOrder} min={-9999} max={9999} className="field mt-1.5" />
            </label>
          </div>
        </fieldset>

        <fieldset className="rounded border border-line bg-white p-6">
          <legend className="px-1 text-sm font-semibold text-navy">Units of measure</legend>
          <p className="text-sm text-slate">The units a customer can choose when requesting a quote for this product. The first checked unit (in this order) is the default.</p>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {UNITS.map((u) => (
              <label key={u.key} className="flex cursor-pointer items-center gap-2.5 rounded border border-line px-3 py-2 text-sm hover:border-brand has-[:checked]:border-brand has-[:checked]:bg-brand/5">
                <input type="checkbox" name="units" value={u.key} defaultChecked={product.units.includes(u.key)} />
                <span className="leading-tight"><span className="block font-medium text-navy">{u.en}</span><span className="font-ar text-xs text-slate">{u.ar}</span></span>
              </label>
            ))}
          </div>
          <Err k="units" />
        </fieldset>
      </div>

      <div className="space-y-8 lg:col-span-4">
        <fieldset className="rounded border border-line bg-white p-6">
          <legend className="px-1 text-sm font-semibold text-navy">Image</legend>
          <label className="flex aspect-square cursor-pointer flex-col items-center justify-center overflow-hidden rounded border border-dashed border-line bg-paper text-center hover:border-brand">
            {preview && !removed ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Preview" className="h-full w-full object-contain p-3" />
            ) : (
              <>
                <ImagePlus className="h-8 w-8 text-slate-400" strokeWidth={1.3} />
                <span className="mt-2 text-sm text-slate">Click to choose an image</span>
                <span className="text-xs text-slate-400">JPG, PNG or WebP · max 5 MB</span>
              </>
            )}
            <input
              type="file" name="image" accept="image/jpeg,image/png,image/webp" className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) { setPreview(URL.createObjectURL(f)); setRemoved(false); }
              }}
            />
          </label>
          <Err k="image" />
          {product.imageUrl && (
            <label className="mt-3 flex items-center gap-2 text-sm text-slate">
              <input type="checkbox" name="removeImage" checked={removed} onChange={(e) => setRemoved(e.target.checked)} />
              Remove current image
            </label>
          )}
        </fieldset>

        <fieldset className="space-y-4 rounded border border-line bg-white p-6">
          <legend className="px-1 text-sm font-semibold text-navy">Visibility</legend>
          <label className="flex items-start gap-3">
            <input type="checkbox" name="published" defaultChecked={product.published} className="mt-1" />
            <span><span className="block text-sm font-medium text-navy">Published</span><span className="text-xs text-slate">Visible on the website</span></span>
          </label>
          <label className="flex items-start gap-3">
            <input type="checkbox" name="featured" defaultChecked={product.featured} className="mt-1" />
            <span><span className="block text-sm font-medium text-navy">Featured</span><span className="text-xs text-slate">Shown on the home page</span></span>
          </label>
        </fieldset>

        {/* Phones: the save bar stays fixed at the bottom of the screen. */}
        <div className="fixed inset-x-0 bottom-0 z-20 space-y-2 border-t border-line bg-white/95 px-4 py-3 backdrop-blur lg:static lg:z-auto lg:space-y-3 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
        {state.error && <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
        <div className="flex gap-3">
          <button disabled={pending} className="btn-primary flex-1 disabled:opacity-60">{pending ? "Saving…" : product.id ? "Save changes" : "Add product"}</button>
          <Link href="/admin" className="btn-outline">Cancel</Link>
        </div>
        </div>
      </div>
    </form>
  );
}

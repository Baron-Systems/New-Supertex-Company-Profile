"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { Eye, EyeOff, ImagePlus, Trash2 } from "lucide-react";
import {
  deleteBannerAction, deleteBrandAction, saveBannerAction, saveBrandAction, saveCategoryImageAction, toggleBannerAction, toggleCategoryHiddenAction,
  type SimpleFormState,
} from "@/app/admin/actions";

function submitWith(action: (fd: FormData) => void) {
  return (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => action(fd)); };
}

function ImagePicker({ name, current, aspect, hint }: { name: string; current: string | null; aspect: string; hint: string }) {
  const [preview, setPreview] = useState<string | null>(current);
  return (
    <label className={`flex ${aspect} cursor-pointer flex-col items-center justify-center overflow-hidden rounded border border-dashed border-line bg-paper text-center hover:border-brand`}>
      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="Preview" className="h-full w-full object-contain" />
      ) : (
        <>
          <ImagePlus className="h-7 w-7 text-slate-400" strokeWidth={1.3} />
          <span className="mt-2 text-sm text-slate">Click to choose an image</span>
          <span className="text-xs text-slate-400">{hint}</span>
        </>
      )}
      <input type="file" name={name} accept="image/jpeg,image/png,image/webp" className="sr-only"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) setPreview(URL.createObjectURL(f)); }} />
    </label>
  );
}

const Err = ({ s }: { s: SimpleFormState }) =>
  s.error ? <p role="alert" className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{s.error}</p> : null;

/* ---------- banners ---------- */

export type BannerInput = {
  id?: number; titleAr: string; titleEn: string; subtitleAr: string; subtitleEn: string; ctaAr: string; ctaEn: string;
  link: string; sortOrder: number; active: boolean; imageUrl: string | null;
};

export function BannerForm({ banner }: { banner?: BannerInput }) {
  const [state, action, pending] = useActionState<SimpleFormState, FormData>(saveBannerAction, {});
  const b = banner ?? { titleAr: "", titleEn: "", subtitleAr: "", subtitleEn: "", ctaAr: "", ctaEn: "", link: "", sortOrder: 0, active: true, imageUrl: null };
  const input = (name: keyof BannerInput, label: string, rtl = false, required = false) => (
    <label className="block" dir={rtl ? "rtl" : undefined}>
      <span className={`text-sm font-medium text-navy ${rtl ? "font-ar" : ""}`}>{label}</span>
      <input name={name} defaultValue={String(b[name] ?? "")} required={required} className={`field mt-1.5 ${rtl ? "font-ar" : ""}`} />
    </label>
  );
  return (
    <form onSubmit={submitWith(action)} className="grid gap-6 rounded border border-line bg-white p-6 lg:grid-cols-12">
      {b.id && <input type="hidden" name="id" value={b.id} />}
      <div className="lg:col-span-5">
        <ImagePicker name="image" current={b.imageUrl} aspect="aspect-[16/7]" hint="Wide photo, at least 1600 × 700 · JPG/PNG/WebP · max 5 MB" />
        <p className="mt-2 text-xs text-slate">Text sits on the side of the photo with a navy fade, so keep the important part of the picture on the other side.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
        {input("titleAr", "العنوان", true, true)}
        {input("titleEn", "Title (English)", false, true)}
        {input("subtitleAr", "النص الفرعي", true)}
        {input("subtitleEn", "Subtitle (English)")}
        {input("ctaAr", "نص الزر", true)}
        {input("ctaEn", "Button text (English)")}
        <label className="block sm:col-span-2">
          <span className="text-sm font-medium text-navy">Button link</span>
          <input name="link" defaultValue={b.link} placeholder="/products?category=wound-care  or  https://…" dir="ltr" className="field mt-1.5" />
          <span className="mt-1 block text-xs text-slate">Site pages start with “/” (the language is added automatically).</span>
        </label>
        <label className="block">
          <span className="text-sm font-medium text-navy">Order</span>
          <input name="sortOrder" type="number" defaultValue={b.sortOrder} className="field mt-1.5" />
        </label>
        <label className="flex items-center gap-2 self-end pb-3 text-sm font-medium text-navy">
          <input type="checkbox" name="active" defaultChecked={b.active} /> Show on the website
        </label>
        <div className="space-y-3 sm:col-span-2">
          <Err s={state} />
          <div className="flex gap-3">
            <button disabled={pending} className="btn-primary disabled:opacity-60">{pending ? "Saving…" : b.id ? "Save banner" : "Add banner"}</button>
            {b.id && <Link href="/admin/banners" className="btn-outline">Cancel</Link>}
          </div>
        </div>
      </div>
    </form>
  );
}

export function BannerRowActions({ id, active }: { id: number; active: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <form action={toggleBannerAction}><input type="hidden" name="id" value={id} />
        <button className={`btn h-9 px-3 text-sm ${active ? "border border-line text-slate hover:border-navy" : "bg-teal text-navy"}`}>{active ? "Hide" : "Show"}</button>
      </form>
      <Link href={`/admin/banners?edit=${id}`} className="btn h-9 border border-line px-3 text-sm text-navy hover:border-navy">Edit</Link>
      <form action={deleteBannerAction} onSubmit={(e) => { if (!confirm("Delete this banner?")) e.preventDefault(); }}>
        <input type="hidden" name="id" value={id} />
        <button aria-label="Delete banner" className="flex h-9 w-9 items-center justify-center rounded text-slate hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
      </form>
    </div>
  );
}

/* ---------- brands ---------- */

export function BrandForm() {
  const [state, action, pending] = useActionState<SimpleFormState, FormData>(saveBrandAction, {});
  const ref = useRef<HTMLFormElement>(null);
  const [k, setK] = useState(0);
  useEffect(() => { if (state.ok) { ref.current?.reset(); setK((v) => v + 1); } }, [state]);
  return (
    <form ref={ref} onSubmit={submitWith(action)} className="grid gap-5 rounded border border-line bg-white p-6 md:grid-cols-12">
      <div className="md:col-span-4"><ImagePicker key={k} name="logo" current={null} aspect="aspect-[16/9]" hint="Logo · PNG with transparent background" /></div>
      <div className="grid content-start gap-4 sm:grid-cols-2 md:col-span-8">
        <label className="block"><span className="text-sm font-medium text-navy">Brand name</span><input name="name" required maxLength={80} className="field mt-1.5" /></label>
        <label className="block"><span className="text-sm font-medium text-navy">Website <span className="text-xs font-normal text-slate">(optional)</span></span><input name="url" dir="ltr" placeholder="https://…" className="field mt-1.5" /></label>
        <label className="block"><span className="text-sm font-medium text-navy">Order</span><input name="sortOrder" type="number" defaultValue={0} className="field mt-1.5" /></label>
        <div className="space-y-3 sm:col-span-2">
          <Err s={state} />
          {state.ok && <p role="status" className="text-sm text-teal-700">Brand added.</p>}
          <button disabled={pending} className="btn-primary disabled:opacity-60">{pending ? "Saving…" : "Add brand"}</button>
        </div>
      </div>
    </form>
  );
}

export function DeleteBrand({ id, name }: { id: number; name: string }) {
  return (
    <form action={deleteBrandAction} onSubmit={(e) => { if (!confirm(`Delete ${name}?`)) e.preventDefault(); }}>
      <input type="hidden" name="id" value={id} />
      <button aria-label={`Delete ${name}`} className="flex h-8 w-8 items-center justify-center rounded text-slate hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
    </form>
  );
}

/* ---------- category photos ---------- */

export function CategoryPhotoForm({ catKey, label, current, hidden = false, count = 0 }: { catKey: string; label: string; current: string | null; hidden?: boolean; count?: number }) {
  const [state, action, pending] = useActionState<SimpleFormState, FormData>(saveCategoryImageAction, {});
  return (
    <div className={`flex h-full flex-col rounded border bg-white p-4 ${hidden ? "border-dashed border-slate-300" : "border-line"}`}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={`text-sm font-semibold ${hidden ? "text-slate" : "text-navy"}`}>{label}</p>
          <p className="num mt-0.5 text-xs text-slate">{count} {count === 1 ? "product" : "products"}</p>
        </div>
        <form action={toggleCategoryHiddenAction} className="shrink-0">
          <input type="hidden" name="key" value={catKey} />
          <button
            aria-label={`${hidden ? "Show" : "Hide"} ${label} on the website`}
            className={`btn h-8 gap-1.5 px-2.5 text-xs ${hidden ? "bg-teal text-navy" : "border border-line text-slate hover:border-navy hover:text-navy"}`}
          >
            {hidden ? <><Eye className="h-3.5 w-3.5" />Show</> : <><EyeOff className="h-3.5 w-3.5" />Hide</>}
          </button>
        </form>
      </div>
      {hidden && <p className="mb-3 rounded-sm bg-paper px-2.5 py-1.5 text-xs text-slate">Hidden from the website, with all its products.</p>}
    <form onSubmit={submitWith(action)} className={`flex flex-1 flex-col ${hidden ? "opacity-60" : ""}`}>
      <input type="hidden" name="key" value={catKey} />
      <ImagePicker key={current ?? "none"} name="image" current={current} aspect="aspect-[4/3]" hint="Photo 4:3 · max 5 MB" />
      <div className="mt-3 space-y-2">
        <Err s={state} />
        <div className="flex gap-2">
          <button disabled={pending} className="btn-primary h-9 flex-1 px-3 text-sm disabled:opacity-60">{pending ? "Saving…" : "Save photo"}</button>
          {current && (
            <button name="remove" value="1" disabled={pending} onClick={(e) => { e.preventDefault(); const fd = new FormData(); fd.set("key", catKey); fd.set("remove", "1"); startTransition(() => action(fd)); }}
              className="btn h-9 border border-line px-3 text-sm text-slate hover:border-red-300 hover:text-red-600">Remove</button>
          )}
        </div>
      </div>
    </form>
    </div>
  );
}

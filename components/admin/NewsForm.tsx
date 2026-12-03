"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useState } from "react";
import { ImagePlus } from "lucide-react";
import { saveNewsAction, type NewsFormState } from "@/app/admin/actions";

export type NewsInput = {
  id?: number; titleAr: string; titleEn: string; excerptAr: string; excerptEn: string; bodyAr: string; bodyEn: string;
  publishedAt: string; published: boolean; imageUrl: string | null;
};

function today() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Hebron" }).format(new Date());
}

export default function NewsForm({ news }: { news?: NewsInput }) {
  const n: NewsInput = news ?? {
    titleAr: "", titleEn: "", excerptAr: "", excerptEn: "", bodyAr: "", bodyEn: "", publishedAt: today(), published: true, imageUrl: null,
  };
  const [state, action, pending] = useActionState<NewsFormState, FormData>(saveNewsAction, {});
  const [preview, setPreview] = useState<string | null>(n.imageUrl);
  const [removed, setRemoved] = useState(false);
  const err = (k: string) => state.fieldErrors?.[k]?.[0];
  const Err = ({ k }: { k: string }) => (err(k) ? <span className="mt-1 block text-xs text-red-600">{err(k)}</span> : null);

  useEffect(() => () => { if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview); }, [preview]);

  return (
    <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => action(fd)); }} className="grid gap-8 pb-28 lg:grid-cols-12 lg:pb-0">
      {n.id && <input type="hidden" name="id" value={n.id} />}

      <div className="space-y-8 lg:col-span-8">
        <fieldset className="rounded border border-line bg-white p-6" dir="rtl">
          <legend className="px-1 font-ar text-sm font-semibold text-navy">العربية <span className="text-xs font-normal text-slate">(مطلوب)</span></legend>
          <div className="space-y-5 font-ar">
            <label className="block">
              <span className="text-sm font-medium text-navy">عنوان الخبر</span>
              <input name="titleAr" defaultValue={n.titleAr} required maxLength={200} aria-invalid={!!err("titleAr")} className="field mt-1.5" />
              <Err k="titleAr" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-navy">ملخص قصير <span className="text-xs font-normal text-slate">(اختياري، يظهر في قائمة الأخبار)</span></span>
              <textarea name="excerptAr" defaultValue={n.excerptAr} rows={2} maxLength={400} className="field mt-1.5" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-navy">نص الخبر</span>
              <textarea name="bodyAr" defaultValue={n.bodyAr} required rows={12} maxLength={20000} aria-invalid={!!err("bodyAr")} className="field mt-1.5 leading-relaxed" />
              <span className="mt-1 block text-xs text-slate">اترك سطرًا فارغًا بين الفقرات.</span>
              <Err k="bodyAr" />
            </label>
          </div>
        </fieldset>

        <fieldset className="rounded border border-line bg-white p-6">
          <legend className="px-1 text-sm font-semibold text-navy">English <span className="text-xs font-normal text-slate">(optional)</span></legend>
          <p className="mb-5 text-sm text-slate">Leave the English title empty to publish this article on the Arabic site only.</p>
          <div className="space-y-5">
            <label className="block">
              <span className="text-sm font-medium text-navy">Title</span>
              <input name="titleEn" defaultValue={n.titleEn} maxLength={200} aria-invalid={!!err("titleEn")} className="field mt-1.5" />
              <Err k="titleEn" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-navy">Short summary <span className="text-xs font-normal text-slate">(optional)</span></span>
              <textarea name="excerptEn" defaultValue={n.excerptEn} rows={2} maxLength={400} className="field mt-1.5" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-navy">Article text</span>
              <textarea name="bodyEn" defaultValue={n.bodyEn} rows={10} maxLength={20000} className="field mt-1.5 leading-relaxed" />
              <span className="mt-1 block text-xs text-slate">If left empty, the English page shows the Arabic text.</span>
            </label>
          </div>
        </fieldset>
      </div>

      <div className="space-y-8 lg:col-span-4">
        <fieldset className="rounded border border-line bg-white p-6">
          <legend className="px-1 text-sm font-semibold text-navy">Photo</legend>
          <label className="flex aspect-[16/10] cursor-pointer flex-col items-center justify-center overflow-hidden rounded border border-dashed border-line bg-paper text-center hover:border-brand">
            {preview && !removed ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Preview" className="h-full w-full object-cover" />
            ) : (
              <>
                <ImagePlus className="h-8 w-8 text-slate-400" strokeWidth={1.3} />
                <span className="mt-2 text-sm text-slate">Click to choose a photo</span>
                <span className="text-xs text-slate-400">Wide photo · JPG, PNG or WebP · max 5 MB</span>
              </>
            )}
            <input
              type="file" name="image" accept="image/jpeg,image/png,image/webp" className="sr-only"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) { setPreview(URL.createObjectURL(f)); setRemoved(false); } }}
            />
          </label>
          <Err k="image" />
          {n.imageUrl && (
            <label className="mt-3 flex items-center gap-2 text-sm text-slate">
              <input type="checkbox" name="removeImage" checked={removed} onChange={(e) => setRemoved(e.target.checked)} />
              Remove current photo
            </label>
          )}
        </fieldset>

        <fieldset className="space-y-4 rounded border border-line bg-white p-6">
          <legend className="px-1 text-sm font-semibold text-navy">Publishing</legend>
          <label className="block">
            <span className="text-sm font-medium text-navy">Date</span>
            <input type="date" name="publishedAt" defaultValue={n.publishedAt} required className="field mt-1.5" />
            <span className="mt-1 block text-xs text-slate">A future date keeps the article hidden until that day.</span>
            <Err k="publishedAt" />
          </label>
          <label className="flex items-start gap-3">
            <input type="checkbox" name="published" defaultChecked={n.published} className="mt-1" />
            <span><span className="block text-sm font-medium text-navy">Published</span><span className="text-xs text-slate">Visible on the website</span></span>
          </label>
        </fieldset>

        {/* Phones: the save bar stays fixed at the bottom of the screen. */}
        <div className="fixed inset-x-0 bottom-0 z-20 space-y-2 border-t border-line bg-white/95 px-4 py-3 backdrop-blur lg:static lg:z-auto lg:space-y-3 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
          {state.error && <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
          <div className="flex gap-3">
            <button disabled={pending} className="btn-primary flex-1 disabled:opacity-60">{pending ? "Saving…" : n.id ? "Save changes" : "Save article"}</button>
            <Link href="/admin/news" className="btn-outline">Cancel</Link>
          </div>
        </div>
      </div>
    </form>
  );
}

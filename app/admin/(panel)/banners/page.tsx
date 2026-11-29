import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { imageUrl } from "@/lib/image-url";
import { BannerForm, BannerRowActions } from "@/components/admin/SimpleForms";

export default async function BannersPage({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string }> }) {
  await requireAdmin();
  const { edit, saved } = await searchParams;
  const banners = await db.banner.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });
  const editing = edit ? banners.find((b) => b.id === Number(edit)) : undefined;
  return (
    <>
      <h1 className="text-2xl font-bold text-navy">Home slider</h1>
      <p className="mt-1 text-sm text-slate">Banners rotate at the top of the home page. With no banners, the standard “Building health together” hero is shown.</p>
      {saved && <p role="status" className="mt-5 rounded border border-teal/40 bg-teal-50 px-4 py-3 text-sm text-teal-700">Banner saved.</p>}
      <h2 className="mb-3 mt-8 text-lg font-semibold text-navy">{editing ? "Edit banner" : "Add a banner"}</h2>
      <BannerForm
        key={editing?.id ?? "new"}
        banner={editing ? { ...editing, imageUrl: imageUrl(editing.image) } : undefined}
      />
      <h2 className="mb-3 mt-10 text-lg font-semibold text-navy">Banners ({banners.length})</h2>
      <ul className="space-y-3">
        {banners.length === 0 && <li className="rounded border border-line bg-white p-8 text-center text-slate">No banners yet.</li>}
        {banners.map((b) => (
          <li key={b.id} className={`flex flex-wrap items-center gap-4 rounded border bg-white p-3 ${b.active ? "border-line" : "border-dashed border-line opacity-70"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageUrl(b.image)!} alt="" className="h-20 w-44 rounded-sm object-cover" />
            <div className="min-w-0 flex-1">
              <p className="font-ar font-semibold text-navy" dir="rtl" style={{ textAlign: "left" }}>{b.titleAr}</p>
              <p className="text-sm text-slate">{b.titleEn}</p>
              <p className="mt-1 text-xs text-slate"><span className="num">#{b.sortOrder}</span> · {b.active ? "Visible" : "Hidden"}{b.link && <> · <span dir="ltr">{b.link}</span></>}</p>
            </div>
            <BannerRowActions id={b.id} active={b.active} />
          </li>
        ))}
      </ul>
    </>
  );
}

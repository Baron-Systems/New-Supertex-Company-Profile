import Link from "next/link";
import { ExternalLink, Newspaper, Pencil, Plus } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { imageUrl } from "@/lib/image-url";
import { NewsDelete, NewsToggle } from "@/components/admin/RowActions";

function day(d: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Hebron" }).format(d);
}

export default async function NewsAdminPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { saved } = await searchParams;
  const news = await db.news.findMany({ orderBy: [{ publishedAt: "desc" }, { id: "desc" }] });
  const now = new Date();

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">News</h1>
          <p className="mt-1 text-sm text-slate">Articles appear on the News page of the website, newest first.</p>
        </div>
        <Link href="/admin/news/new" className="btn-primary"><Plus className="h-4 w-4" />Add article</Link>
      </div>

      {saved && (
        <p role="status" className="mt-5 rounded border border-teal/40 bg-teal-50 px-4 py-3 text-sm text-teal-700">
          Article {saved === "updated" ? "updated" : "saved"}.
        </p>
      )}

      <ul className="mt-8 space-y-3">
        {news.length === 0 && (
          <li className="rounded border border-line bg-white p-10 text-center text-slate">
            <Newspaper className="mx-auto h-8 w-8 text-slate-400" strokeWidth={1.3} />
            <p className="mt-3">No articles yet.</p>
            <Link href="/admin/news/new" className="mt-2 inline-block font-medium text-brand hover:underline">Write the first one</Link>
          </li>
        )}
        {news.map((n) => {
          const scheduled = n.publishedAt > now;
          const live = n.published && !scheduled;
          return (
            <li key={n.id} className={`flex flex-wrap items-center gap-4 rounded border bg-white p-3 sm:flex-nowrap ${n.published ? "border-line" : "border-dashed border-line opacity-75"}`}>
              <div className="h-20 w-32 shrink-0 overflow-hidden rounded-sm bg-paper">
                {n.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={imageUrl(n.image)!} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center"><Newspaper className="h-6 w-6 text-slate-400" strokeWidth={1.3} /></div>
                )}
              </div>
              <div className="min-w-0 flex-1 basis-48">
                <p className="font-ar font-semibold text-navy" dir="rtl" style={{ textAlign: "left" }}><bdi>{n.titleAr}</bdi></p>
                {n.titleEn ? <p className="truncate text-sm text-slate">{n.titleEn}</p> : <p className="text-xs italic text-slate-400">Arabic site only</p>}
                <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate">
                  <span className="num">{day(n.publishedAt)}</span>
                  {live && <span className="rounded-full bg-teal-50 px-2 py-0.5 font-medium text-teal-700">Live</span>}
                  {!n.published && <span className="rounded-full bg-paper px-2 py-0.5 font-medium">Hidden</span>}
                  {n.published && scheduled && <span className="rounded-full bg-amber-50 px-2 py-0.5 font-medium text-amber-700">Scheduled</span>}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-2 text-xs text-slate"><NewsToggle id={n.id} on={n.published} />Published</label>
                {live && (
                  <a href={`/ar/news/${n.slug}`} target="_blank" rel="noopener noreferrer" aria-label="View on the website" className="flex h-8 w-8 items-center justify-center rounded text-slate hover:bg-paper hover:text-brand">
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
                <Link href={`/admin/news/${n.id}`} aria-label={`Edit ${n.titleAr}`} className="flex h-8 w-8 items-center justify-center rounded text-slate hover:bg-paper hover:text-brand">
                  <Pencil className="h-4 w-4" />
                </Link>
                <NewsDelete id={n.id} title={n.titleEn || n.titleAr} />
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

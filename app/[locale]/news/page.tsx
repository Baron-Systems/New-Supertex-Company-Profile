import Link from "next/link";
import { notFound } from "next/navigation";
import { Newspaper } from "lucide-react";
import { getDictionary, isLocale, pageMetadata } from "@/lib/i18n";
import { listNews } from "@/lib/news";
import PageHeader from "@/components/PageHeader";
import NewsCard from "@/components/NewsCard";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ page?: string }> };
export async function generateMetadata({ params }: Props) { return pageMetadata((await params).locale, "news"); }

export default async function NewsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const page = Math.max(1, Math.floor(Number((await searchParams).page) || 1));
  const { items, pages } = await listNews(locale, page);
  if (page > 1 && page > pages) notFound();
  const pageHref = (n: number) => `/${locale}/news${n > 1 ? `?page=${n}` : ""}`;

  return (
    <>
      <PageHeader locale={locale} t={t} title={t.pages.news.title} lead={t.pages.news.lead} />
      <section className="section bg-paper">
        <div className="container">
          {items.length === 0 ? (
            <div className="mx-auto max-w-md rounded-lg border border-line bg-white p-10 text-center">
              <Newspaper className="mx-auto h-10 w-10 text-slate-400" strokeWidth={1.2} aria-hidden="true" />
              <p className="mt-4 text-slate">{t.news.empty}</p>
            </div>
          ) : (
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((n) => <li key={n.slug}><NewsCard item={n} locale={locale} t={t} /></li>)}
            </ul>
          )}

          {pages > 1 && (
            <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-3 text-sm">
              {page > 1 ? <Link href={pageHref(page - 1)} className="btn-outline">{t.news.prev}</Link> : <span />}
              <span className="num text-slate">{t.news.page.replace("{n}", String(page)).replace("{total}", String(pages))}</span>
              {page < pages ? <Link href={pageHref(page + 1)} className="btn-outline">{t.news.next}</Link> : <span />}
            </nav>
          )}
        </div>
      </section>
    </>
  );
}

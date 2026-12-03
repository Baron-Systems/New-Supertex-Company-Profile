import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays } from "lucide-react";
import { getDictionary, isLocale } from "@/lib/i18n";
import { formatNewsDate, getNews, localize, otherNews } from "@/lib/news";
import { imageUrl } from "@/lib/image-url";
import { site } from "@/lib/site";
import { FacebookIcon, WhatsappIcon } from "@/components/icons";
import NewsCard from "@/components/NewsCard";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const n = await getNews(slug, locale);
  if (!n) return {};
  const { title, excerpt } = localize(n, locale);
  const img = imageUrl(n.image);
  const languages: Record<string, string> = { ar: `/ar/news/${slug}` };
  if (n.titleEn) languages.en = `/en/news/${slug}`;
  return {
    title,
    description: excerpt.slice(0, 160) || undefined,
    alternates: { canonical: `/${locale}/news/${slug}`, languages },
    openGraph: { type: "article", title, description: excerpt.slice(0, 200), publishedTime: n.publishedAt.toISOString(), ...(img ? { images: [img] } : {}) },
  };
}

export default async function NewsArticle({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const n = await getNews(slug, locale);
  if (!n) notFound();
  const t = getDictionary(locale);
  const { title, body } = localize(n, locale);
  // English page with no English text yet: show the Arabic text with the right direction.
  const bodyIsArabic = locale === "ar" || !n.bodyEn;
  const src = imageUrl(n.image);
  const more = await otherNews(locale, n.id);
  const url = `${site.url}/${locale}/news/${n.slug}`;
  const Back = locale === "ar" ? ArrowRight : ArrowLeft;
  const paragraphs = body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

  return (
    <>
      <article className="container max-w-3xl py-10 md:py-14">
        <nav aria-label="Breadcrumb" className="flex flex-wrap gap-x-2 text-sm text-slate">
          <Link href={`/${locale}`} className="hover:text-brand">{t.nav.home}</Link>
          <span className="text-slate-400">/</span>
          <Link href={`/${locale}/news`} className="hover:text-brand">{t.pages.news.title}</Link>
        </nav>

        <p className="mt-8 flex items-center gap-1.5 text-sm font-medium text-teal-700">
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
          <time dateTime={n.publishedAt.toISOString()}>{formatNewsDate(n.publishedAt, locale)}</time>
        </p>
        <h1 className="mt-3 text-3xl font-extrabold leading-tight text-navy md:text-[40px] md:leading-[1.2]">{title}</h1>

        {src && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={title} className="mt-8 w-full rounded-lg border border-line object-cover" />
        )}

        <div dir={bodyIsArabic ? "rtl" : "ltr"} className={`mt-8 space-y-5 text-[17px] leading-[1.9] text-ink ${bodyIsArabic ? "font-ar" : ""}`}>
          {paragraphs.map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <Link href={`/${locale}/news`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
            <Back className="h-4 w-4" aria-hidden="true" />{t.news.back}
          </Link>
          <div className="flex items-center gap-2 text-sm text-slate">
            <span>{t.news.share}</span>
            <a href={`https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-navy hover:border-teal hover:text-teal-700">
              <WhatsappIcon className="h-4 w-4" />
            </a>
            <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" aria-label="Facebook"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-navy hover:border-teal hover:text-teal-700">
              <FacebookIcon className="h-4 w-4" />
            </a>
          </div>
        </div>
      </article>

      {more.length > 0 && (
        <section className="section border-t border-line bg-paper">
          <div className="container">
            <div className="mb-8 flex items-end justify-between gap-4">
              <h2 className="text-2xl font-bold text-navy">{t.news.more}</h2>
              <Link href={`/${locale}/news`} className="text-sm font-semibold text-brand hover:underline">{t.news.all}</Link>
            </div>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((m) => <li key={m.slug}><NewsCard item={m} locale={locale} t={t} /></li>)}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}

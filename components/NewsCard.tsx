import Link from "next/link";
import { ArrowLeft, ArrowRight, CalendarDays, Newspaper } from "lucide-react";
import type { Dictionary, Locale } from "@/lib/i18n";
import { formatNewsDate, type NewsCard as Card } from "@/lib/news";
import { imageUrl } from "@/lib/image-url";

export default function NewsCard({ item, locale, t }: { item: Card; locale: Locale; t: Dictionary }) {
  const href = `/${locale}/news/${item.slug}`;
  const src = imageUrl(item.image);
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white shadow-card transition-shadow hover:shadow-raised">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="block aspect-[16/10] overflow-hidden bg-paper">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
        ) : (
          <div className="flex h-full items-center justify-center"><Newspaper className="h-10 w-10 text-slate-400" strokeWidth={1.2} /></div>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-5 md:p-6">
        <p className="flex items-center gap-1.5 text-xs font-medium text-teal-700">
          <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
          <time dateTime={item.date.toISOString()}>{formatNewsDate(item.date, locale)}</time>
        </p>
        <h3 className="mt-2 text-lg font-bold leading-snug text-navy">
          <Link href={href} className="hover:text-brand">{item.title}</Link>
        </h3>
        {item.excerpt && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate">{item.excerpt}</p>}
        <Link href={href} className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-brand hover:underline">
          {t.news.readMore}<Arrow className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

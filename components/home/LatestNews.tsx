import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { NewsCard as Card } from "@/lib/news";
import NewsCard from "../NewsCard";
import SectionHead from "./SectionHead";

/** The three newest articles on the home page; the section is left out when there is no news. */
export default function LatestNews({ items, locale, t }: { items: Card[]; locale: Locale; t: Dictionary }) {
  if (items.length === 0) return null;
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  return (
    <section id="news" className="section bg-paper">
      <div className="container">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHead kicker={t.news.kicker} title={t.news.latest} />
          <Link href={`/${locale}/news`} className="btn-outline mb-1">{t.news.all}<Arrow className="h-4 w-4" aria-hidden="true" /></Link>
        </div>
        <ul className="reveal mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((n) => <li key={n.slug}><NewsCard item={n} locale={locale} t={t} /></li>)}
        </ul>
      </div>
    </section>
  );
}

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Dictionary, Locale } from "@/lib/i18n";
import ProductCard, { type CardProduct } from "../ProductCard";

export default function Featured({ locale, t, products }: { locale: Locale; t: Dictionary; products: CardProduct[] }) {
  if (products.length === 0) return null;
  return (
    <section id="featured" className="section border-t border-line">
      <div className="container">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="kicker">{t.featured.kicker}</p>
            <h2 className="h2 mt-4">{t.featured.title}</h2>
          </div>
          <Link href={`/${locale}/products`} className="inline-flex items-center gap-2 text-[15px] font-medium text-brand">
            {t.featured.viewAll}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
        <ul className="reveal mt-10 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
          {products.map((p) => (
            <li key={p.slug}><ProductCard p={p} locale={locale} labels={t.basket} /></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

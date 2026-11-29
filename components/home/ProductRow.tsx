import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Dictionary, Locale } from "@/lib/i18n";
import ProductCard, { type CardProduct } from "../ProductCard";
import RowArrows from "./RowArrows";

/** A titled, horizontally scrolling row of product cards with a "view more" link. */
export default function ProductRow({ id, title, href, products, total, locale, t }: {
  id: string; title: string; href: string; products: CardProduct[]; total: number; locale: Locale; t: Dictionary;
}) {
  if (products.length === 0) return null;
  return (
    <div className="py-8 md:py-10">
      <div className="container mb-5 flex items-center justify-between gap-3">
        <h3 className="flex min-w-0 items-center gap-2.5 text-lg font-bold leading-tight text-navy sm:text-xl md:gap-3 md:text-2xl">
          <span className="h-6 w-1.5 shrink-0 rounded-full bg-teal" aria-hidden="true" /><span className="truncate">{title}</span>
          <span className="num shrink-0 text-sm font-medium text-slate">({total})</span>
        </h3>
        <div className="flex shrink-0 items-center gap-4">
          <Link href={href} className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-brand hover:text-brand-deep">
            {t.nav2.viewMore}<ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
          <RowArrows target={id} labels={t.slider} />
        </div>
      </div>
      <ul id={id} className="row-scroll container flex gap-3 overflow-x-auto pb-2 sm:gap-4">
        {products.map((p) => (
          <li key={p.slug} className="w-[46%] shrink-0 sm:w-[31%] lg:w-[23%] xl:w-[18.6%]">
            <ProductCard p={p} locale={locale} labels={t.basket} />
          </li>
        ))}
      </ul>
    </div>
  );
}

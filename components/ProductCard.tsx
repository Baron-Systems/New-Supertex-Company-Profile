import Link from "next/link";
import type { UnitKey } from "@/lib/units";
import { Package } from "lucide-react";
import { imageUrl } from "@/lib/image-url";
import type { Locale } from "@/lib/i18n";
import AddToQuote from "./quote/AddToQuote";

export type CardProduct = { slug: string; nameEn: string; nameAr: string; image: string | null; categoryLabel: string; units: UnitKey[] };

export default function ProductCard({ p, locale, labels }: { p: CardProduct; locale: Locale; labels: { add: string; added: string; short?: string; shortAdded?: string } }) {
  const name = locale === "ar" ? p.nameAr : p.nameEn;
  const src = imageUrl(p.image);
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded border border-line bg-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-raised">
      <Link href={`/${locale}/products/${p.slug}`} className="flex flex-1 flex-col">
        <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-white">
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt={name} loading="lazy" className="h-full w-full object-contain p-4 transition-transform duration-500 group-hover:scale-105" />
          ) : (
            <span className="flex h-full w-full items-center justify-center bg-paper"><Package className="h-10 w-10 text-slate-400" strokeWidth={1.2} aria-hidden="true" /></span>
          )}
        </div>
        <div className="flex flex-1 flex-col border-t border-line px-3 pb-3 pt-3 sm:px-4">
          <p className="truncate text-xs font-semibold text-teal-700">{p.categoryLabel}</p>
          <h3 className="mt-1 line-clamp-2 min-h-[2.75rem] text-[14px] font-semibold leading-[22px] text-navy group-hover:text-brand sm:text-[15px]">{name}</h3>
        </div>
      </Link>
      <div className="px-3 pb-3 sm:px-4 sm:pb-4">
        <AddToQuote item={{ slug: p.slug, nameEn: p.nameEn, nameAr: p.nameAr, units: p.units }} labels={labels} />
      </div>
    </article>
  );
}

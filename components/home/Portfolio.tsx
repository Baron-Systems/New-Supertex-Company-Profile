import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORY_ICONS } from "@/lib/category-icons";
import type { CategoryKey } from "@/lib/categories";
import type { Dictionary, Locale } from "@/lib/i18n";
import SectionHead from "./SectionHead";


export function countLabel(t: Dictionary, n: number) {
  return n === 1 ? t.portfolio.productsOne : t.portfolio.productsCount.replace("{n}", String(n));
}

export default function Portfolio({ locale, t, counts, images = {}, categories }: { locale: Locale; t: Dictionary; counts: Partial<Record<CategoryKey, number>>; images?: Partial<Record<CategoryKey, string>>; categories: CategoryKey[] }) {
  const p = t.portfolio;
  if (categories.some((k) => images[k])) return <PhotoTiles locale={locale} t={t} counts={counts} images={images} categories={categories} />;
  return (
    <section id="portfolio" className="section bg-paper">
      <div className="container">
        <SectionHead kicker={p.kicker} title={p.title} lead={p.lead} />
        <ul className="reveal grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-5">
          {categories.map((key) => {
            const item = p.items[key];
            const Icon = CATEGORY_ICONS[key];
            const n = counts[key] ?? 0;
            return (
              <li key={key}>
                <Link href={`/${locale}/products?category=${key}`} className="group relative flex h-full flex-col gap-3 overflow-hidden rounded border border-line bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-teal/50 hover:shadow-raised sm:flex-row sm:gap-4 sm:p-6">
                  <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-teal transition-transform duration-300 group-hover:scale-x-100 rtl:origin-right" />
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-teal-50 text-teal-700 transition-colors group-hover:bg-teal group-hover:text-navy sm:h-12 sm:w-12">
                    <Icon className="h-6 w-6" strokeWidth={1.75} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-bold leading-[22px] text-navy group-hover:text-brand sm:text-lg sm:leading-[26px]" style={{ fontFamily: "var(--font-cairo)" }}>{item.name}</span>
                    <span className="mt-1.5 hidden text-sm leading-[22px] text-slate sm:block">{item.text}</span>
                    <span className="mt-3 hidden items-center gap-1.5 text-sm font-semibold text-brand sm:flex">
                      {n > 0 ? countLabel(t, n) : t.nav.products}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="mt-10 flex flex-wrap items-center gap-2 text-sm">
          <span className="me-1 font-semibold text-teal-700">{p.focusLabel}</span>
          {p.focus.map((f) => <span key={f} className="tag bg-white">{f}</span>)}
        </p>
      </div>
    </section>
  );
}

/** Category tiles with photos (uploaded in /admin/categories); categories without a photo show their icon. */
function PhotoTiles({ locale, t, counts, images, categories }: { locale: Locale; t: Dictionary; counts: Partial<Record<CategoryKey, number>>; images: Partial<Record<CategoryKey, string>>; categories: CategoryKey[] }) {
  const p = t.portfolio;
  return (
    <section id="portfolio" className="section bg-paper">
      <div className="container">
        <SectionHead kicker={p.kicker} title={p.title} lead={p.lead} />
        <ul className="reveal grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
          {categories.map((key) => {
            const Icon = CATEGORY_ICONS[key];
            const img = images[key];
            const n = counts[key] ?? 0;
            return (
              <li key={key}>
                <Link href={`/${locale}/products?category=${key}`} className="group flex h-full flex-col overflow-hidden rounded border border-line bg-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-raised">
                  <span className="relative block aspect-[4/3] overflow-hidden bg-teal-50">
                    {img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={`/uploads/${img}`} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-teal-700"><Icon className="h-12 w-12" strokeWidth={1.25} /></span>
                    )}
                    {n > 0 && <span className="num absolute start-2 top-2 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-bold text-navy shadow-card">{n}</span>}
                  </span>
                  <span className="flex flex-1 flex-col p-3 sm:p-4">
                    <span className="text-[15px] font-bold leading-[22px] text-navy group-hover:text-brand" style={{ fontFamily: "var(--font-cairo)" }}>{p.items[key].name}</span>
                    <span className="mt-auto flex items-center gap-1.5 pt-3 text-[13px] font-semibold text-brand">
                      {t.nav2.viewMore}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

import FloatingCta from "@/components/FloatingCta";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/lib/i18n";
import { isCategory } from "@/lib/categories";
import { categoryCounts, listProducts, visibleCategories } from "@/lib/products";
import { site } from "@/lib/site";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ category?: string; q?: string }> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { category } = await searchParams;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  const title = isCategory(category) ? `${t.portfolio.items[category].name} · ${t.products.title}` : t.products.title;
  return { title, description: t.products.lead, alternates: { canonical: `/${locale}/products`, languages: { en: "/en/products", ar: "/ar/products" } } };
}

export default async function ProductsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { category: raw, q: rawQ } = await searchParams;
  const categories = await visibleCategories();
  const category = isCategory(raw) && categories.includes(raw) ? raw : undefined;
  const q = (rawQ ?? "").trim().slice(0, 80);
  const t = getDictionary(locale);
  const [products, counts] = await Promise.all([listProducts(t, category, q), categoryCounts()]);
  const total = Object.values(counts).reduce((a, b) => a + (b ?? 0), 0);
  const base = `/${locale}/products`;

  const chip = (active: boolean) =>
    `flex items-center justify-between gap-3 rounded px-3 py-2 text-sm transition-colors ${active ? "bg-navy text-white" : "text-ink/80 hover:bg-paper hover:text-navy"}`;

  return (
    <>
      <section className="border-b border-line bg-paper">
        <div className="container py-10 md:py-14">
          <nav aria-label="Breadcrumb" className="text-sm text-slate">
            <Link href={`/${locale}`} className="hover:text-brand">{t.nav.home}</Link>
            <span className="mx-2 text-slate-400">/</span>
            <span className="text-navy">{t.products.title}</span>
          </nav>
          <h1 className="mt-5 text-4xl font-semibold text-navy md:text-5xl">
            {q ? t.search.results.replace("{q}", q) : category ? t.portfolio.items[category].name : t.products.title}
          </h1>
          <p className="lead mt-4 max-w-2xl">{category ? t.portfolio.items[category].text : t.products.lead}</p>
          <form action={base} role="search" className="mt-6 flex max-w-xl gap-2">
            {category && <input type="hidden" name="category" value={category} />}
            <input name="q" defaultValue={q} placeholder={t.search.placeholder} aria-label={t.search.label} className="field h-12 flex-1" />
            <button className="btn-primary">{t.search.button}</button>
          </form>
        </div>
      </section>

      <section className="container grid gap-10 py-12 md:py-16 lg:grid-cols-12">
        <aside className="min-w-0 lg:col-span-3">
          <p className="mb-3 text-xs font-semibold text-slate">{t.products.category}</p>
          <ul className="flex gap-2 overflow-x-auto pb-2 lg:block lg:space-y-1 lg:overflow-visible lg:pb-0">
            <li className="shrink-0">
              <Link href={base} className={chip(!category)} aria-current={!category ? "page" : undefined}>
                <span>{t.products.all}</span><span className="num text-xs opacity-60">{total}</span>
              </Link>
            </li>
            {categories.map((key) => (
              <li key={key} className="shrink-0">
                <Link href={`${base}?category=${key}`} className={chip(category === key)} aria-current={category === key ? "page" : undefined}>
                  <span className="whitespace-nowrap lg:whitespace-normal">{t.portfolio.items[key].name}</span>
                  <span className="num text-xs opacity-60">{counts[key] ?? 0}</span>
                </Link>
              </li>
            ))}
          </ul>
        </aside>

        <div className="min-w-0 lg:col-span-9">
          {products.length === 0 ? (
            <div className="rounded border border-dashed border-line p-10 text-center">
              <p className="mx-auto max-w-md text-slate">{q ? t.search.none.replace("{q}", q) : t.products.empty}</p>
              <div className="mt-6 flex justify-center gap-3">
                <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="btn-primary">{t.hero.ctaWhatsapp}</a>
                <a href={`mailto:${site.email}`} className="btn-outline">{t.contact.email}</a>
              </div>
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:gap-5">
              {products.map((p) => <li key={p.slug}><ProductCard p={p} locale={locale} labels={t.basket} /></li>)}
            </ul>
          )}
        </div>
      </section>
      <FloatingCta href={`/${locale}/contact#quote`} label={t.cta.quote} icon="quote" basketCount />
    </>
  );
}

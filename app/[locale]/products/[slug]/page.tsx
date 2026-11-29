import FloatingCta from "@/components/FloatingCta";
import { parseUnits, unitLabel } from "@/lib/units";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Package, Send } from "lucide-react";
import { getDictionary, isLocale } from "@/lib/i18n";
import { isCategory } from "@/lib/categories";
import { getProduct, relatedProducts } from "@/lib/products";
import { imageUrl } from "@/lib/image-url";
import { whatsappWithText } from "@/lib/site";
import { WhatsappIcon } from "@/components/icons";
import ProductCard from "@/components/ProductCard";
import AddToQuote from "@/components/quote/AddToQuote";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const p = await getProduct(slug);
  if (!p) return {};
  const name = locale === "ar" ? p.nameAr : p.nameEn;
  const desc = (locale === "ar" ? p.descriptionAr : p.descriptionEn).slice(0, 160);
  const img = imageUrl(p.image);
  return {
    title: name,
    description: desc || undefined,
    alternates: { canonical: `/${locale}/products/${slug}`, languages: { en: `/en/products/${slug}`, ar: `/ar/products/${slug}` } },
    openGraph: img ? { images: [img] } : undefined,
  };
}

export default async function ProductPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const p = await getProduct(slug);
  if (!p) notFound();
  const t = getDictionary(locale);
  const ar = locale === "ar";
  const name = ar ? p.nameAr : p.nameEn;
  const desc = ar ? p.descriptionAr : p.descriptionEn;
  const cat = isCategory(p.category) ? p.category : null;
  const src = imageUrl(p.image);
  const message = t.products.quoteMessage.replace("{name}", `${p.nameEn}${ar ? ` / ${p.nameAr}` : ""}`);
  const related = await relatedProducts(t, p.category, p.id);

  return (
    <>
      <section className="container py-10 md:py-14">
        <nav aria-label="Breadcrumb" className="flex flex-wrap gap-x-2 text-sm text-slate">
          <Link href={`/${locale}`} className="hover:text-brand">{t.nav.home}</Link>
          <span className="text-slate-400">/</span>
          <Link href={`/${locale}/products`} className="hover:text-brand">{t.products.title}</Link>
          {cat && (<><span className="text-slate-400">/</span><Link href={`/${locale}/products?category=${cat}`} className="hover:text-brand">{t.portfolio.items[cat].name}</Link></>)}
        </nav>

        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <div className="flex aspect-square items-center justify-center overflow-hidden rounded border border-line bg-paper">
              {src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={src} alt={name} className="h-full w-full object-contain p-8" />
              ) : (
                <Package className="h-16 w-16 text-slate-400" strokeWidth={1} aria-hidden="true" />
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            {cat && <p className="kicker">{t.portfolio.items[cat].name}</p>}
            <h1 className="mt-4 text-3xl font-semibold leading-tight text-navy md:text-4xl">{name}</h1>
            {desc && <div className="mt-6 whitespace-pre-line leading-relaxed text-slate">{desc}</div>}

            <dl className="mt-8 border-t border-line text-sm">
              {cat && (
                <div className="flex justify-between gap-6 border-b border-line py-3">
                  <dt className="text-slate">{t.products.category}</dt>
                  <dd className="font-medium text-navy">{t.portfolio.items[cat].name}</dd>
                </div>
              )}
              {p.origin && (
                <div className="flex justify-between gap-6 border-b border-line py-3">
                  <dt className="text-slate">{t.products.origin}</dt>
                  <dd className="font-medium text-navy">{p.origin}</dd>
                </div>
              )}
              <div className="flex justify-between gap-6 border-b border-line py-3">
                <dt className="text-slate">{t.products.units}</dt>
                <dd className="text-end font-medium text-navy">{parseUnits(p.units).map((u) => unitLabel(u, locale)).join(locale === "ar" ? "، " : ", ")}</dd>
              </div>
            </dl>

            <div className="mt-10 rounded-lg bg-navy p-7 text-white">
              <h2 className="text-lg font-semibold">{t.products.quoteTitle}</h2>
              <p className="mt-1 text-sm text-white/70">{t.products.quoteText}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <AddToQuote item={{ slug: p.slug, nameEn: p.nameEn, nameAr: p.nameAr, units: parseUnits(p.units) }} labels={t.basket} variant="large" />
                <a href={whatsappWithText(message)} target="_blank" rel="noopener noreferrer" className="btn-teal">
                  <WhatsappIcon className="h-[18px] w-[18px]" />{t.products.quoteWhatsapp}
                </a>
                <Link href={`/${locale}/contact#quote`} className="btn border border-white/70 text-white hover:bg-white hover:text-navy">
                  <Send className="h-4 w-4 rtl:-scale-x-100" />{t.quote.title}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-line">
          <div className="container py-14">
            <h2 className="text-xl font-semibold text-navy">{t.products.related}</h2>
            <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
              {related.map((r) => <li key={r.slug}><ProductCard p={r} locale={locale} labels={t.basket} /></li>)}
            </ul>
          </div>
        </section>
      )}
      <FloatingCta href={`/${locale}/contact#quote`} label={t.cta.quote} icon="quote" basketCount />
    </>
  );
}

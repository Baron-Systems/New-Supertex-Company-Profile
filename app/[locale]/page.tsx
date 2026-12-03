import { notFound } from "next/navigation";
import { dirOf, getDictionary, isLocale } from "@/lib/i18n";
import { activeBanners, allBrands, categoryCounts, categoryImages, categoryRows, featuredProducts, visibleCategories } from "@/lib/products";
import { imageUrl } from "@/lib/image-url";
import Hero from "@/components/home/Hero";
import BannerSlider, { type Slide } from "@/components/home/BannerSlider";
import Stats from "@/components/home/Stats";
import PulseLine from "@/components/home/PulseLine";
import About from "@/components/home/About";
import LatestNews from "@/components/home/LatestNews";
import { latestNews } from "@/lib/news";
import FloatingCta from "@/components/FloatingCta";
import Portfolio from "@/components/home/Portfolio";
import Brands from "@/components/home/Brands";
import ProductRow from "@/components/home/ProductRow";
import Why from "@/components/home/Why";
import Sourcing from "@/components/home/Sourcing";
import SectionHead from "@/components/home/SectionHead";

export const dynamic = "force-dynamic";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const ar = locale === "ar";
  const [counts, featured, rows, banners, brands, images, categories, news] = await Promise.all([
    categoryCounts(), featuredProducts(t), categoryRows(t), activeBanners(), allBrands(), categoryImages(), visibleCategories(), latestNews(locale),
  ]);

  const slides: Slide[] = banners.map((b) => {
    const external = /^https?:\/\//i.test(b.link);
    const href = !b.link ? "" : external ? b.link : `/${locale}${b.link.startsWith("/") ? b.link : `/${b.link}`}`;
    return { id: b.id, title: ar ? b.titleAr : b.titleEn, subtitle: ar ? b.subtitleAr : b.subtitleEn, cta: ar ? b.ctaAr : b.ctaEn, href, image: imageUrl(b.image)!, external };
  });

  return (
    <>
      <div className="relative">
        {slides.length > 0 ? <BannerSlider slides={slides} dir={dirOf(locale)} labels={t.slider} /> : <Hero locale={locale} t={t} />}
        <PulseLine />
      </div>
      <Stats t={t} />
      <LatestNews items={news} locale={locale} t={t} />
      <About t={t} moreHref={`/${locale}/about`} />
      {categories.length > 0 && <Portfolio locale={locale} t={t} counts={counts} images={images} categories={categories} />}
      <Brands t={t} brands={brands} />
      {(featured.length > 0 || rows.length > 0) && (
        <section className="section !pb-8 md:!pb-12">
          <div className="container"><SectionHead kicker={t.rows.kicker} title={t.rows.title} /></div>
          <div className="-mt-6">
            <ProductRow id="row-featured" title={t.featured.title} href={`/${locale}/products`} products={featured} total={featured.length} locale={locale} t={t} />
            {rows.map((r) => (
              <ProductRow key={r.key} id={`row-${r.key}`} title={t.portfolio.items[r.key].name} href={`/${locale}/products?category=${r.key}`} products={r.products} total={r.total} locale={locale} t={t} />
            ))}
          </div>
        </section>
      )}
      <Why t={t} />
      <div className="bg-paper"><Sourcing t={t} /></div>
      <FloatingCta href={`/${locale}/products`} label={t.nav.products} icon="products" showAfterScroll />
    </>
  );
}

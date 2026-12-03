import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Cairo, IBM_Plex_Sans_Arabic } from "next/font/google";
import { dirOf, getDictionary, isLocale } from "@/lib/i18n";
import { site } from "@/lib/site";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import RevealObserver from "@/components/RevealObserver";
import MobileActionBar from "@/components/MobileActionBar";
import FloatingContact from "@/components/FloatingContact";
import { visibleCategories } from "@/lib/products";
import "../globals.css";

const cairo = Cairo({ subsets: ["arabic", "latin"], weight: ["600", "700", "800"], variable: "--font-cairo", display: "swap" });
const plexAr = IBM_Plex_Sans_Arabic({ subsets: ["arabic", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-plex-ar", display: "swap" });

export const viewport: Viewport = { themeColor: "#12234A" };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return {
    metadataBase: new URL(site.url),
    title: { default: t.meta.title, template: `%s — ${locale === "ar" ? "نيو سوبرتكس" : "New Supertex"}` },
    description: t.meta.description,
    alternates: { canonical: `/${locale}`, languages: { ar: "/ar", en: "/en", "x-default": "/ar" } },
    openGraph: {
      type: "website",
      siteName: site.name,
      title: t.meta.title,
      description: t.meta.description,
      locale: locale === "ar" ? "ar_PS" : "en_US",
      images: [{ url: "/logo.png", width: 742, height: 174 }],
    },
  };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    url: site.url,
    logo: `${site.url}/logo.png`,
    email: site.email,
    telephone: site.phoneTel,
    foundingDate: "2012",
    address: { "@type": "PostalAddress", addressLocality: "Hebron", addressCountry: "PS" },
    location: {
      "@type": "Place",
      geo: { "@type": "GeoCoordinates", latitude: site.location.lat, longitude: site.location.lng },
      hasMap: site.location.mapsUrl,
    },
    sameAs: Object.values(site.social),
  };

  return (
    <html lang={locale} dir={dirOf(locale)} className={`${cairo.variable} ${plexAr.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="font-sans pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded focus:bg-navy focus:px-4 focus:py-2 focus:text-white">
          {t.nav.skip}
        </a>
        <Header locale={locale} t={t} categories={await visibleCategories()} />
        <main id="main">{children}</main>
        <Footer locale={locale} t={t} />
        <MobileActionBar locale={locale} t={t} />
        <FloatingContact />
        <RevealObserver />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}

import Link from "next/link";
import type { Dictionary, Locale } from "@/lib/i18n";
import { Stripes } from "../PageHeader";

export default function Hero({ locale, t }: { locale: Locale; t: Dictionary }) {
  const ar = locale === "ar";
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-navy text-white">
      <div className="lg:grid lg:min-h-[600px] lg:grid-cols-2">
        {/* Photo: full-bleed behind the text on phones, its own half on desktop */}
        <div className="absolute inset-0 -z-10 lg:relative lg:inset-auto lg:z-0 lg:order-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/building.jpg" alt={t.hero.imageAlt} fetchPriority="high" className="absolute inset-0 h-full w-full object-cover object-[center_30%]" />
          <div className="absolute inset-0 bg-gradient-to-b from-navy/90 via-navy/85 to-navy lg:bg-gradient-to-r lg:from-navy lg:via-navy/15 lg:to-transparent rtl:lg:bg-gradient-to-l" />
          <Stripes className="bottom-24 left-0 hidden lg:block" />
        </div>

        <div className="container relative flex flex-col justify-center pb-28 pt-20 sm:pb-32 lg:order-1 lg:ms-auto lg:max-w-[600px] lg:pb-36 lg:pe-12 lg:ps-8 lg:pt-20 xl:ps-0">
          <p className="kicker !text-teal">{t.hero.eyebrow}</p>
          <h1 id="hero-title" className={`mt-5 font-extrabold ${ar ? "text-[40px] leading-[54px] md:text-[56px] md:leading-[72px]" : "text-[38px] leading-[46px] tracking-[-0.01em] md:text-[56px] md:leading-[64px]"}`}>
            {t.hero.titleStart} <span className="text-teal">{t.hero.titleAccent}</span>
          </h1>
          <p className="mt-5 max-w-lg text-[17px] leading-[29px] text-white/85 md:text-lg md:leading-[30px]">{t.hero.lead}</p>
          <div className="mt-9 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
            <Link href={`/${locale}/contact#quote`} className="btn-teal px-4">{t.hero.ctaQuote}</Link>
            <Link href={`/${locale}/products`} className="btn border border-white/70 px-4 text-white hover:bg-white hover:text-navy">{t.hero.ctaProducts}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

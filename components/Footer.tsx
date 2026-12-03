import Link from "next/link";
import SocialLinks from "./SocialLinks";
import type { Dictionary, Locale } from "@/lib/i18n";
import { site } from "@/lib/site";

export default function Footer({ locale, t }: { locale: Locale; t: Dictionary }) {
  const home = `/${locale}`;
  return (
    <footer className="bg-navy text-white/75">
      <div className="container grid gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-reversed.svg" alt="New Supertex for Medical Supplies" width={528} height={125} className="h-auto w-[180px]" />
          <p className="mt-5 max-w-sm text-sm leading-relaxed">{t.footer.tagline}</p>
        </div>
        <nav aria-label="Footer" className="md:col-span-4">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            {([["", t.nav.home], ["/about", t.nav.about], ["/products", t.nav.products], ["/solutions", t.nav.solutions], ["/distribution", t.nav.distribution], ["/manufacturers", t.nav.partners], ["/news", t.nav.news], ["/contact", t.nav.contact]] as const).map(([href, label]) => (
              <li key={href}><Link className="hover:text-white" href={`${home}${href}`}>{label}</Link></li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-3">
          <SocialLinks tone="light" />
          <p className="mt-5 text-sm">
            <a className="num hover:text-white" href={`tel:${site.phoneTel}`} dir="ltr">{site.phoneDisplay}</a>
            <br />
            <a className="hover:text-white" href={`mailto:${site.email}`}>{site.email}</a>
            <br />
            <a className="hover:text-white" href={site.location.mapsUrl} target="_blank" rel="noopener noreferrer">{t.contact.locationValue}</a>
          </p>
        </div>
      </div>
      <div className="container pb-10">
        <p lang="en" dir="ltr" className="display text-center text-[15px] font-bold tracking-[0.35em] text-white sm:text-lg md:text-xl">
          BUILDING <span className="text-teal">HEALTH</span> TOGETHER
        </p>
      </div>
      <div className="border-t border-white/10">
        <div className="container flex flex-col justify-between gap-2 py-5 text-xs text-white/50 sm:flex-row">
          <p>© {new Date().getFullYear()} {locale === "ar" ? "نيو سوبرتكس للمستلزمات الطبية" : site.name}. {t.footer.rights}</p>
          <p dir="ltr">{site.website}</p>
        </div>
      </div>
    </footer>
  );
}

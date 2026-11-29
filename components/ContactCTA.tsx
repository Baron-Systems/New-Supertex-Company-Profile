import Link from "next/link";
import type { Dictionary, Locale } from "@/lib/i18n";
import { site } from "@/lib/site";
import { WhatsappIcon } from "./icons";
import { Watermark } from "./PageHeader";

/** Navy contact panel with the "+" watermark and two buttons — placed before the footer. */
export default function ContactCTA({ locale, t }: { locale: Locale; t: Dictionary }) {
  return (
    <section className="section bg-white">
      <div className="container">
        <div className="relative overflow-hidden rounded-lg bg-navy px-6 py-12 text-white md:px-14 md:py-16">
          <Watermark className="-bottom-24 end-6" />
          <div className="relative max-w-2xl">
            <p className="kicker !text-teal">{t.contact.kicker}</p>
            <h2 className="mt-4 text-[26px] font-bold leading-tight md:text-[32px]">{t.cta.title}</h2>
            <p className="mt-3 text-lg text-white/75">{t.cta.text}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/${locale}/contact#quote`} className="btn-teal">{t.cta.quote}</Link>
              <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="btn border border-white/70 text-white hover:bg-white hover:text-navy">
                <WhatsappIcon className="h-[18px] w-[18px]" />{t.cta.whatsapp}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

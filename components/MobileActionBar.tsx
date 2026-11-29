import Link from "next/link";
import { Phone, Send } from "lucide-react";
import type { Dictionary, Locale } from "@/lib/i18n";
import { site } from "@/lib/site";
import { WhatsappIcon } from "./icons";

/** Phone-only bar fixed to the bottom of the screen: call, WhatsApp, request a quote. */
export default function MobileActionBar({ locale, t }: { locale: Locale; t: Dictionary }) {
  const item = "flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[12px] font-semibold";
  return (
    <nav
      aria-label={t.contact.kicker}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex h-16 items-stretch">
        <a href={`tel:${site.phoneTel}`} className={`${item} text-navy`}>
          <Phone className="h-5 w-5" strokeWidth={1.75} />{t.contact.call}
        </a>
        <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className={`${item} text-navy`}>
          <WhatsappIcon className="h-5 w-5" />{t.contact.whatsapp}
        </a>
        <Link href={`/${locale}/contact#quote`} className={`${item} m-2 rounded bg-teal text-navy`}>
          <Send className="h-[18px] w-[18px] rtl:-scale-x-100" strokeWidth={1.75} />{t.cta.quote}
        </Link>
      </div>
    </nav>
  );
}

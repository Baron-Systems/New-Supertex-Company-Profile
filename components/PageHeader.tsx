import Link from "next/link";
import type { Dictionary, Locale } from "@/lib/i18n";

export default function PageHeader({ locale, t, title, lead }: { locale: Locale; t: Dictionary; title: string; lead?: string }) {
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <Watermark />
      <div className="container relative py-14 md:py-20">
        <nav aria-label="Breadcrumb" className="text-sm text-white/60">
          <Link href={`/${locale}`} className="hover:text-white">{t.nav.home}</Link>
          <span className="mx-2">/</span>
          <span className="text-white/90">{title}</span>
        </nav>
        <h1 className="mt-4 text-[30px] font-extrabold leading-[38px] md:text-[40px] md:leading-[48px]">{title}</h1>
        {lead && <p className="mt-3 max-w-2xl text-lg text-white/75">{lead}</p>}
      </div>
      <Stripes className="bottom-0 end-0 hidden md:block" />
    </section>
  );
}

/** Large transparent "+" used as a watermark on navy sections (6–8% opacity). */
export function Watermark({ className = "-top-16 end-[8%]" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" className={`pointer-events-none absolute h-80 w-80 text-white opacity-[0.06] ${className}`}>
      <path d="M38 6h24v32h32v24H62v32H38V62H6V38h32z" fill="currentColor" rx="6" />
    </svg>
  );
}

/** The diagonal teal and blue stripes from the profile cover (~30°). */
export function Stripes({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 420 160" preserveAspectRatio="none" className={`pointer-events-none absolute h-28 w-[420px] ${className}`}>
      <path d="M0 160 L420 0 L420 26 L0 186 Z" fill="#47C0AA" transform="translate(0 -10)" />
      <path d="M0 160 L420 0 L420 14 L0 174 Z" fill="#2D5BB1" transform="translate(0 26)" />
    </svg>
  );
}

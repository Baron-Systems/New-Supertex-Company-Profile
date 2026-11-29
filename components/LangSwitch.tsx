"use client";

import { usePathname } from "next/navigation";

type Props = { locale: "en" | "ar"; label: string; aria: string; className?: string };

export default function LangSwitch({ locale, label, aria, className = "" }: Props) {
  const pathname = usePathname() || `/${locale}`;
  const target = locale === "en" ? "ar" : "en";
  const href = pathname.replace(/^\/(en|ar)(?=\/|$)/, `/${target}`);

  return (
    <a
      href={href}
      hrefLang={target}
      lang={target}
      aria-label={aria}
      onClick={(e) => {
        // keep the query string and the section the visitor is reading
        e.preventDefault();
        window.location.href = href + window.location.search + window.location.hash;
      }}
      className={`inline-flex h-9 items-center rounded border border-line px-3 text-sm font-medium text-navy transition-colors hover:border-navy ${target === "ar" ? "font-ar" : "font-sans"} ${className}`}
    >
      {label}
    </a>
  );
}

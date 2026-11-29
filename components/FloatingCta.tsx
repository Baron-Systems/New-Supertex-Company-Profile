"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ClipboardList, LayoutGrid } from "lucide-react";
import { useBasket } from "@/lib/quote-basket";

const ICONS = { products: LayoutGrid, quote: ClipboardList } as const;

/**
 * Floating shortcut button fixed to the corner, with a soft glow.
 * `showAfterScroll`: hidden until the visitor scrolls past most of the first screen.
 * `basketCount`: shows how many products are in the quote list.
 */
export default function FloatingCta({ href, label, icon, showAfterScroll = false, basketCount = false }: {
  href: string; label: string; icon: keyof typeof ICONS; showAfterScroll?: boolean; basketCount?: boolean;
}) {
  const [show, setShow] = useState(!showAfterScroll);
  const n = useBasket().length;
  useEffect(() => {
    if (!showAfterScroll) return;
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [showAfterScroll]);
  const Icon = ICONS[icon];

  return (
    <Link
      href={href}
      aria-label={basketCount && n > 0 ? `${label} (${n})` : label}
      tabIndex={show ? 0 : -1}
      aria-hidden={!show}
      className={`fab-glow fixed right-4 z-40 flex h-14 items-center gap-2.5 rounded-full bg-navy pe-5 ps-4 text-white ring-4 ring-white/70 transition-all duration-300 hover:bg-brand bottom-[calc(5rem+env(safe-area-inset-bottom))] lg:bottom-8 lg:right-6 ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-teal text-navy">
        <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
        {basketCount && n > 0 && (
          <span className="num absolute -end-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[11px] font-bold text-navy ring-2 ring-navy">{n}</span>
        )}
      </span>
      <span className="text-[15px] font-bold">{label}</span>
    </Link>
  );
}

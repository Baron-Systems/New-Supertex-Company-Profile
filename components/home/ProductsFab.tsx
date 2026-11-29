"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LayoutGrid } from "lucide-react";

/** Home page shortcut to the catalog: stays fixed in the corner once the visitor scrolls past the first screen. */
export default function ProductsFab({ href, label }: { href: string; label: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <Link
      href={href}
      aria-label={label}
      tabIndex={show ? 0 : -1}
      aria-hidden={!show}
      className={`group fixed right-4 z-40 flex h-14 items-center gap-2.5 rounded-full bg-navy pe-5 ps-4 text-white shadow-raised ring-4 ring-white/70 transition-all duration-300 hover:bg-brand bottom-[calc(5rem+env(safe-area-inset-bottom))] lg:bottom-8 lg:right-6 ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal text-navy">
        <LayoutGrid className="h-[18px] w-[18px]" strokeWidth={2} />
      </span>
      <span className="text-[15px] font-bold">{label}</span>
    </Link>
  );
}

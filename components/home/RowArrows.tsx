"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

/** Prev/next buttons that scroll a horizontal product row by one screen. */
export default function RowArrows({ target, labels }: { target: string; labels: { prev: string; next: string } }) {
  const scroll = (dirSign: 1 | -1) => {
    const el = document.getElementById(target);
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    el.scrollBy({ left: dirSign * (rtl ? -1 : 1) * el.clientWidth * 0.9, behavior: "smooth" });
  };
  const cls = "flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-navy transition-colors hover:border-navy hover:bg-navy hover:text-white";
  return (
    <div className="hidden gap-2 md:flex">
      <button type="button" onClick={() => scroll(-1)} aria-label={labels.prev} className={cls}><ChevronRight className="h-5 w-5 ltr:hidden" /><ChevronLeft className="h-5 w-5 rtl:hidden" /></button>
      <button type="button" onClick={() => scroll(1)} aria-label={labels.next} className={cls}><ChevronLeft className="h-5 w-5 ltr:hidden" /><ChevronRight className="h-5 w-5 rtl:hidden" /></button>
    </div>
  );
}

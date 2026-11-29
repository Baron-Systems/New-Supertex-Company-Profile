"use client";

import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { useBasket } from "@/lib/quote-basket";

/** Header icon showing how many products are in the quote basket. Empty list: goes to the catalog to pick products. */
export default function BasketButton({ href, emptyHref, label }: { href: string; emptyHref: string; label: string }) {
  const n = useBasket().length;
  return (
    <Link href={n > 0 ? href : emptyHref} aria-label={`${label} (${n})`} className="relative flex h-10 w-10 items-center justify-center rounded border border-line text-navy transition-colors hover:border-navy">
      <ClipboardList className="h-5 w-5" strokeWidth={1.75} />
      {n > 0 && (
        <span className="num absolute -end-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-teal px-1 text-[11px] font-bold text-navy">{n}</span>
      )}
    </Link>
  );
}

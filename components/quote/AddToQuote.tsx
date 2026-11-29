"use client";

import { Check, Plus } from "lucide-react";
import { basket, useBasket, type BasketProduct } from "@/lib/quote-basket";

type Props = { item: BasketProduct; labels: { add: string; added: string; short?: string; shortAdded?: string }; variant?: "card" | "large" };

/** Toggles a product in the visitor's quote basket. */
export default function AddToQuote({ item, labels, variant = "card" }: Props) {
  const items = useBasket();
  const inBasket = items.some((i) => i.slug === item.slug);
  const base = variant === "large" ? "btn w-full sm:w-auto" : "btn h-10 w-full px-3 text-[13px]";
  return (
    <button
      type="button"
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); basket.toggle(item); }}
      aria-pressed={inBasket}
      className={`${base} ${inBasket ? "bg-teal text-navy hover:bg-teal/85" : "bg-brand text-white hover:bg-brand-deep"}`}
    >
      {inBasket ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
      {variant === "card" && labels.short ? (
        <>
          <span className="whitespace-nowrap sm:hidden">{inBasket ? labels.shortAdded : labels.short}</span>
          <span className="hidden whitespace-nowrap sm:inline">{inBasket ? labels.added : labels.add}</span>
        </>
      ) : inBasket ? labels.added : labels.add}
    </button>
  );
}

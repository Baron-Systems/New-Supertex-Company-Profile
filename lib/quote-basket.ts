"use client";

import { useSyncExternalStore } from "react";
import { MAX_QTY, UNIT_KEYS, isUnit, type UnitKey } from "@/lib/units";

/** Products a visitor wants a quotation for. Kept in this browser only (localStorage). */
/** `units` = the units the admin allowed for this product; the first is the default. */
export type BasketItem = { slug: string; nameEn: string; nameAr: string; units: UnitKey[]; qty: number; unit: UnitKey };
export type BasketProduct = Pick<BasketItem, "slug" | "nameEn" | "nameAr" | "units">;

const cleanQty = (n: unknown) => {
  const v = Math.floor(Number(n));
  return Number.isFinite(v) && v >= 1 ? Math.min(v, MAX_QTY) : 1;
};

const KEY = "nst-quote-basket";
const EVENT = "nst-quote-basket";
const MAX = 50;
let cache: BasketItem[] | null = null;

function read(): BasketItem[] {
  if (cache) return cache;
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "[]");
    cache = Array.isArray(v)
      ? v.filter((x) => x && typeof x.slug === "string").slice(0, MAX)
          .map((x) => {
            const units: UnitKey[] = Array.isArray(x.units) && x.units.some(isUnit) ? x.units.filter(isUnit) : [...UNIT_KEYS];
            return { slug: x.slug, nameEn: String(x.nameEn ?? ""), nameAr: String(x.nameAr ?? ""), units, qty: cleanQty(x.qty), unit: units.includes(x.unit) ? x.unit : units[0] };
          })
      : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(items: BasketItem[]) {
  cache = items.slice(0, MAX);
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* private mode: keep in memory */ }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = null; cb(); } };
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", onStorage);
  return () => { window.removeEventListener(EVENT, cb); window.removeEventListener("storage", onStorage); };
}

const EMPTY: BasketItem[] = [];

export function useBasket() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export const basket = {
  has: (slug: string) => read().some((i) => i.slug === slug),
  toggle: (item: BasketProduct) => {
    const items = read();
    write(items.some((i) => i.slug === item.slug) ? items.filter((i) => i.slug !== item.slug) : [...items, { ...item, qty: 1, unit: item.units[0] }]);
  },
  /** qty may be NaN while the visitor is typing; it is stored as 1 then. */
  update: (slug: string, patch: { qty?: number; unit?: UnitKey }) =>
    write(read().map((i) => (i.slug === slug ? { ...i, ...(patch.qty !== undefined && { qty: cleanQty(patch.qty) }), ...(patch.unit && i.units.includes(patch.unit) && { unit: patch.unit }) } : i))),
  remove: (slug: string) => write(read().filter((i) => i.slug !== slug)),
  clear: () => write([]),
};

import "server-only";
import { db } from "@/lib/db";

export type QuoteItem = { slug: string; nameEn: string; nameAr: string; qty: number; unit: string };

export function parseItems(raw: string): QuoteItem[] {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export type RequestFilter = "new" | "all";
export const toFilter = (v: unknown): RequestFilter => (v === "all" ? "all" : "new");

/** Requests for the inbox, print view and Excel export. `id` picks a single request. */
export function findRequests({ show = "new", id, take = 200 }: { show?: RequestFilter; id?: number; take?: number }) {
  return db.quoteRequest.findMany({
    where: id ? { id } : show === "new" ? { handled: false } : {},
    orderBy: { createdAt: "desc" },
    take,
  });
}

const fmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Hebron", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false,
});

/** "2026-11-30 14:05", in Palestine time. */
export function formatDate(d: Date) {
  const p = Object.fromEntries(fmt.formatToParts(d).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day} ${p.hour === "24" ? "00" : p.hour}:${p.minute}`;
}

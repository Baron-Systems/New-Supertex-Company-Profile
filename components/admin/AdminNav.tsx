"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const LINKS = [
  { href: "/admin", label: "Products", match: (p: string) => p === "/admin" || p.startsWith("/admin/products") },
  { href: "/admin/requests", label: "Quote requests", match: (p: string) => p.startsWith("/admin/requests") },
  { href: "/admin/news", label: "News", match: (p: string) => p.startsWith("/admin/news") },
  { href: "/admin/banners", label: "Slider", match: (p: string) => p.startsWith("/admin/banners") },
  { href: "/admin/categories", label: "Categories", match: (p: string) => p.startsWith("/admin/categories") },
  { href: "/admin/brands", label: "Brands", match: (p: string) => p.startsWith("/admin/brands") },
];

/** Section links: inline in the header on desktop, a scrollable tab bar under it on phones. */
export default function AdminNav({ newRequests, variant }: { newRequests: number; variant: "desktop" | "mobile" }) {
  const pathname = usePathname() || "/admin";
  const bar = useRef<HTMLUListElement>(null);
  // Phones: keep the current section's tab in view.
  useEffect(() => {
    bar.current?.querySelector<HTMLElement>('[aria-current="page"]')?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [pathname]);
  const badge = (href: string) =>
    href === "/admin/requests" && newRequests > 0 ? <span className="num rounded-full bg-teal px-1.5 text-xs font-bold text-navy">{newRequests}</span> : null;

  if (variant === "desktop") {
    return (
      <nav aria-label="Admin" className="hidden gap-5 text-sm md:flex">
        {LINKS.map((l) => {
          const active = l.match(pathname);
          return (
            <Link key={l.href} href={l.href} aria-current={active ? "page" : undefined}
              className={`flex items-center gap-1.5 hover:text-brand ${active ? "font-semibold text-brand" : "text-navy"}`}>
              {l.label}{badge(l.href)}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav aria-label="Admin" className="border-t border-line md:hidden">
      <ul ref={bar} className="container flex gap-1.5 overflow-x-auto py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {LINKS.map((l) => {
          const active = l.match(pathname);
          return (
            <li key={l.href} className="shrink-0">
              <Link href={l.href} aria-current={active ? "page" : undefined}
                className={`flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-sm font-medium ${active ? "bg-navy text-white" : "bg-paper text-navy"}`}>
                {l.label}{badge(l.href)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

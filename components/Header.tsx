"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown, Mail, Menu, Phone, Search, X } from "lucide-react";
import LangSwitch from "./LangSwitch";
import SocialLinks from "./SocialLinks";
import BasketButton from "./quote/BasketButton";
import { site } from "@/lib/site";
import type { CategoryKey } from "@/lib/categories";
import { CATEGORY_ICONS } from "@/lib/category-icons";
import type { Dictionary, Locale } from "@/lib/i18n";

function SearchBox({ action, t, className = "" }: { action: string; t: Dictionary; className?: string }) {
  return (
    <form action={action} role="search" className={`relative ${className}`}>
      <input
        name="q" type="search" placeholder={t.search.placeholder} aria-label={t.search.label}
        className="h-11 w-full rounded-full border border-line bg-paper pe-12 ps-5 text-[15px] text-ink outline-none transition-colors placeholder:text-slate focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/15"
      />
      <button aria-label={t.search.button} className="absolute end-1 top-1 flex h-9 w-9 items-center justify-center rounded-full bg-teal text-navy transition-colors hover:bg-brand hover:text-white">
        <Search className="h-[18px] w-[18px]" />
      </button>
    </form>
  );
}

export default function Header({ locale, t, categories }: { locale: Locale; t: Dictionary; categories: CategoryKey[] }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const home = `/${locale}`;
  const pathname = usePathname() || home;
  const productsHref = `${home}/products`;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const links = [
    { href: home, label: t.nav.home },
    { href: `${home}/about`, label: t.nav.about },
    { href: productsHref, label: t.nav.products, mega: true },
    { href: `${home}/solutions`, label: t.nav.solutions },
    { href: `${home}/distribution`, label: t.nav.distribution },
    { href: `${home}/manufacturers`, label: t.nav.partners },
    { href: `${home}/news`, label: t.nav.news },
    { href: `${home}/contact`, label: t.nav.contact },
  ];
  const isActive = (href: string) => (href === home ? pathname === home : pathname.startsWith(href));
  const navLink = (active: boolean) =>
    `relative flex h-12 items-center gap-1 text-[15px] font-semibold transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:rounded-t after:bg-teal after:transition-opacity ${active ? "text-white after:opacity-100" : "text-white/80 hover:text-white after:opacity-0"}`;

  return (
    <header className={`sticky top-0 z-50 bg-white transition-shadow duration-300 ${scrolled ? "shadow-raised" : ""}`}>
      {/* Tier 1: logo, search, quote basket, language, contact */}
      <div className="container flex h-16 items-center gap-4 lg:h-[76px] lg:gap-8">
        <Link href={home} className="shrink-0" aria-label="New Supertex — home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="New Supertex for Medical Supplies" width={528} height={125} className="h-9 w-auto lg:h-11" />
        </Link>
        <SearchBox action={productsHref} t={t} className="hidden max-w-xl flex-1 lg:block" />
        <div className="ms-auto flex items-center gap-2 lg:ms-0">
          <BasketButton href={`${home}/contact#quote`} emptyHref={productsHref} label={t.basket.title} />
          <LangSwitch locale={locale} label={t.lang.switchShort} aria={t.lang.switchAria} className="lg:hidden" />
          <LangSwitch locale={locale} label={t.lang.switchLabel} aria={t.lang.switchAria} className="hidden h-10 lg:inline-flex" />
          <Link href={`${home}/contact`} className="btn-primary hidden h-10 px-5 text-sm lg:inline-flex">{t.nav.contact}</Link>
          <button
            type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? t.nav.close : t.nav.menu}
            className="flex h-10 w-10 items-center justify-center rounded border border-line text-navy lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Tier 2 (desktop): navy navigation bar with the products mega menu */}
      <nav aria-label="Main" className="relative hidden bg-navy lg:block">
        <ul className="container flex items-center gap-8">
          {links.map((l) =>
            l.mega ? (
              <li key={l.href} className="group">
                <Link href={l.href} aria-current={isActive(l.href) ? "page" : undefined} className={navLink(isActive(l.href))} aria-haspopup="true">
                  {l.label}<ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" />
                </Link>
                <div className="invisible absolute inset-x-0 top-full z-50 translate-y-1 border-t border-white/10 bg-white opacity-0 shadow-raised transition-all duration-200 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                  <div className="container grid grid-cols-4 gap-x-6 gap-y-1 py-7">
                    {categories.map((key) => {
                      const Icon = CATEGORY_ICONS[key];
                      return (
                        <Link key={key} href={`${productsHref}?category=${key}`} className="flex items-center gap-3 rounded-sm px-3 py-2.5 text-[14px] font-semibold text-navy transition-colors hover:bg-teal-50 hover:text-teal-700">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-teal-50 text-teal-700"><Icon className="h-[18px] w-[18px]" strokeWidth={1.75} /></span>
                          {t.portfolio.items[key].name}
                        </Link>
                      );
                    })}
                    <Link href={productsHref} className="flex items-center gap-3 rounded-sm bg-navy px-3 py-2.5 text-[14px] font-semibold text-white hover:bg-brand">
                      <span className="flex h-9 w-9 items-center justify-center rounded-sm bg-teal text-navy">+</span>{t.nav2.allProducts}
                    </Link>
                  </div>
                </div>
              </li>
            ) : (
              <li key={l.href}>
                <Link href={l.href} aria-current={isActive(l.href) ? "page" : undefined} className={navLink(isActive(l.href))}>{l.label}</Link>
              </li>
            ),
          )}
        </ul>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div id="mobile-nav" className="fixed inset-x-0 bottom-0 top-16 overflow-y-auto border-t border-line bg-white lg:hidden">
          <div className="container py-4"><SearchBox action={productsHref} t={t} /></div>
          <ul className="container divide-y divide-line">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setOpen(false)} aria-current={isActive(l.href) ? "page" : undefined}
                  className={`block py-4 text-lg font-semibold ${isActive(l.href) ? "text-teal-700" : "text-navy"}`}>{l.label}</Link>
              </li>
            ))}
          </ul>
          <div className="container space-y-6 py-6">
            <div className="space-y-3 rounded bg-paper p-4 text-sm">
              <a href={`tel:${site.phoneTel}`} className="flex items-center gap-3 font-semibold text-navy"><Phone className="h-4 w-4 text-teal-700" /><bdi dir="ltr">{site.phoneDisplay}</bdi></a>
              <a href={`mailto:${site.email}`} className="flex items-center gap-3 font-semibold text-navy"><Mail className="h-4 w-4 text-teal-700" />{site.email}</a>
            </div>
            <SocialLinks />
          </div>
        </div>
      )}
    </header>
  );
}

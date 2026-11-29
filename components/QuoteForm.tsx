"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useState } from "react";
import { CheckCircle2, Minus, Package, Plus, Send, X } from "lucide-react";
import { basket, useBasket, type BasketItem } from "@/lib/quote-basket";
import { MAX_QTY, UNITS, isUnit } from "@/lib/units";
import { submitQuoteAction, type QuoteState } from "@/app/[locale]/contact/actions";

type Labels = {
  name: string; organization: string; phone: string; email: string; emailHint: string; message: string; messageHint: string;
  submit: string; sending: string; success: string; error: string; rateLimited: string; unitChanged: string; required: string; phoneInvalid: string;
};

type BasketLabels = { title: string; empty: string; remove: string; clear: string; browse: string; qty: string; unit: string; less: string; more: string };

function ItemRow({ item, locale, bl }: { item: BasketItem; locale: "ar" | "en"; bl: BasketLabels }) {
  const name = locale === "ar" ? item.nameAr : item.nameEn;
  // Local text so the visitor can clear the box while typing; the basket always holds a valid number.
  const [draft, setDraft] = useState(String(item.qty));
  useEffect(() => { setDraft((d) => (Number(d) === item.qty ? d : String(item.qty))); }, [item.qty]);
  const step = (d: number) => basket.update(item.slug, { qty: item.qty + d });
  const stepBtn = "flex h-10 w-9 shrink-0 items-center justify-center text-slate hover:bg-paper hover:text-navy disabled:opacity-40";

  return (
    <li className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2.5 border-b border-line py-3 last:border-0 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto]">
      <p className="flex min-w-0 items-center gap-2 text-sm font-semibold text-navy">
        <Package className="h-4 w-4 shrink-0 text-teal-700" /><span className="truncate" title={name}>{name}</span>
      </p>
      <button type="button" onClick={() => basket.remove(item.slug)} aria-label={`${bl.remove}: ${name}`}
        className="flex h-9 w-9 items-center justify-center rounded-full text-slate hover:bg-red-50 hover:text-[#b42318] sm:order-last"><X className="h-4 w-4" /></button>
      <div className="col-span-2 flex items-center gap-2 sm:col-span-1 sm:contents">
        <div className="flex h-10 items-center overflow-hidden rounded border border-line bg-white">
          <button type="button" className={stepBtn} onClick={() => step(-1)} disabled={item.qty <= 1} aria-label={`${bl.less}: ${name}`}><Minus className="h-3.5 w-3.5" /></button>
          <input
            type="number" inputMode="numeric" min={1} max={MAX_QTY} step={1} value={draft} dir="ltr"
            aria-label={`${bl.qty}: ${name}`}
            onChange={(e) => { setDraft(e.target.value); const n = Number(e.target.value); if (e.target.value !== "" && n >= 1) basket.update(item.slug, { qty: n }); }}
            onBlur={() => setDraft(String(item.qty))}
            className="num h-10 w-20 border-x border-line text-center text-sm font-semibold text-navy outline-none [appearance:textfield] focus:bg-paper [&::-webkit-inner-spin-button]:appearance-none"
          />
          <button type="button" className={stepBtn} onClick={() => step(1)} disabled={item.qty >= MAX_QTY} aria-label={`${bl.more}: ${name}`}><Plus className="h-3.5 w-3.5" /></button>
        </div>
        {item.units.length === 1 ? (
          <span className="flex h-10 min-w-0 flex-1 items-center rounded border border-line bg-white px-3 text-sm font-medium text-navy sm:w-36 sm:flex-none">{UNITS.find((u) => u.key === item.unit)?.[locale]}</span>
        ) : (
        <select
          value={item.unit} aria-label={`${bl.unit}: ${name}`}
          onChange={(e) => isUnit(e.target.value) && basket.update(item.slug, { unit: e.target.value })}
          className="field h-10 min-w-0 flex-1 py-0 text-sm sm:w-36 sm:flex-none"
        >
          {UNITS.filter((u) => item.units.includes(u.key)).map((u) => <option key={u.key} value={u.key}>{u[locale]}</option>)}
        </select>
        )}
      </div>
    </li>
  );
}

export default function QuoteForm({ locale, labels: l, basketLabels: bl, product = "" }: { locale: "ar" | "en"; labels: Labels; basketLabels: BasketLabels; product?: string }) {
  const [state, action, pending] = useActionState<QuoteState, FormData>(submitQuoteAction, {});
  const items = useBasket();
  const itemsField = JSON.stringify(items.map(({ slug, qty, unit }) => ({ slug, qty, unit })));
  useEffect(() => { if (state.ok) basket.clear(); }, [state.ok]);
  const fe = state.fieldErrors ?? {};
  const msg = (k: string) => (fe[k] === "phoneInvalid" ? l.phoneInvalid : fe[k] ? l.required : null);

  if (state.ok) {
    return (
      <div role="status" className="flex flex-col items-center rounded-lg border border-teal/40 bg-teal-50 px-6 py-14 text-center">
        <CheckCircle2 className="h-12 w-12 text-teal-700" strokeWidth={1.5} />
        <p className="mt-4 max-w-sm text-lg font-semibold text-navy">{l.success}</p>
      </div>
    );
  }

  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, hint?: string) => (
    <label className="block">
      <span className="flex items-baseline justify-between text-sm font-semibold text-navy">{label}{hint && <span className="text-xs font-normal text-slate">{hint}</span>}</span>
      <input name={name} aria-invalid={!!fe[name]} className="field mt-1.5" {...props} />
      {msg(name) && <span className="mt-1 block text-xs text-[#b42318]">{msg(name)}</span>}
    </label>
  );

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => action(fd)); }}
      className="space-y-5"
      noValidate
    >
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="product" value={product.slice(0, 2000)} />
      <input type="hidden" name="items" value={itemsField} />
      <div className="rounded border border-line bg-paper p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-bold text-navy">{bl.title} <span className="num font-medium text-slate">({items.length})</span></p>
          {items.length > 0 && <button type="button" onClick={() => basket.clear()} className="text-xs font-semibold text-slate hover:text-[#b42318]">{bl.clear}</button>}
        </div>
        {items.length === 0 ? (
          <p className="mt-2 text-sm text-slate">
            {bl.empty} <Link href={`/${locale}/products`} className="font-semibold text-brand hover:underline">{bl.browse}</Link>
          </p>
        ) : (
          <ul className="mt-2">
            {items.map((i) => <ItemRow key={i.slug} item={i} locale={locale} bl={bl} />)}
          </ul>
        )}
      </div>
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        {field("name", l.name, { required: true, autoComplete: "name", maxLength: 120 })}
        {field("organization", l.organization, { autoComplete: "organization", maxLength: 160 })}
        {field("phone", l.phone, { required: true, type: "tel", autoComplete: "tel", dir: "ltr", maxLength: 20 })}
        {field("email", l.email, { type: "email", autoComplete: "email", dir: "ltr", maxLength: 160 }, l.emailHint)}
      </div>
      <label className="block">
        <span className="text-sm font-semibold text-navy">{l.message}</span>
        <textarea
          name="message" rows={5} required maxLength={3000} aria-invalid={!!fe.message} placeholder={l.messageHint}
          defaultValue={product ? `${product}\n` : ""} className="field mt-1.5"
        />
        {msg("message") && <span className="mt-1 block text-xs text-[#b42318]">{msg("message")}</span>}
      </label>
      {state.error && (
        <p role="alert" className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-sm text-[#b42318]">
          {state.error === "rateLimited" ? l.rateLimited : state.error === "unitChanged" ? l.unitChanged : l.error}
        </p>
      )}
      <button disabled={pending} className="btn-primary w-full disabled:opacity-60 sm:w-auto">
        <Send className="h-4 w-4 rtl:-scale-x-100" />{pending ? l.sending : l.submit}
      </button>
    </form>
  );
}

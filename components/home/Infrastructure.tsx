import { MapPin } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";
import SectionHead from "./SectionHead";
import { Watermark } from "../PageHeader";

export default function Infrastructure({ t, locale }: { t: Dictionary; locale: string }) {
  const s = t.infra;
  return (
    <section id="infrastructure" className="on-dark section relative overflow-hidden bg-navy text-white">
      <Watermark className="-top-10 end-[-40px]" />
      <div className="container section-grid relative">
        <SectionHead index="05" kicker={s.kicker} title={s.approachTitle} lead={s.approach} dark />
        <div className="section-body reveal">
          <div className="grid gap-10 border-b border-white/15 pb-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-5">
              <p className="num display font-extrabold leading-none text-white" dir="ltr" style={{ textAlign: locale === "ar" ? "right" : "left" }}>
                <span className="text-7xl md:text-8xl">8,600</span>
                <span className="ms-2 text-3xl text-teal md:text-4xl">m²</span>
              </p>
              <p className="mt-4 text-sm text-white/60">{s.capacityLabel}</p>
            </div>
            <p className="text-xl leading-snug text-white/90 md:text-2xl lg:col-span-7">{s.title}</p>
          </div>

          <ol className="grid gap-px border-b border-white/15 sm:grid-cols-2 lg:grid-cols-4">
            {s.steps.map((st, i) => (
              <li key={st.title} className="py-8 sm:pe-6 lg:[&:not(:first-child)]:border-s lg:[&:not(:first-child)]:border-white/15 lg:[&:not(:first-child)]:ps-6">
                <span className="num text-xs text-teal">0{i + 1}</span>
                <p className="mt-3 font-semibold">{st.title}</p>
                <p className="mt-1 text-sm text-white/60">{st.text}</p>
              </li>
            ))}
          </ol>

          <ul className="mt-12 grid gap-6 md:grid-cols-2">
            {s.regions.map((r) => (
              <li key={r.title} className="flex gap-4 rounded border border-white/15 p-6">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-teal" strokeWidth={1.5} />
                <div>
                  <p className="font-semibold">{r.title}</p>
                  <p className="mt-1 text-sm text-white/70">{r.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

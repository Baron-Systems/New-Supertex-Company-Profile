import { Mail } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";
import { site } from "@/lib/site";
import SectionHead from "./SectionHead";

export default function Manufacturers({ t }: { t: Dictionary }) {
  const m = t.manufacturers;
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(m.emailSubject)}`;
  return (
    <section id="manufacturers" className="section bg-paper">
      <div className="container section-grid">
        <SectionHead index="07" kicker={m.kicker} title={m.title} lead={m.lead} />
        <div className="section-body reveal">
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {m.items.map((it, i) => (
              <li key={it.title} className="card flex gap-4 shadow-card">
                <span className="num-circle">{i + 1}</span>
                <div>
                  <h3 className="text-lg font-bold leading-[26px] text-navy">{it.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate">{it.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-12 flex flex-col gap-6 rounded-lg bg-navy p-8 md:flex-row md:items-center md:justify-between md:p-10">
            <p className="max-w-xl text-lg leading-relaxed text-white">{m.ctaText}</p>
            <a href={mailto} className="btn-teal shrink-0"><Mail className="h-4 w-4" />{m.ctaButton}</a>
          </div>
        </div>
      </div>
    </section>
  );
}

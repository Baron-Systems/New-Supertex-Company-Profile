import type { Dictionary } from "@/lib/i18n";
import SectionHead from "./SectionHead";

export default function Values({ t }: { t: Dictionary }) {
  const v = t.values;
  return (
    <section id="values" className="border-t border-line">
      <div className="container section-grid section">
        <SectionHead index="02" kicker={v.kicker} title={v.title} />
        <div className="section-body reveal">
          <dl className="border-t border-navy">
            {v.items.map((it, i) => (
              <div key={it.name} className="grid gap-1 border-b border-line py-5 sm:grid-cols-12 sm:gap-6">
                <dt className="flex items-baseline gap-4 font-semibold text-navy sm:col-span-4">
                  <span className="num text-xs font-medium text-slate-400">0{i + 1}</span>
                  {it.name}
                </dt>
                <dd className="text-slate sm:col-span-8">{it.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className="bg-navy">
        <div className="container flex flex-col gap-2 py-8 md:flex-row md:items-center md:gap-8">
          <p className="shrink-0 text-sm font-semibold text-teal">{v.promiseTitle}</p>
          <p className="text-lg text-white md:text-xl">{v.promise}</p>
        </div>
      </div>
    </section>
  );
}

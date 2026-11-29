import type { Dictionary } from "@/lib/i18n";
import SectionHead from "./SectionHead";

export default function Solutions({ t }: { t: Dictionary }) {
  const s = t.solutions;
  return (
    <section id="solutions" className="section border-t border-line">
      <div className="container section-grid">
        <SectionHead index="04" kicker={s.kicker} title={s.title} lead={s.lead} />
        <div className="section-body reveal">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {s.items.map((it, i) => (
              <li key={it.title} className="card flex gap-4 shadow-card">
                <span className="num-circle">{i + 1}</span>
                <div>
                  <h3 className="text-lg font-bold leading-[26px] text-navy">{it.title}</h3>
                  <p className="mt-1.5 text-sm leading-[22px] text-slate">{it.text}</p>
                </div>
              </li>
            ))}
          </ul>

          <h3 className="mt-16 text-2xl font-bold text-navy">{s.flowTitle}</h3>
          <ol className="mt-8 grid lg:grid-cols-4">
            {s.flow.map((f, i) => (
              <li key={f.title} className="relative flex gap-4 pb-8 last:pb-0 lg:block lg:pb-0 lg:pe-6">
                {/* connector: vertical on phones, horizontal on desktop */}
                {i < s.flow.length - 1 && (
                  <span aria-hidden="true" className="absolute start-5 top-10 h-[calc(100%-2.5rem)] w-0.5 bg-teal/40 lg:start-12 lg:top-5 lg:h-0.5 lg:w-[calc(100%-3.5rem)]" />
                )}
                <span className="num-circle relative z-10 ring-4 ring-white">{i + 1}</span>
                <div className="pt-1.5 lg:pt-0">
                  <p className="text-lg font-bold text-navy lg:mt-4" style={{ fontFamily: "var(--font-cairo)" }}>{f.title}</p>
                  <p className="mt-1 text-sm text-slate">{f.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

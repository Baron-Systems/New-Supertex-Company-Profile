import type { Dictionary } from "@/lib/i18n";
import SectionHead from "./SectionHead";

/** "Why New Supertex": numbered cards on white. */
export default function Why({ t }: { t: Dictionary }) {
  const w = t.why;
  return (
    <section id="why" className="section">
      <div className="container">
        <SectionHead kicker={w.kicker} title={w.title} lead={w.lead} />
        <ol className="reveal grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {w.items.map((it, i) => (
            <li key={it.title} className="card flex gap-4 shadow-card">
              <span className="num-circle">{i + 1}</span>
              <div>
                <h3 className="text-lg font-bold leading-[26px] text-navy">{it.title}</h3>
                <p className="mt-1.5 text-sm leading-[22px] text-slate">{it.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

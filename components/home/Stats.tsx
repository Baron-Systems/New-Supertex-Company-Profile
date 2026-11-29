import type { Dictionary } from "@/lib/i18n";
import CountUp from "../CountUp";

type Stat = { value: string; label: string; highlight?: boolean };

/** Four number cards that overlap the bottom edge of the hero; the key figure sits on navy. */
export default function Stats({ t }: { t: Dictionary }) {
  return (
    <section aria-label={t.about.kicker} className="relative z-10 -mt-16 pb-12 md:-mt-20 md:pb-16">
      <div className="container">
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          {(t.stats as Stat[]).map((s) => (
            <li key={s.label} className={`rounded border-t-4 border-teal px-4 py-5 shadow-raised md:px-6 md:py-7 ${s.highlight ? "bg-navy text-white" : "bg-white text-navy"}`}>
              <p className="num display text-[28px] font-extrabold leading-none md:text-[40px]"><bdi dir="ltr"><CountUp value={s.value} /></bdi></p>
              <p className={`mt-2.5 text-[13px] md:text-sm ${s.highlight ? "text-teal" : "text-slate"}`}>{s.label}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

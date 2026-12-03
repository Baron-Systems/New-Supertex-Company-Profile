import type { Dictionary } from "@/lib/i18n";
import CountUp from "../CountUp";

type Stat = { value: string; label: string; highlight?: boolean };

/** Four compact number cards placed below the hero image; the key figure sits on navy. */
export default function Stats({ t }: { t: Dictionary }) {
  return (
    <section aria-label={t.about.kicker} className="py-6 md:py-8">
      <div className="container">
        <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-4 md:gap-4">
          {(t.stats as Stat[]).map((s) => (
            <li key={s.label} className={`rounded border-t-[3px] border-teal px-3 py-3 shadow-card md:px-5 md:py-4 ${s.highlight ? "bg-navy text-white" : "bg-white text-navy"}`}>
              <p className="num display text-[22px] font-extrabold leading-none md:text-[28px]"><bdi dir="ltr"><CountUp value={s.value} /></bdi></p>
              <p className={`mt-1.5 text-[12px] md:text-[13px] ${s.highlight ? "text-teal" : "text-slate"}`}>{s.label}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

import type { Dictionary } from "@/lib/i18n";

export default function NextChapter({ t }: { t: Dictionary }) {
  const n = t.next;
  return (
    <section id="next" className="section bg-paper">
      <div className="container">
        <div className="max-w-3xl">
          <p className="kicker">{n.kicker}</p>
          <h2 className="h2 mt-4">{n.title}</h2>
          <p className="mt-1 text-[28px] font-bold leading-tight text-teal-700 md:text-[32px]" style={{ fontFamily: "var(--font-cairo)" }}>{n.lead}</p>
        </div>
        <ol className="reveal mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {n.items.map((it, i) => (
            <li key={it.title} className="card shadow-card">
              <span className="num-circle">{i + 1}</span>
              <h3 className="mt-4 text-lg font-bold text-navy">{it.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate">{it.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

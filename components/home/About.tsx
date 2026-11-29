import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";
import SectionHead from "./SectionHead";

/** `moreHref` adds a link to the full About page (used on the home page). */
export default function About({ t, moreHref }: { t: Dictionary; moreHref?: string }) {
  const a = t.about;
  return (
    <section id="about" className="section">
      <div className="container section-grid">
        <SectionHead index="01" kicker={a.kicker} title={a.storyTitle} />
        <div className="section-body reveal">
          <p className="text-2xl font-medium leading-snug text-navy md:text-[32px] md:leading-[1.3]">{a.title}</p>
          <div className="mt-10 grid gap-6 text-[16px] leading-relaxed text-slate md:grid-cols-2 md:gap-x-10 md:gap-y-8">
            <p>{a.p1}</p>
            <p>{a.p2}</p>
            <p>{a.story}</p>
            <figure className="self-start rounded-lg bg-teal-50 px-6 py-6">
              <figcaption className="text-sm font-semibold text-teal-700">{a.roleTitle}</figcaption>
              <blockquote className="mt-2 text-lg font-medium leading-snug text-navy">{a.role}</blockquote>
            </figure>
          </div>

          <div className="mt-14 grid gap-10 md:grid-cols-2">
            {[{ h: a.missionTitle, p: a.mission }, { h: a.visionTitle, p: a.vision }].map((b) => (
              <div key={b.h} className="rounded border-t-4 border-teal bg-paper p-6 md:p-8">
                <h3 className="text-2xl font-bold text-navy">{b.h}</h3>
                <p className="mt-3 leading-relaxed text-slate">{b.p}</p>
              </div>
            ))}
          </div>

          {moreHref && (
            <Link href={moreHref} className="btn-outline mt-10">
              {a.more}<ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type Slide = { id: number; title: string; subtitle: string; cta: string; href: string; image: string; external: boolean };

/** Home page banner slider (banners come from /admin/banners). Autoplays every 6s, pauses on hover/focus,
 *  swipes on touch, and does not autoplay when the visitor prefers reduced motion. */
export default function BannerSlider({ slides, dir, labels }: { slides: Slide[]; dir: "rtl" | "ltr"; labels: { prev: string; next: string; slide: string } }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touch = useRef<number | null>(null);
  const n = slides.length;
  const go = useCallback((k: number) => setI(((k % n) + n) % n), [n]);

  useEffect(() => {
    if (n < 2 || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((v) => (v + 1) % n), 6000);
    return () => clearInterval(id);
  }, [n, paused]);

  const rtl = dir === "rtl";
  return (
    <section
      aria-roledescription="carousel"
      className="relative isolate overflow-hidden bg-navy text-white"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touch.current == null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        touch.current = null;
        if (Math.abs(dx) > 40) go(i + ((dx < 0) !== rtl ? 1 : -1));
      }}
    >
      <div className="relative h-[520px] sm:h-[560px] lg:h-[600px]">
        {slides.map((s, k) => {
          const Cta = s.external ? "a" : Link;
          return (
            <div
              key={s.id}
              role="group" aria-roledescription="slide" aria-label={`${labels.slide} ${k + 1} / ${n}`} aria-hidden={k !== i}
              className={`absolute inset-0 transition-opacity duration-700 ${k === i ? "z-10 opacity-100" : "pointer-events-none opacity-0"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.image} alt="" fetchPriority={k === 0 ? "high" : "low"} className={`absolute inset-0 h-full w-full object-cover transition-transform duration-[7000ms] ease-out ${k === i ? "scale-105" : "scale-100"}`} />
              <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/70 to-navy/20 lg:bg-gradient-to-r lg:from-navy/95 lg:via-navy/60 lg:to-transparent rtl:lg:bg-gradient-to-l" />
              <div className="container relative flex h-full flex-col justify-end pb-32 lg:justify-center lg:pb-16">
                <div className={`max-w-xl transition-all delay-200 duration-700 ${k === i ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}>
                  <span className="mb-5 block h-1 w-14 rounded bg-teal" aria-hidden="true" />
                  <h2 className="text-[34px] font-extrabold leading-[44px] md:text-[52px] md:leading-[64px]">{s.title}</h2>
                  {s.subtitle && <p className="mt-4 text-[17px] leading-[29px] text-white/85 md:text-lg">{s.subtitle}</p>}
                  {s.cta && s.href && (
                    <Cta href={s.href} {...(s.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} tabIndex={k === i ? 0 : -1} className="btn-teal mt-8">
                      {s.cta}
                    </Cta>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {n > 1 && (
        <>
          <div className="absolute inset-x-0 bottom-24 z-20 lg:bottom-28">
            <div className="container flex items-center gap-4">
              <div className="flex gap-2">
                {slides.map((s, k) => (
                  <button key={s.id} type="button" onClick={() => go(k)} aria-label={`${labels.slide} ${k + 1}`} aria-current={k === i}
                    className={`h-1.5 rounded-full transition-all ${k === i ? "w-10 bg-teal" : "w-5 bg-white/40 hover:bg-white/70"}`} />
                ))}
              </div>
              <div className="ms-auto hidden gap-2 sm:flex">
                <button type="button" onClick={() => go(i - 1)} aria-label={labels.prev} className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 text-white transition-colors hover:bg-white hover:text-navy">
                  {rtl ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
                </button>
                <button type="button" onClick={() => go(i + 1)} aria-label={labels.next} className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 text-white transition-colors hover:bg-white hover:text-navy">
                  {rtl ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

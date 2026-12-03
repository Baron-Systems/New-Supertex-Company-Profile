"use client";

import { useEffect, useRef, useState } from "react";

/** Counts the leading number of a value like "8,600 m²" or "14+" up from zero when it scrolls into view.
 *  Renders the final value on the server and when the visitor prefers reduced motion. */
export default function CountUp({ value, duration = 1400 }: { value: string; duration?: number }) {
  const m = value.match(/^([^\d]*)([\d,]+)(.*)$/);
  const target = m ? Number(m[2].replace(/,/g, "")) : NaN;
  const [shown, setShown] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!m || !Number.isFinite(target) || target < 20) return; // years like 14 or 2012 read better without counting
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;
    const [, pre, , post] = m;
    const grouped = m[2].includes(",");
    const fmt = (n: number) => `${pre}${grouped ? Math.round(n).toLocaleString("en-US") : Math.round(n)}${post}`;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / duration);
        setShown(fmt(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      setShown(fmt(0));
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return <span ref={ref}>{shown}</span>;
}

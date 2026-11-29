import type { Dictionary } from "@/lib/i18n";
import { imageUrl } from "@/lib/image-url";

type B = { id: number; name: string; logo: string; url: string };

/** Brand logos (from /admin/brands). Scrolls slowly when there are many; hidden when there are none. */
export default function Brands({ t, brands }: { t: Dictionary; brands: B[] }) {
  if (brands.length === 0) return null;
  const marquee = brands.length > 6;
  const logo = (b: B, k: string, dup = false) => {
    const img = (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={imageUrl(b.logo)!} alt={b.name} loading="lazy" className="max-h-14 w-auto max-w-[150px] object-contain opacity-70 grayscale transition-all duration-300 hover:opacity-100 hover:grayscale-0" />
    );
    return (
      <li key={k} aria-hidden={dup || undefined} className={`${dup ? "dup " : ""}flex h-24 w-44 shrink-0 items-center justify-center rounded border border-line bg-white px-5`}>
        {b.url ? <a href={b.url} target="_blank" rel="noopener noreferrer" aria-label={b.name}>{img}</a> : img}
      </li>
    );
  };
  return (
    <section className="section border-y border-line bg-white !py-14 md:!py-16">
      <div className="container">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="kicker">{t.brands.kicker}</p>
            <h2 className="mt-3 text-2xl font-bold text-navy md:text-[28px]">{t.brands.title}</h2>
          </div>
        </div>
      </div>
      {marquee ? (
        <div dir="ltr" className="brand-marquee relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
          <ul className="brand-track flex w-max gap-4">
            {brands.map((b) => logo(b, `a${b.id}`))}
            {brands.map((b) => logo(b, `b${b.id}`, true))}
          </ul>
        </div>
      ) : (
        <div className="container"><ul className="flex flex-wrap justify-center gap-4">{brands.map((b) => logo(b, String(b.id)))}</ul></div>
      )}
    </section>
  );
}

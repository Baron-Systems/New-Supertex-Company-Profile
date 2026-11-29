import type { Dictionary } from "@/lib/i18n";
import SectionHead from "./SectionHead";

// Same order as the flattened country lists in the dictionaries.
const COORDS: [number, number][] = [
  [104, 35], [79, 22], [121, 23.7], [138, 36], [127.8, 36.5], [102, 4], [101, 15], // Asia
  [10.4, 51], [2.2, 46.6], [12.6, 42.8], [15.5, 49.8], [19.1, 52], // Europe
  [-98, 39], // North America
  [30.8, 26.8], [35.2, 39], // Region
];
const HUB: [number, number] = [35.1, 31.5]; // Hebron

const W = 1000, H = 400;
const proj = ([lon, lat]: [number, number]) => [((lon + 130) * W) / 280, ((62 - lat) * H) / 67] as const;

function arc(a: readonly [number, number], b: readonly [number, number]) {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return `M${a[0].toFixed(1)},${a[1].toFixed(1)} Q${mx.toFixed(1)},${(my - d * 0.28).toFixed(1)} ${b[0].toFixed(1)},${b[1].toFixed(1)}`;
}

export default function Sourcing({ t }: { t: Dictionary }) {
  const s = t.sourcing;
  const names = s.regions.flatMap((r) => r.countries);
  const hub = proj(HUB);
  const regionLabels: [string, number, number][] = [
    [s.regions[3].name, hub[0] - 20, hub[1] + 58],
    [s.regions[1].name, proj([8, 58])[0], proj([8, 58])[1]],
    [s.regions[0].name, proj([112, 50])[0], proj([112, 50])[1]],
    [s.regions[2].name, proj([-98, 52])[0], proj([-98, 52])[1]],
  ];

  return (
    <section id="sourcing" className="section">
      <div className="container">
        <SectionHead kicker={s.kicker} title={s.title} lead={s.lead} />
        <div>
          <figure className="route-map reveal rounded-lg border border-line bg-white p-3 shadow-card md:p-6">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={s.mapLabel} className="h-auto w-full">
              <g stroke="#DCE3EB" strokeWidth="1">
                {Array.from({ length: 10 }, (_, i) => -120 + i * 30).map((lon) => {
                  const x = proj([lon, 0])[0];
                  return <line key={lon} x1={x} x2={x} y1={0} y2={H} strokeDasharray="2 5" />;
                })}
                {[60, 45, 30, 15, 0].map((lat) => {
                  const y = proj([0, lat])[1];
                  return <line key={lat} x1={0} x2={W} y1={y} y2={y} strokeDasharray={lat === 0 ? "0" : "2 5"} />;
                })}
              </g>
              <g fill="none" stroke="#2D5BB1" strokeOpacity="0.35" strokeWidth="1.2">
                {COORDS.map((c, i) => <path key={i} d={arc(hub, proj(c))} pathLength={1} className="route-arc" style={{ animationDelay: `${i * 70}ms` }} />)}
              </g>
              <g>
                {COORDS.map((c, i) => {
                  const [x, y] = proj(c);
                  return (
                    <g key={i}>
                      <title>{names[i]}</title>
                      <circle cx={x} cy={y} r="5" fill="#12234A" />
                      <circle cx={x} cy={y} r="9" fill="none" stroke="#12234A" strokeOpacity="0.2" />
                    </g>
                  );
                })}
              </g>
              <g>
                <circle cx={hub[0]} cy={hub[1]} r="16" fill="#47C0AA" fillOpacity="0.25" className="route-pulse" style={{ transformOrigin: `${hub[0]}px ${hub[1]}px` }} />
                <circle cx={hub[0]} cy={hub[1]} r="7" fill="#47C0AA" stroke="#fff" strokeWidth="2" />
                <text x={hub[0]} y={hub[1] - 24} fontSize="15" fontWeight="600" fill="#127A6B" textAnchor="middle">{s.hub}</text>
              </g>
              <g fontSize="13" fill="#526880" textAnchor="middle" letterSpacing="0.5">
                {regionLabels.map(([label, x, y]) => <text key={label} x={x} y={y}>{label}</text>)}
              </g>
            </svg>
          </figure>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {s.regions.map((r) => (
              <div key={r.name}>
                <h3 className="text-sm font-semibold text-teal-700">{r.name}</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {r.countries.map((c) => <li key={c} className="tag">{c}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-10 max-w-prose border-t border-line pt-5 text-xs leading-relaxed text-slate-400">{s.note}</p>
        </div>
      </div>
    </section>
  );
}

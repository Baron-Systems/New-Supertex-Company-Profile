import type { FeatureCollection, Geometry } from "geojson";
import { geoCentroid, geoGraticule10, geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import worldTopo from "world-atlas/countries-110m.json";
import type { Dictionary } from "@/lib/i18n";
import SectionHead from "./SectionHead";

// Same order as the flattened country lists in the dictionaries: [lon, lat] of the dot, and the ISO 3166 numeric id.
const SOURCES: { at: [number, number]; id: string }[] = [
  { at: [104, 35], id: "156" }, { at: [79, 22], id: "356" }, { at: [121, 23.7], id: "158" }, { at: [138, 36], id: "392" },
  { at: [127.8, 36.5], id: "410" }, { at: [102, 4], id: "458" }, { at: [101, 15], id: "764" }, // Asia
  { at: [10.4, 51], id: "276" }, { at: [2.2, 46.6], id: "250" }, { at: [12.6, 42.8], id: "380" },
  { at: [15.5, 49.8], id: "203" }, { at: [19.1, 52], id: "616" }, // Europe
  { at: [-98, 39], id: "840" }, // North America
  { at: [30.8, 26.8], id: "818" }, { at: [35.2, 39], id: "792" }, // Region
];
const HUB: [number, number] = [35.1, 31.5]; // Hebron
const HOME_ID = "275"; // Palestine

// Real country shapes (Natural Earth 1:110m via world-atlas), projected once on the server.
const topo = worldTopo as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
const countries = (feature(topo, topo.objects.countries) as FeatureCollection<Geometry, { name: string }>)
  .features.filter((f) => f.id !== "010"); // no Antarctica
const W = 1000;
const projection = geoNaturalEarth1().fitWidth(W, { type: "FeatureCollection", features: countries });
const toSvg = geoPath(projection);
const H = Math.ceil(toSvg.bounds({ type: "FeatureCollection", features: countries })[1][1]);
const SOURCE_IDS = new Set(SOURCES.map((x) => x.id));

// Atlas-style terrain colours, picked per country from its climate: ice, tundra/boreal, desert, tropics, temperate.
const ICE = new Set(["304"]); // Greenland
const BOREAL = new Set(["643", "124", "578", "752", "246", "352", "496"]);
const DESERT = new Set([
  "012", "434", "818", "478", "466", "562", "148", "729", "732", "682", "887", "512", "784", "634", "414", "048", "368",
  "400", "760", "364", "004", "586", "795", "860", "398", "036", "516", "072", "376", "275", "262", "706", "232", "788",
]);
function terrain(id: string, lat: number) {
  if (ICE.has(id)) return "#EEF3F4";
  if (BOREAL.has(id) || lat > 55) return "#B4C79A";
  if (DESERT.has(id)) return "#E4CF9C";
  if (Math.abs(lat) < 14) return "#79AE6E";
  return "#A3C68C";
}
const LAND = countries.map((f) => {
  const id = String(f.id);
  return { id, name: f.properties.name, d: toSvg(f) ?? "", fill: terrain(id, geoCentroid(f)[1]) };
});
const GRATICULE = toSvg(geoGraticule10()) ?? "";
const proj = (c: [number, number]) => projection(c) as [number, number];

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
    [s.regions[3].name, proj([40, 18])[0], proj([40, 18])[1]],
    [s.regions[1].name, proj([-18, 52])[0], proj([-18, 52])[1]],
    [s.regions[0].name, proj([100, 55])[0], proj([100, 55])[1]],
    [s.regions[2].name, proj([-100, 57])[0], proj([-100, 57])[1]],
  ];

  return (
    <section id="sourcing" className="section">
      <div className="container">
        <SectionHead kicker={s.kicker} title={s.title} lead={s.lead} />
        <div>
          <figure className="route-map reveal rounded-lg border border-line bg-white p-3 shadow-card md:p-6">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={s.mapLabel} className="h-auto w-full">
              <defs>
                <linearGradient id="ocean" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#B7DDF0" />
                  <stop offset="1" stopColor="#8EC3E2" />
                </linearGradient>
                <filter id="coast" x="-5%" y="-5%" width="110%" height="110%">
                  <feMorphology in="SourceAlpha" operator="dilate" radius="2.5" result="grow" />
                  <feGaussianBlur in="grow" stdDeviation="2.5" result="blur" />
                  <feFlood floodColor="#D8EEF8" />
                  <feComposite in2="blur" operator="in" result="glow" />
                  <feMerge><feMergeNode in="glow" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
              </defs>
              <rect width={W} height={H} rx="8" fill="url(#ocean)" />
              <path d={GRATICULE} fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="0.6" />
              <g stroke="#F7F3E8" strokeWidth="0.5" strokeLinejoin="round" filter="url(#coast)">
                {LAND.map((c) => <path key={c.id + c.name} d={c.d} fill={c.id === HOME_ID ? "#47C0AA" : c.fill} />)}
              </g>
              <g fill="none" stroke="#12234A" strokeWidth="1.3" strokeLinejoin="round">
                {LAND.filter((c) => SOURCE_IDS.has(c.id)).map((c) => <path key={c.id} d={c.d} fill="#12234A" fillOpacity="0.12" />)}
              </g>
              <g fill="none" stroke="#12234A" strokeOpacity="0.55" strokeWidth="1.4">
                {SOURCES.map((c, i) => <path key={i} d={arc(hub, proj(c.at))} pathLength={1} className="route-arc" style={{ animationDelay: `${i * 70}ms` }} />)}
              </g>
              <g>
                {SOURCES.map((c, i) => {
                  const [x, y] = proj(c.at);
                  return (
                    <g key={i}>
                      <title>{names[i]}</title>
                      <circle cx={x} cy={y} r="4.5" fill="#12234A" stroke="#fff" strokeWidth="1.5" />
                      <circle cx={x} cy={y} r="7.5" fill="none" stroke="#12234A" strokeOpacity="0.25" />
                    </g>
                  );
                })}
              </g>
              <g>
                <circle cx={hub[0]} cy={hub[1]} r="16" fill="#47C0AA" fillOpacity="0.25" className="route-pulse" style={{ transformOrigin: `${hub[0]}px ${hub[1]}px` }} />
                <circle cx={hub[0]} cy={hub[1]} r="7" fill="#47C0AA" stroke="#fff" strokeWidth="2" />
                <text x={hub[0] + 14} y={hub[1] + 5} fontSize="15" fontWeight="700" fill="#127A6B" stroke="#fff" strokeWidth="3" paintOrder="stroke" textAnchor="start" direction="ltr">{s.hub}</text>
              </g>
              <g fontSize="14" fontWeight="600" fill="#12234A" stroke="#fff" strokeWidth="3" paintOrder="stroke" strokeOpacity="0.8" textAnchor="middle" letterSpacing="0.5">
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

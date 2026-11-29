import { requireAdmin } from "@/lib/auth";
import { findRequests, formatDate, parseItems, toFilter } from "@/lib/quote-requests";
import { site } from "@/lib/site";
import { unitLabel } from "@/lib/units";
import PrintToolbar from "@/components/admin/PrintToolbar";

export const dynamic = "force-dynamic";
export const metadata = { title: "Print — Quote requests" };

type Props = { searchParams: Promise<{ show?: string; id?: string }> };

/** Printable quote requests (A4): one request per page. `?id=5` prints a single request. */
export default async function PrintRequests({ searchParams }: Props) {
  await requireAdmin();
  const sp = await searchParams;
  const id = Number(sp.id);
  const requests = await findRequests({ show: toFilter(sp.show), id: Number.isInteger(id) && id > 0 ? id : undefined, take: 500 });
  const printed = formatDate(new Date());

  return (
    <div className="min-h-screen bg-paper print:bg-white">
      <style>{`@page { size: A4; margin: 14mm; } @media print { html, body { background: #fff !important; } }`}</style>
      <PrintToolbar count={requests.length} />
      {requests.length === 0 && <p className="py-20 text-center text-slate">Nothing to print.</p>}
      {requests.map((r) => {
        const items = parseItems(r.items);
        const legacy = r.product.split("\n").filter(Boolean);
        return (
          <article key={r.id} className="mx-auto my-6 max-w-[210mm] break-after-page bg-white p-10 shadow-card last:break-after-auto print:my-0 print:max-w-none print:p-0 print:shadow-none">
            <header className="flex items-start justify-between gap-6 border-b-2 border-navy pb-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.svg" alt="New Supertex for Medical Supplies" className="h-12 w-auto" />
              <div className="text-end text-xs leading-relaxed text-slate">
                <p dir="ltr">{site.phoneDisplay}</p>
                <p>{site.email}</p>
                <p>Hebron, Palestine</p>
              </div>
            </header>

            <div className="mt-6 flex items-end justify-between gap-6">
              <div>
                <h1 className="text-2xl font-bold text-navy">Quote request <span className="font-ar text-slate">· طلب عرض سعر</span></h1>
                <p className="num mt-1 text-sm text-slate">No. {r.id} · {formatDate(r.createdAt)} · {r.handled ? "Handled" : "New"}</p>
              </div>
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-x-8 gap-y-3 rounded border border-line p-5 text-sm">
              {[
                ["Name", r.name],
                ["Organization", r.organization || "—"],
                ["Phone", r.phone],
                ["Email", r.email || "—"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs font-semibold text-teal-700">{k}</dt>
                  <dd className="mt-0.5 font-medium text-navy"><bdi>{v}</bdi></dd>
                </div>
              ))}
            </dl>

            {items.length > 0 && (
              <table className="mt-6 w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-navy text-white print:bg-navy" style={{ printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}>
                    <th className="w-10 px-3 py-2 text-start font-semibold">#</th>
                    <th className="px-3 py-2 text-start font-semibold">Product</th>
                    <th className="w-24 px-3 py-2 text-end font-semibold">Quantity</th>
                    <th className="w-28 px-3 py-2 text-start font-semibold">Unit</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((it, k) => (
                    <tr key={k} className="break-inside-avoid border-b border-line">
                      <td className="num px-3 py-2.5 align-top text-slate">{k + 1}</td>
                      <td className="px-3 py-2.5 align-top">
                        <span className="block font-medium text-navy">{it.nameEn}</span>
                        <span className="block font-ar text-slate"><bdi>{it.nameAr}</bdi></span>
                      </td>
                      <td className="num px-3 py-2.5 text-end align-top text-base font-bold text-navy">{Number(it.qty).toLocaleString("en-US")}</td>
                      <td className="px-3 py-2.5 align-top text-navy">{unitLabel(it.unit, "en")}<span className="block font-ar text-slate">{unitLabel(it.unit, "ar")}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {items.length === 0 && legacy.length > 0 && (
              <div className="mt-6">
                <p className="text-xs font-semibold text-teal-700">Products</p>
                <ul className="mt-2 list-disc ps-5 text-sm text-navy">{legacy.map((p, k) => <li key={k} dir="auto">{p}</li>)}</ul>
              </div>
            )}

            {r.message && (
              <div className="mt-6 break-inside-avoid">
                <p className="text-xs font-semibold text-teal-700">Message</p>
                <p className="mt-2 whitespace-pre-line rounded border border-line p-4 text-sm leading-relaxed text-ink" dir="auto">{r.message}</p>
              </div>
            )}

            <footer className="mt-10 flex justify-between border-t border-line pt-3 text-[11px] text-slate">
              <span>{site.name} · {site.website}</span>
              <span className="num">Printed {printed}</span>
            </footer>
          </article>
        );
      })}
    </div>
  );
}

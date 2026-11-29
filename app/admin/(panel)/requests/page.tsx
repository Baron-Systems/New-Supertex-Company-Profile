import Link from "next/link";
import { Building2, FileSpreadsheet, Mail, Phone, Printer } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { DeleteRequest, HandledButton } from "@/components/admin/RequestActions";
import { WhatsappIcon } from "@/components/icons";
import { unitLabel } from "@/lib/units";
import { findRequests, formatDate, parseItems, toFilter } from "@/lib/quote-requests";

type Props = { searchParams: Promise<{ show?: string }> };

export default async function RequestsPage({ searchParams }: Props) {
  await requireAdmin();
  const show = toFilter((await searchParams).show);
  const [requests, newCount] = await Promise.all([
    findRequests({ show }),
    db.quoteRequest.count({ where: { handled: false } }),
  ]);
  const tab = (key: string, label: string) => (
    <Link href={key === "new" ? "/admin/requests" : "/admin/requests?show=all"}
      className={`rounded-sm px-3 py-1.5 text-sm font-medium ${show === key ? "bg-navy text-white" : "text-navy hover:bg-white"}`}>{label}</Link>
  );
  const waNumber = (phone: string) => phone.replace(/[^0-9]/g, "").replace(/^0(?=5)/, "970");

  return (
    <>
      <h1 className="text-2xl font-bold text-navy">Quote requests</h1>
      <p className="mt-1 text-sm text-slate">Sent from the contact page of the website.</p>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">{tab("new", `New (${newCount})`)}{tab("all", "All")}</div>
        {requests.length > 0 && (
          <div className="flex gap-2">
            <a href={`/admin/print/requests?show=${show}`} target="_blank" rel="noopener" className="btn h-9 border border-line bg-white px-3 text-sm text-navy hover:border-navy">
              <Printer className="h-4 w-4" />Print {show === "new" ? "new" : "all"}
            </a>
            <a href={`/admin/requests/export?show=${show}`} download className="btn h-9 bg-[#1D6F42] px-3 text-sm text-white hover:bg-[#185c37]">
              <FileSpreadsheet className="h-4 w-4" />Download Excel
            </a>
          </div>
        )}
      </div>

      <ul className="mt-6 space-y-4">
        {requests.length === 0 && (
          <li className="rounded border border-line bg-white px-6 py-14 text-center text-slate">
            {show === "new" ? "No new requests." : "No requests yet."}
          </li>
        )}
        {requests.map((r) => (
          <li key={r.id} className={`rounded border bg-white p-6 ${r.handled ? "border-line opacity-75" : "border-teal/60"}`}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="flex items-center gap-2 text-lg font-semibold text-navy">
                  {!r.handled && <span className="h-2 w-2 rounded-full bg-teal" aria-label="New" />}
                  <bdi>{r.name}</bdi>
                </p>
                {r.organization && <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate"><Building2 className="h-4 w-4" /><bdi>{r.organization}</bdi></p>}
              </div>
              <p className="num text-sm text-slate">{formatDate(r.createdAt)} · {r.locale.toUpperCase()}</p>
            </div>
            {parseItems(r.items).length > 0 && (
              <div className="mt-4 overflow-x-auto rounded-sm border border-line">
                <table className="w-full min-w-[300px] text-sm">
                  <thead className="bg-paper text-start text-xs font-semibold text-teal-700">
                    <tr><th className="px-3 py-2 text-start">Product</th><th className="px-3 py-2 text-end">Quantity</th><th className="px-3 py-2 text-start">Unit</th></tr>
                  </thead>
                  <tbody>
                    {parseItems(r.items).map((it, k) => (
                      <tr key={k} className="border-t border-line">
                        <td className="px-3 py-2 text-navy">
                          <Link href={`/en/products/${it.slug}`} target="_blank" className="font-medium hover:underline">{it.nameEn}</Link>
                          {it.nameAr && <span className="block text-slate"><bdi>{it.nameAr}</bdi></span>}
                        </td>
                        <td className="num px-3 py-2 text-end font-semibold text-navy">{Number(it.qty).toLocaleString("en-US")}</td>
                        <td className="px-3 py-2 text-navy">{unitLabel(it.unit, "en")}<span className="block text-slate">{unitLabel(it.unit, "ar")}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {r.product && (
              <div className="mt-4">
                <p className="text-xs font-semibold text-teal-700">Products</p>
                <ul className="mt-1.5 flex flex-wrap gap-2">
                  {r.product.split("\n").filter(Boolean).map((p, k) => <li key={k} className="rounded-full border border-line bg-paper px-3 py-1 text-sm text-navy" dir="auto">{p}</li>)}
                </ul>
              </div>
            )}
            {r.message && <p className="mt-4 whitespace-pre-line rounded-sm bg-paper p-4 text-[15px] text-ink" dir="auto">{r.message}</p>}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2 text-sm">
                <a href={`tel:${r.phone.replace(/\s/g, "")}`} className="btn h-9 border border-line px-3 text-navy hover:border-navy"><Phone className="h-4 w-4" /><span dir="ltr">{r.phone}</span></a>
                <a href={`https://wa.me/${waNumber(r.phone)}`} target="_blank" rel="noopener noreferrer" className="btn h-9 border border-line px-3 text-navy hover:border-navy"><WhatsappIcon className="h-4 w-4" />WhatsApp</a>
                {r.email && <a href={`mailto:${r.email}`} className="btn h-9 border border-line px-3 text-navy hover:border-navy"><Mail className="h-4 w-4" />{r.email}</a>}
              </div>
              <div className="flex items-center gap-1">
                <a href={`/admin/print/requests?id=${r.id}`} target="_blank" rel="noopener" aria-label={`Print request ${r.id}`} title="Print"
                  className="flex h-9 w-9 items-center justify-center rounded text-slate hover:bg-white hover:text-navy"><Printer className="h-4 w-4" /></a>
                <a href={`/admin/requests/export?id=${r.id}`} download aria-label={`Download request ${r.id} as Excel`} title="Download Excel"
                  className="flex h-9 w-9 items-center justify-center rounded text-[#1D6F42] hover:bg-white hover:text-[#185c37]"><FileSpreadsheet className="h-4 w-4" /></a>
                <HandledButton id={r.id} handled={r.handled} />
                <DeleteRequest id={r.id} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

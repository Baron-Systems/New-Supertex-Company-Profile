import ExcelJS from "exceljs";
import { isAdmin } from "@/lib/auth";
import { findRequests, formatDate, parseItems, toFilter } from "@/lib/quote-requests";
import { unitLabel } from "@/lib/units";

export const dynamic = "force-dynamic";

const NAVY = "FF12234A";
const PAPER = "FFF4F6F8";

/** Excel download of quote requests: one row per requested product. */
export async function GET(req: Request) {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });
  const url = new URL(req.url);
  const show = toFilter(url.searchParams.get("show"));
  const id = Number(url.searchParams.get("id"));
  const single = Number.isInteger(id) && id > 0 ? id : undefined;
  const requests = await findRequests({ show, id: single, take: 5000 });
  if (single && requests.length === 0) return new Response("Not found", { status: 404 });

  const wb = new ExcelJS.Workbook();
  wb.creator = "New Supertex";
  wb.created = new Date();
  const ws = wb.addWorksheet("Quote requests", { views: [{ state: "frozen", ySplit: 1 }] });
  ws.columns = [
    { header: "Request #", key: "id", width: 11 },
    { header: "Date", key: "date", width: 18 },
    { header: "Status", key: "status", width: 11 },
    { header: "Name", key: "name", width: 24 },
    { header: "Organization", key: "org", width: 26 },
    { header: "Phone", key: "phone", width: 17 },
    { header: "Email", key: "email", width: 26 },
    { header: "Product", key: "productEn", width: 36 },
    { header: "المنتج", key: "productAr", width: 34 },
    { header: "Quantity", key: "qty", width: 11 },
    { header: "Unit", key: "unit", width: 12 },
    { header: "الوحدة", key: "unitAr", width: 12 },
    { header: "Message", key: "message", width: 50 },
    { header: "Language", key: "locale", width: 10 },
  ];

  let shade = false;
  for (const r of requests) {
    const base = {
      id: r.id, date: formatDate(r.createdAt), status: r.handled ? "Handled" : "New", name: r.name, org: r.organization,
      phone: r.phone, email: r.email, message: r.message, locale: r.locale.toUpperCase(),
    };
    const items = parseItems(r.items);
    const lines = items.length
      ? items.map((it) => ({ ...base, productEn: it.nameEn, productAr: it.nameAr, qty: Number(it.qty), unit: unitLabel(it.unit, "en"), unitAr: unitLabel(it.unit, "ar") }))
      : [{ ...base, productEn: r.product.replace(/\n+/g, " · "), productAr: "", qty: null, unit: "", unitAr: "" }];
    shade = !shade;
    for (const line of lines) {
      const row = ws.addRow(line);
      if (shade) row.fill = { type: "pattern", pattern: "solid", fgColor: { argb: PAPER } };
    }
  }

  const header = ws.getRow(1);
  header.height = 22;
  header.eachCell((c) => {
    c.font = { bold: true, color: { argb: "FFFFFFFF" } };
    c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY } };
    c.alignment = { vertical: "middle" };
  });
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: ws.columns.length } };
  ws.eachRow((row, n) => {
    if (n === 1) return;
    row.alignment = { vertical: "top", wrapText: true };
    row.getCell("qty").numFmt = "#,##0";
    for (const k of ["productAr", "unitAr"]) row.getCell(k).alignment = { vertical: "top", wrapText: true, horizontal: "right", readingOrder: "rtl" };
    row.getCell("phone").numFmt = "@";
  });

  const buf = await wb.xlsx.writeBuffer();
  const day = formatDate(new Date()).slice(0, 10);
  return new Response(buf as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${single ? `quote-request-${single}` : `quote-requests-${show}`}-${day}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}

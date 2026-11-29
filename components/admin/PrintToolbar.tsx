"use client";

import { useEffect } from "react";
import { Printer, X } from "lucide-react";

/** Opens the print dialog once the page has loaded; hidden on paper. */
export default function PrintToolbar({ count }: { count: number }) {
  useEffect(() => {
    if (count === 0) return;
    const t = setTimeout(() => window.print(), 400);
    return () => clearTimeout(t);
  }, [count]);
  return (
    <div className="print:hidden sticky top-0 z-10 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[210mm] items-center justify-between gap-3 px-4 py-3">
        <p className="text-sm text-slate">{count} {count === 1 ? "request" : "requests"}</p>
        <div className="flex gap-2">
          <button onClick={() => window.print()} className="btn-primary h-10 px-4 text-sm"><Printer className="h-4 w-4" />Print</button>
          <button onClick={() => window.close()} className="btn h-10 border border-line px-3 text-sm text-navy hover:border-navy"><X className="h-4 w-4" />Close</button>
        </div>
      </div>
    </div>
  );
}

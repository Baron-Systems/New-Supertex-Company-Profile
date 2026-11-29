"use client";

import { Check, RotateCcw, Trash2 } from "lucide-react";
import { deleteRequestAction, toggleRequestAction } from "@/app/admin/actions";

export function HandledButton({ id, handled }: { id: number; handled: boolean }) {
  return (
    <form action={toggleRequestAction}>
      <input type="hidden" name="id" value={id} />
      <button className={`btn h-9 px-3 text-sm ${handled ? "border border-line text-slate hover:border-navy" : "bg-teal text-navy hover:bg-teal/80"}`}>
        {handled ? <><RotateCcw className="h-4 w-4" />Mark as new</> : <><Check className="h-4 w-4" />Mark as handled</>}
      </button>
    </form>
  );
}

export function DeleteRequest({ id }: { id: number }) {
  return (
    <form action={deleteRequestAction} onSubmit={(e) => { if (!confirm("Delete this request? This cannot be undone.")) e.preventDefault(); }}>
      <input type="hidden" name="id" value={id} />
      <button className="flex h-9 w-9 items-center justify-center rounded text-slate hover:bg-red-50 hover:text-red-600" aria-label="Delete request">
        <Trash2 className="h-4 w-4" />
      </button>
    </form>
  );
}

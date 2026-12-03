"use client";

import { useFormStatus } from "react-dom";
import { Trash2 } from "lucide-react";
import { deleteNewsAction, deleteProductAction, toggleNewsAction, toggleProductAction } from "@/app/admin/actions";

function Switch({ on, label }: { on: boolean; label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={pending}
      className={`relative h-5 w-9 rounded-full transition-colors disabled:opacity-50 ${on ? "bg-teal" : "bg-line"}`}
    >
      <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${on ? "left-[18px]" : "left-0.5"}`} />
    </button>
  );
}

export function ToggleForm({ id, field, on, label }: { id: number; field: "published" | "featured"; on: boolean; label: string }) {
  return (
    <form action={toggleProductAction}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="field" value={field} />
      <Switch on={on} label={label} />
    </form>
  );
}

export function DeleteForm({ id, name }: { id: number; name: string }) {
  return (
    <form
      action={deleteProductAction}
      onSubmit={(e) => { if (!confirm(`Delete "${name}"? This cannot be undone.`)) e.preventDefault(); }}
    >
      <input type="hidden" name="id" value={id} />
      <button className="flex h-8 w-8 items-center justify-center rounded text-slate hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${name}`}>
        <Trash2 className="h-4 w-4" />
      </button>
    </form>
  );
}

export function NewsToggle({ id, on }: { id: number; on: boolean }) {
  return (
    <form action={toggleNewsAction}>
      <input type="hidden" name="id" value={id} />
      <Switch on={on} label="Published" />
    </form>
  );
}

export function NewsDelete({ id, title }: { id: number; title: string }) {
  return (
    <form action={deleteNewsAction} onSubmit={(e) => { if (!confirm(`Delete the article "${title}"? This cannot be undone.`)) e.preventDefault(); }}>
      <input type="hidden" name="id" value={id} />
      <button className="flex h-8 w-8 items-center justify-center rounded text-slate hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${title}`}>
        <Trash2 className="h-4 w-4" />
      </button>
    </form>
  );
}

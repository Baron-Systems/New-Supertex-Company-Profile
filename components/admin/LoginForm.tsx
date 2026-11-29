"use client";

import { startTransition, useActionState } from "react";
import { loginAction, type LoginState } from "@/app/admin/actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});
  return (
    <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => action(fd)); }} className="space-y-5">
      <label className="block">
        <span className="text-sm font-medium text-navy">Username</span>
        <input name="username" autoComplete="username" required className="field mt-1.5" />
      </label>
      <label className="block">
        <span className="text-sm font-medium text-navy">Password</span>
        <input name="password" type="password" autoComplete="current-password" required className="field mt-1.5" />
      </label>
      {state.error && <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
      <button disabled={pending} className="btn-primary w-full disabled:opacity-60">{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}

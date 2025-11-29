"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="inline-flex items-center gap-2 rounded-xl border border-slate-800/60 bg-slate-950/60 px-4 py-2 text-sm text-slate-300 transition hover:border-slate-700 hover:text-white"
    >
      <span className="size-1.5 rounded-full bg-rose-400" />
      Sign out
    </button>
  );
}

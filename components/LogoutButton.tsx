"use client";

import { signOut } from "next-auth/react";

export function LogoutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="w-full rounded-lg border border-slate-600 py-3 text-slate-300 hover:bg-slate-800"
    >
      Вийти
    </button>
  );
}

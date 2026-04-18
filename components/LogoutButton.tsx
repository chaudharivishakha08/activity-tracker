"use client";

import { useState, useTransition } from "react";
import { signOut } from "next-auth/react";

import { LogoutIcon } from "@/components/ui/Icons";

export function LogoutButton() {
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
        onClick={() => {
          setError("");
          startTransition(async () => {
            try {
              await signOut({ callbackUrl: "/login" });
            } catch {
              setError("Unable to sign out right now.");
            }
          });
        }}
        disabled={pending}
        aria-label={pending ? "Logging out" : "Logout"}
        title="Logout"
      >
        <LogoutIcon className="h-5 w-5" />
      </button>
      {error ? <p className="text-xs text-red-600">{error}</p> : null}
    </div>
  );
}

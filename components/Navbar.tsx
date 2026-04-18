import Image from "next/image";
import Link from "next/link";

import { LogoutButton } from "@/components/LogoutButton";
import type { SessionUserShape } from "@/types";

export function Navbar({
  user,
  role,
}: {
  user: SessionUserShape;
  role: "user" | "admin";
}) {
  const baseHref = role === "admin" ? "/admin/tasks" : "/user/tasks";

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/92 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between rounded-[28px] border border-slate-200 bg-white px-3 py-3 shadow-[0_12px_30px_rgba(17,24,39,0.05)] sm:px-4">
          <Link href={baseHref} className="flex min-w-0 items-center gap-3">
            <Image
              src="/activity-tracker-logo.svg"
              alt="Activity Tracker logo"
              width={44}
              height={44}
              className="h-11 w-11 shrink-0 rounded-2xl sm:h-12 sm:w-12"
            />
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold tracking-tight text-slate-900">
                Activity Tracker
              </p>
            </div>
          </Link>

          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50/90 px-2.5 py-1.5 sm:px-3 sm:py-2">
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#cc540d] text-sm font-semibold text-white sm:h-10 sm:w-10">
              {user.image ? (
                <Image src={user.image} alt={user.name} fill className="object-cover" />
                ) : (
                  user.name.slice(0, 1).toUpperCase()
                )}
            </div>
            <div className="hidden min-w-0 sm:block">
              <p className="truncate text-sm font-medium text-slate-900">{user.name}</p>
              <p className="text-xs text-slate-500">
                {role === "admin" ? "Admin" : "User"}
              </p>
            </div>
          </div>
            <div className="sm:hidden">
              <LogoutButton />
            </div>
            <div className="hidden sm:block">
              <LogoutButton />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

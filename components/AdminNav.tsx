"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin/tasks", label: "Tasks" },
  { href: "/admin/daily", label: "Daily Overview" },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="grid grid-cols-2 gap-2 rounded-[24px] border border-slate-200 bg-white p-2 shadow-[0_10px_30px_rgba(17,24,39,0.05)] lg:grid-cols-1 lg:p-2.5">
      {items.map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`rounded-full px-4 py-2.5 text-center text-sm font-medium transition lg:rounded-2xl lg:text-left ${
              isActive
                ? "bg-slate-950 !text-white"
                : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

"use client";

import type { ReactNode } from "react";
import { useState } from "react";

interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
}

export function Tabs({
  items,
  defaultTab,
}: {
  items: TabItem[];
  defaultTab?: string;
}) {
  const [activeTab, setActiveTab] = useState(defaultTab ?? items[0]?.id ?? "");

  const current = items.find((item) => item.id === activeTab) ?? items[0];
  const mobileGridClass =
    items.length <= 2 ? "grid-cols-2" : "grid-cols-2";

  return (
    <div className="space-y-4">
      <div className="rounded-[26px] border border-[var(--border)] bg-white p-2 shadow-[0_6px_18px_rgba(17,24,39,0.04)]">
        <div className={`grid ${mobileGridClass} gap-2 md:flex`}>
          {items.map((item) => {
            const isActive = item.id === current.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`min-w-0 rounded-full px-1.5 py-1.5 text-center text-[11px] font-medium transition sm:px-3 sm:py-2.5 sm:text-sm md:flex-1 ${
                  isActive
                    ? "bg-slate-950 text-white shadow-sm"
                    : "text-slate-500 hover:bg-slate-100"
                }`}
              >
                <span className="block truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div>{current.content}</div>
    </div>
  );
}

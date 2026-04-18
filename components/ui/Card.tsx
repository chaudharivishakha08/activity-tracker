import type { ReactNode } from "react";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-[28px] border border-[var(--border)] bg-[var(--card)] shadow-[0_10px_30px_rgba(17,24,39,0.05)] ${className}`}
    >
      {children}
    </div>
  );
}

"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

type IconButtonVariant = "default" | "danger";

const variants: Record<IconButtonVariant, string> = {
  default:
    "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700",
  danger:
    "border-red-200 bg-white text-red-500 hover:border-red-300 hover:bg-red-50 hover:text-red-700",
};

export function IconButton({
  children,
  label,
  className = "",
  variant = "default",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  label: string;
  variant?: IconButtonVariant;
}) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

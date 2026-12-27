import type { InputHTMLAttributes, ReactNode } from "react";
export const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) => <div className={`rounded-2xl border border-ink/10 bg-white p-5 ${className}`}>{children}</div>;
export const Badge = ({ ok }: { ok: boolean }) => <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${ok ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}`}>{ok ? "Verified" : "Estimated"}</span>;
export const Field = ({ label, ...p }: { label: string } & InputHTMLAttributes<HTMLInputElement>) => (
  <label className="block text-sm font-medium">{label}
    <input {...p} suppressHydrationWarning autoComplete="off" className="mt-1 w-full rounded-lg border border-ink/20 bg-white px-3 py-2.5 font-normal outline-none focus:border-rani focus:ring-2 focus:ring-rani/30" />
  </label>
);

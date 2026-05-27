import Link from "next/link";
import type { ReactNode } from "react";

export function Shell({ children }: { children: ReactNode }) {
  return <div className="min-h-screen bg-[#f6f7f4] text-[#17201d]">{children}</div>;
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-lg border border-[#d9ded6] bg-white shadow-sm ${className}`}>{children}</section>;
}

export function Field({
  label,
  name,
  type = "text",
  required,
  defaultValue,
  placeholder
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  defaultValue?: string;
  placeholder?: string;
}) {
  return (
    <label className="grid gap-1.5 text-sm font-medium text-[#2d3a35]">
      {label}
      <input
        className="h-11 rounded-md border border-[#cdd5cf] bg-white px-3 text-sm outline-none focus:border-[#0f766e] focus:ring-2 focus:ring-[#99d4c8]"
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        placeholder={placeholder}
      />
    </label>
  );
}

export function TextArea({
  label,
  name,
  required,
  defaultValue,
  rows = 4
}: {
  label: string;
  name: string;
  required?: boolean;
  defaultValue?: string;
  rows?: number;
}) {
  return (
    <label className="grid gap-1.5 text-sm font-medium text-[#2d3a35]">
      {label}
      <textarea
        className="rounded-md border border-[#cdd5cf] bg-white px-3 py-2 text-sm outline-none focus:border-[#0f766e] focus:ring-2 focus:ring-[#99d4c8]"
        name={name}
        required={required}
        defaultValue={defaultValue}
        rows={rows}
      />
    </label>
  );
}

export function Select({
  label,
  name,
  defaultValue,
  children
}: {
  label: string;
  name: string;
  defaultValue?: string;
  children: ReactNode;
}) {
  return (
    <label className="grid gap-1.5 text-sm font-medium text-[#2d3a35]">
      {label}
      <select
        className="h-11 rounded-md border border-[#cdd5cf] bg-white px-3 text-sm outline-none focus:border-[#0f766e] focus:ring-2 focus:ring-[#99d4c8]"
        name={name}
        defaultValue={defaultValue}
      >
        {children}
      </select>
    </label>
  );
}

export function Checkbox({ label, name, defaultChecked }: { label: string; name: string; defaultChecked?: boolean }) {
  return (
    <label className="flex items-center gap-2 text-sm font-medium text-[#2d3a35]">
      <input className="h-4 w-4 rounded border-[#9ca8a1] accent-[#0f766e]" name={name} type="checkbox" defaultChecked={defaultChecked} />
      {label}
    </label>
  );
}

export function Button({ children, variant = "primary" }: { children: ReactNode; variant?: "primary" | "secondary" }) {
  const className =
    variant === "primary"
      ? "bg-[#0f766e] text-white hover:bg-[#0b5f59]"
      : "border border-[#cbd5cf] bg-white text-[#17201d] hover:bg-[#eef2ee]";
  return <button className={`inline-flex h-10 items-center justify-center rounded-md px-4 text-sm font-semibold transition ${className}`}>{children}</button>;
}

export function LinkButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link className="inline-flex h-10 items-center justify-center rounded-md border border-[#cbd5cf] bg-white px-4 text-sm font-semibold text-[#17201d] hover:bg-[#eef2ee]" href={href}>
      {children}
    </Link>
  );
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "good" | "warn" | "bad" }) {
  const tones = {
    neutral: "bg-[#edf1ed] text-[#31413b]",
    good: "bg-[#dff7ea] text-[#17653c]",
    warn: "bg-[#fff2c7] text-[#755500]",
    bad: "bg-[#ffe1de] text-[#8a241a]"
  };
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

import type { ReactNode } from "react";
import { cn } from "../lib/utils";

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("bg-surface border border-border rounded-2xl p-4", className)}>{children}</div>;
}

export function Button({ children, onClick, variant = "primary", className, disabled }: {
  children: ReactNode; onClick?: () => void; variant?: "primary" | "ghost" | "danger" | "outline"; className?: string; disabled?: boolean;
}) {
  const styles = {
    primary: "bg-accent text-white hover:opacity-90",
    ghost: "hover:bg-hover",
    danger: "bg-red-600 text-white hover:bg-red-700",
    outline: "border border-border hover:bg-hover",
  }[variant];
  return (
    <button onClick={onClick} disabled={disabled} className={cn("px-3 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50", styles, className)}>
      {children}
    </button>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn("w-full px-3 py-2 rounded-lg bg-input border border-border text-sm outline-none focus:border-accent", props.className)} />;
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn("w-full px-3 py-2 rounded-lg bg-input border border-border text-sm outline-none focus:border-accent resize-y", props.className)} />;
}

export function Select({ children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn("px-3 py-2 rounded-lg bg-input border border-border text-sm outline-none", props.className)}>{children}</select>;
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex items-center justify-between gap-3 py-2 cursor-pointer">
      <span className="text-sm">{label}</span>
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn("w-11 h-6 rounded-full transition-colors relative", checked ? "bg-accent" : "bg-border")}
      >
        <span className={cn("absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all", checked ? "start-5" : "start-0.5")} />
      </button>
    </label>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="text-center py-12 text-muted">
      <div className="text-lg font-medium text-primary">{title}</div>
      {hint && <div className="text-sm mt-1">{hint}</div>}
    </div>
  );
}

export function Skeleton() {
  return <div className="animate-pulse bg-hover rounded-lg h-4 w-full" />;
}

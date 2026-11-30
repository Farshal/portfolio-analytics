import type { ReactNode } from "react";
import { useReveal } from "../lib/useReveal";

/* ---------------- Reveal wrapper ---------------- */

export function Reveal({
  children,
  delay = 0,
  className = "",
  as: Tag = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "section" | "li" | "article";
}) {
  const { ref, shown } = useReveal<HTMLDivElement>();
  return (
    <Tag
      ref={ref as never}
      className={`transition-all duration-700 ease-out ${
        shown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
      } ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}

/* ---------------- Section shell ---------------- */

export function Section({
  id,
  badge,
  title,
  children,
  className = "",
}: {
  id: string;
  badge: string;
  title?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`scroll-mt-24 py-14 sm:py-20 ${className}`}>
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <Reveal>
          <span className="badge">{badge}</span>
        </Reveal>
        {title && (
          <Reveal delay={80}>
            <h2 className="display mt-5 text-3xl text-white sm:text-4xl lg:text-5xl">
              {title}
            </h2>
          </Reveal>
        )}
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}

/* ---------------- Card ---------------- */

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <section className={`card ${className}`}>{children}</section>;
}

export function CardHead({
  title,
  sub,
  right,
}: {
  title: string;
  sub?: string;
  right?: ReactNode;
}) {
  return (
    <header className="flex items-start justify-between gap-3 border-b border-night-700/70 px-4 py-3 sm:px-5">
      <div className="min-w-0">
        <h3 className="truncate text-sm font-semibold text-white">{title}</h3>
        {sub && <p className="mt-0.5 text-xs leading-relaxed text-mist-500">{sub}</p>}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </header>
  );
}

/* ---------------- KPI ---------------- */

export function Kpi({
  label,
  value,
  hint,
  tone = "neutral",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "neutral" | "pos" | "neg" | "accent" | "gold" | "amber";
}) {
  const toneCls = {
    neutral: "text-white",
    pos: "text-pos",
    neg: "text-neg",
    accent: "text-accent",
    gold: "text-gold",
    amber: "text-gold-400",
  }[tone];

  return (
    <div className="card card-pad">
      <p className="label">{label}</p>
      <p className={`kpi-value mt-2 ${toneCls}`}>{value}</p>
      {hint && <p className="mt-1 text-[11px] leading-snug text-mist-500">{hint}</p>}
    </div>
  );
}

/* ---------------- Callout ---------------- */

export function Callout({
  kind = "insight",
  title,
  children,
}: {
  kind?: "insight" | "warn" | "method";
  title: string;
  children: ReactNode;
}) {
  const styles = {
    insight: "border-gold/25 bg-gold/[0.05]",
    warn: "border-amber-400/25 bg-amber-400/[0.05]",
    method: "border-night-600 bg-night-850/70",
  }[kind];

  const badge = { insight: "Insight", warn: "Caveat", method: "Method" }[kind];

  const badgeCls = {
    insight: "bg-gold/15 text-gold border-gold/30",
    warn: "bg-amber-400/15 text-amber-300 border-amber-400/30",
    method: "bg-night-700 text-mist-300 border-night-600",
  }[kind];

  return (
    <div className={`rounded-2xl border p-4 ${styles}`}>
      <div className="mb-1.5 flex items-center gap-2">
        <span
          className={`rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${badgeCls}`}
        >
          {badge}
        </span>
        <h4 className="text-sm font-semibold text-white">{title}</h4>
      </div>
      <div className="text-sm leading-relaxed text-mist-300">{children}</div>
    </div>
  );
}

/* ---------------- Segmented control ---------------- */

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (v: T) => void;
  ariaLabel: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="inline-flex rounded-full border border-night-600 bg-night-950/80 p-1"
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-all duration-200 ${
              active
                ? "bg-gold text-night-950"
                : "text-mist-500 hover:text-mist-100"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------- Loading / error / empty ---------------- */

export function Loading({ label = "Loading data…" }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 px-5 py-16 text-sm text-mist-500">
      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-night-600 border-t-gold" />
      {label}
    </div>
  );
}

export function ErrorBox({ message }: { message: string }) {
  return (
    <div className="m-5 rounded-xl border border-neg/30 bg-neg/[0.07] p-4">
      <p className="text-sm font-semibold text-neg">Failed to load data</p>
      <p className="mt-1 font-mono text-xs text-mist-300">{message}</p>
      <p className="mt-2 text-xs text-mist-500">
        Check that the JSON file exists in <code className="font-mono">public/data/</code> and that the dev
        server is running.
      </p>
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="px-5 py-14 text-center text-sm text-mist-500">{children}</div>;
}

/* ---------------- Chart helpers ---------------- */

export const SERIES_COLORS = [
  "#5BC8FF",
  "#4ADE80",
  "#FFC94A",
  "#FB7185",
  "#A78BFA",
  "#22D3EE",
  "#F472B6",
  "#94A3B8",
];

export function Swatch({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-mist-300">
      <span
        className="h-2.5 w-2.5 rounded-sm"
        style={{ backgroundColor: color }}
        aria-hidden
      />
      {label}
    </span>
  );
}

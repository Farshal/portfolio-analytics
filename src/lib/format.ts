/* ============================================================
   Formatting helpers (English locale, compact notation)

   NOTE ON SUFFIXES
   Indonesian compact notation and English compact notation disagree:
     id:  rb = thousand, jt = million,  M = billion
     en:  K  = thousand, M  = million,  B = billion
   Translating the copy without translating the suffixes would turn
   "Rp1,5 M" (1.5 billion) into "Rp1.5 M" (1.5 million) — wrong by 1000x.
   Every suffix below is mapped explicitly for English readers.
   ============================================================ */

const idr = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const num = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

/** Rp229.2M — compact rupiah for KPI tiles */
export function fmtIDRCompact(v: number): string {
  const a = Math.abs(v);
  const sign = v < 0 ? "-" : "";
  if (a >= 1e12) return `${sign}Rp${(a / 1e12).toFixed(1)}T`;
  if (a >= 1e9) return `${sign}Rp${(a / 1e9).toFixed(1)}B`;
  if (a >= 1e6) return `${sign}Rp${(a / 1e6).toFixed(1)}M`;
  if (a >= 1e3) return `${sign}Rp${Math.round(a / 1e3)}K`;
  return idr.format(v);
}

export function fmtIDR(v: number): string {
  return idr.format(v);
}

/* ---------- USD (Superstore dataset is denominated in USD) ---------- */

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

/** Compact USD for KPI tiles: $2.3M, $286K */
export function fmtUSDCompact(v: number): string {
  const a = Math.abs(v);
  const sign = v < 0 ? "-" : "";
  if (a >= 1e9) return `${sign}$${(a / 1e9).toFixed(2)}B`;
  if (a >= 1e6) return `${sign}$${(a / 1e6).toFixed(2)}M`;
  if (a >= 1e3) return `${sign}$${(a / 1e3).toFixed(1)}K`;
  return usd.format(v);
}

/** Axis-friendly: "$2.3M", "$286K" */
export function fmtUSDAxis(v: number): string {
  const a = Math.abs(v);
  const sign = v < 0 ? "-" : "";
  if (a >= 1e6) return `${sign}$${(a / 1e6).toFixed(1)}M`;
  if (a >= 1e3) return `${sign}$${Math.round(a / 1e3)}K`;
  return `${sign}$${Math.round(a)}`;
}

export function fmtUSD(v: number): string {
  return usd.format(v);
}

export function fmtNum(v: number): string {
  return num.format(v);
}

/** 386379 → "386.4K" */
export function fmtCompact(v: number): string {
  const a = Math.abs(v);
  const sign = v < 0 ? "-" : "";
  if (a >= 1e9) return `${sign}${(a / 1e9).toFixed(1)}B`;
  if (a >= 1e6) return `${sign}${(a / 1e6).toFixed(1)}M`;
  if (a >= 1e3) return `${sign}${(a / 1e3).toFixed(1)}K`;
  return num.format(v);
}

export function fmtPct(v: number, digits = 1): string {
  return `${v.toFixed(digits)}%`;
}

export function fmtDate(s: string): string {
  if (!s) return "—";
  const d = new Date(s + "T00:00:00");
  if (Number.isNaN(d.getTime())) return s;
  return d.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function monthKey(s: string): string {
  return s.slice(0, 7); // YYYY-MM
}

export function fmtMonth(k: string): string {
  const [y, m] = k.split("-");
  const d = new Date(Number(y), Number(m) - 1, 1);
  return d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
}

/** Sum helper that tolerates null/undefined/"" from JSON */
export function sum(arr: number[]): number {
  return arr.reduce((a, b) => a + (Number.isFinite(b) ? b : 0), 0);
}

export function groupBy<T>(arr: T[], key: (x: T) => string): Map<string, T[]> {
  const m = new Map<string, T[]>();
  for (const item of arr) {
    const k = key(item);
    const bucket = m.get(k);
    if (bucket) bucket.push(item);
    else m.set(k, [item]);
  }
  return m;
}

/** Sort map entries by numeric value descending */
export function topEntries(
  m: Map<string, number>,
  n = 10,
): Array<[string, number]> {
  return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
}

export function mean(arr: number[]): number {
  const valid = arr.filter(Number.isFinite);
  return valid.length ? sum(valid) / valid.length : 0;
}

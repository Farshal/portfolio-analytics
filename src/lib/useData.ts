import { useEffect, useState } from "react";

/**
 * Loads a columnar JSON payload ({ cols, rows }) from /data.
 * Results are cached in a module-level Map so tab switching never refetches.
 */
export type Table = {
  cols: string[];
  rows: Array<Array<string | number | null>>;
  /** index lookup by column name */
  ix: Record<string, number>;
};

const cache = new Map<string, Table>();

function toTable(raw: {
  cols: string[];
  rows: Array<Array<string | number | null>>;
}): Table {
  const ix: Record<string, number> = {};
  raw.cols.forEach((c, i) => (ix[c] = i));
  return { cols: raw.cols, rows: raw.rows, ix };
}

export function useData(name: string) {
  const [table, setTable] = useState<Table | null>(cache.get(name) ?? null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const hit = cache.get(name);
    if (hit) {
      setTable(hit);
      return;
    }
    fetch(`/data/${name}.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
        return r.json();
      })
      .then((raw) => {
        if (!alive) return;
        const t = toTable(raw);
        cache.set(name, t);
        setTable(t);
      })
      .catch((e) => alive && setError(String(e.message ?? e)));
    return () => {
      alive = false;
    };
  }, [name]);

  return { table, error, loading: !table && !error };
}

/** Typed column accessor — returns a plain array for a named column */
export function col<T = string | number | null>(t: Table, name: string): T[] {
  const i = t.ix[name];
  if (i === undefined) throw new Error(`Unknown column: ${name}`);
  return t.rows.map((r) => r[i] as T);
}

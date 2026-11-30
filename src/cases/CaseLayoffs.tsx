import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { col, useData, type Table } from "../lib/useData";
import {
  fmtCompact,
  fmtNum,
  fmtPct,
  groupBy,
  monthKey,
  sum,
  topEntries,
} from "../lib/format";
import {
  Callout,
  Card,
  CardHead,
  Empty,
  ErrorBox,
  Kpi,
  Loading,
  SERIES_COLORS,
  Segmented,
  Swatch,
} from "../components/ui";

type Row = {
  company: string;
  industry: string;
  laid: number;
  date: string;
  stage: string;
  country: string;
  funds: number;
};

function build(t: Table): Row[] {
  const company = col<string>(t, "company");
  const industry = col<string>(t, "industry");
  const laid = col<number>(t, "laid");
  const date = col<string>(t, "date");
  const stage = col<string>(t, "stage");
  const country = col<string>(t, "country");
  const funds = col<number>(t, "funds");
  return company.map((_, i) => ({
    company: company[i] ?? "—",
    industry: industry[i] ?? "Unknown",
    laid: Number(laid[i]) || 0,
    date: date[i] ?? "",
    stage: stage[i] ?? "Unknown",
    country: country[i] ?? "Unknown",
    funds: Number(funds[i]) || 0,
  }));
}

const MEDIA = "Media";

export default function CaseLayoffs() {
  const q = useData("layoffs");
  const [mode, setMode] = useState<"industry" | "country" | "company">("industry");
  const [year, setYear] = useState<string>("ALL");

  const rows = useMemo(() => (q.table ? build(q.table) : []), [q.table]);

  const years = useMemo(
    () => [...new Set(rows.map((r) => r.date.slice(0, 4)))].filter(Boolean).sort(),
    [rows],
  );

  const filtered = useMemo(
    () => rows.filter((r) => year === "ALL" || r.date.startsWith(year)),
    [rows, year],
  );

  const kpi = useMemo(() => {
    const media = filtered.filter((r) => r.industry === MEDIA);
    return {
      total: sum(filtered.map((r) => r.laid)),
      media: sum(media.map((r) => r.laid)),
      mediaShare: sum(filtered.map((r) => r.laid))
        ? (sum(media.map((r) => r.laid)) / sum(filtered.map((r) => r.laid))) * 100
        : 0,
      companies: new Set(filtered.map((r) => r.company)).size,
      countries: new Set(filtered.map((r) => r.country)).size,
      rows: filtered.length,
    };
  }, [filtered]);

  const series = useMemo(() => {
    const key =
      mode === "industry" ? "industry" : mode === "country" ? "country" : "company";
    const m = new Map<string, number>();
    for (const r of filtered) m.set(r[key], (m.get(r[key]) ?? 0) + r.laid);
    return topEntries(m, 10).map(([name, value]) => ({ name, value }));
  }, [filtered, mode]);

  const monthly = useMemo(() => {
    const g = groupBy(
      filtered.filter((r) => r.date),
      (r) => monthKey(r.date),
    );
    return [...g.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([k, rs]) => ({
        label: new Date(Number(k.slice(0, 4)), Number(k.slice(5, 7)) - 1, 1)
          .toLocaleDateString("en-US", { month: "short", year: "2-digit" }),
        laid: sum(rs.map((r) => r.laid)),
        media: sum(rs.filter((r) => r.industry === MEDIA).map((r) => r.laid)),
      }));
  }, [filtered]);

  const mediaCompanies = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of filtered) {
      if (r.industry !== MEDIA) continue;
      m.set(r.company, (m.get(r.company) ?? 0) + r.laid);
    }
    return topEntries(m, 8);
  }, [filtered]);

  if (q.error) return <ErrorBox message={q.error} />;
  if (q.loading) return <Loading label="Loading 2,361 layoff records…" />;

  const modeOptions = [
    { value: "industry" as const, label: "Industry" },
    { value: "country" as const, label: "Country" },
    { value: "company" as const, label: "Company" },
  ];

  return (
    <div className="space-y-4">
      <Card className="card-pad">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="label">Group by</span>
            <Segmented
              ariaLabel="Group layoff data"
              options={modeOptions}
              value={mode}
              onChange={setMode}
            />
          </div>
          <label className="flex items-center gap-2">
            <span className="label">Year</span>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="rounded-lg border border-night-600 bg-night-850 px-2.5 py-1.5 text-sm text-mist-100"
            >
              <option value="ALL">All years</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </label>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi
          label="Total layoffs"
          value={fmtCompact(kpi.total)}
          hint={`${fmtNum(kpi.rows)} records · ${fmtNum(kpi.companies)} companies`}
          tone="neg"
        />
        <Kpi
          label="Media industry layoffs"
          value={fmtCompact(kpi.media)}
          hint="highlight: the media sector"
          tone="amber"
        />
        <Kpi
          label="Media share"
          value={fmtPct(kpi.mediaShare)}
          hint="of all layoffs"
        />
        <Kpi
          label="Countries covered"
          value={fmtNum(kpi.countries)}
          hint="in the selected period"
          tone="accent"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHead
            title="Monthly layoffs"
            sub="Total and the media industry's contribution"
            right={
              <div className="flex gap-3">
                <Swatch color={SERIES_COLORS[0]} label="Total" />
                <Swatch color={SERIES_COLORS[2]} label="Media" />
              </div>
            }
          />
          <div className="h-64 px-2 py-3">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthly} margin={{ top: 8, right: 12, bottom: 0, left: 4 }}>
                <CartesianGrid stroke="#1A1F45" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#858CB5", fontSize: 11 }}
                  tickLine={false}
                  axisLine={{ stroke: "#1A1F45" }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fill: "#858CB5", fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => fmtCompact(Number(v))}
                  width={48}
                />
                <Tooltip
                  formatter={(v: number, n: string) => [
                    fmtNum(v),
                    n === "laid" ? "Total" : "Media",
                  ]}
                  contentStyle={{
                    background: "#0C0F24",
                    border: "1px solid #262C5C",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  labelStyle={{ color: "#EDEFFA" }}
                />
                <Line
                  type="monotone"
                  dataKey="laid"
                  stroke={SERIES_COLORS[0]}
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="media"
                  stroke={SERIES_COLORS[2]}
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHead
            title={`Top 10 by ${
              mode === "industry" ? "industry" : mode === "country" ? "country" : "company"
            }`}
          />
          <div className="px-2 py-3">
            {series.length ? (
              <div style={{ height: Math.max(200, series.length * 30) }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={series}
                    layout="vertical"
                    margin={{ top: 4, right: 16, bottom: 4, left: 8 }}
                  >
                    <CartesianGrid
                      stroke="#1A1F45"
                      strokeDasharray="3 3"
                      horizontal={false}
                    />
                    <XAxis
                      type="number"
                      tick={{ fill: "#858CB5", fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => fmtCompact(Number(v))}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={128}
                      tick={{ fill: "#B4BAD8", fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      formatter={(v: number) => [fmtNum(v), "Layoffs"]}
                      contentStyle={{
                        background: "#0C0F24",
                        border: "1px solid #262C5C",
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                      labelStyle={{ color: "#EDEFFA" }}
                      cursor={{ fill: "rgba(255,255,255,0.03)" }}
                    />
                    <Bar dataKey="value" radius={[0, 3, 3, 0]} maxBarSize={18}>
                      {series.map((s, i) => (
                        <Cell
                          key={i}
                          fill={s.name === MEDIA ? SERIES_COLORS[2] : SERIES_COLORS[0]}
                          fillOpacity={s.name === MEDIA ? 1 : 0.75}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <Empty>No data for this filter.</Empty>
            )}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHead
            title="Media companies with the largest layoffs"
            sub="The sector closest to media policy work"
          />
          <div className="px-4 py-4">
            {mediaCompanies.length ? (
              <ol className="space-y-2.5">
                {mediaCompanies.map(([name, v], i) => (
                  <li key={name} className="flex items-center gap-3">
                    <span className="w-5 shrink-0 font-mono text-xs text-mist-600">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm text-mist-100">
                      {name}
                    </span>
                    <span className="shrink-0 font-mono text-xs tabular-nums text-gold">
                      {fmtNum(v)}
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <Empty>No media layoffs recorded for this filter.</Empty>
            )}
          </div>
        </Card>

        <div className="space-y-3 lg:col-span-3">
          <Callout kind="insight" title="Why the media sector is highlighted">
            Media accounts for{" "}
            <strong className="text-white">{fmtPct(kpi.mediaShare)}</strong> of all layoffs
            in this dataset — a share that looks small, but media layoffs behave differently:
            they cut journalistic production capacity, not just corporate overhead. For
            policymakers that is a signal about the sustainability of the information
            ecosystem, not merely an employment statistic.
          </Callout>

          <Callout kind="warn" title="Data limitations">
            This dataset is voluntary and press-derived, so it is heavily biased towards
            well-documented technology companies. Absolute figures must not be read as
            national layoff totals, and cross-country comparisons need care because reporting
            coverage differs.
          </Callout>

          <Callout kind="method" title="Method">
            2,361 layoff records across 32 industries and 60 countries. Primary metric:{" "}
            <code className="font-mono">total_laid_off</code> aggregated by month, industry,
            country, and company. Layoffs as a percentage of headcount are not aggregated
            because many rows omit them. The year filter follows the data dynamically.
          </Callout>
        </div>
      </div>
    </div>
  );
}

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { col, useData, type Table } from "../lib/useData";
import { fmtNum, fmtPct, fmtUSD, fmtUSDAxis, groupBy, monthKey, sum } from "../lib/format";
import {
  Callout,
  Card,
  CardHead,
  Empty,
  ErrorBox,
  Kpi,
  Loading,
  SERIES_COLORS,
  Swatch,
} from "../components/ui";

type Sale = {
  date: string;
  cat: string;
  sub: string;
  region: string;
  segment: string;
  sales: number;
  profit: number;
  disc: number;
};

function build(t: Table): Sale[] {
  const date = col<string>(t, "date");
  const cat = col<string>(t, "cat");
  const sub = col<string>(t, "sub");
  const region = col<string>(t, "region");
  const segment = col<string>(t, "segment");
  const sales = col<number>(t, "sales");
  const profit = col<number>(t, "profit");
  const disc = col<number>(t, "disc");
  return date.map((_, i) => ({
    date: date[i] ?? "",
    cat: cat[i] ?? "—",
    sub: sub[i] ?? "—",
    region: region[i] ?? "—",
    segment: segment[i] ?? "—",
    sales: Number(sales[i]) || 0,
    profit: Number(profit[i]) || 0,
    disc: Number(disc[i]) || 0,
  }));
}

export default function CaseSuperstore() {
  const q = useData("superstore");
  const rows = useMemo(() => (q.table ? build(q.table) : []), [q.table]);

  const kpi = useMemo(() => {
    const sales = sum(rows.map((r) => r.sales));
    const profit = sum(rows.map((r) => r.profit));
    const neg = rows.filter((r) => r.profit < 0);
    return {
      sales,
      profit,
      margin: sales ? (profit / sales) * 100 : 0,
      negRows: neg.length,
      negPct: rows.length ? (neg.length / rows.length) * 100 : 0,
      negValue: sum(neg.map((r) => r.profit)),
    };
  }, [rows]);

  const byCategory = useMemo(() => {
    const g = groupBy(rows, (r) => r.cat);
    return [...g.entries()]
      .map(([name, rs]) => {
        const sales = sum(rs.map((r) => r.sales));
        const profit = sum(rs.map((r) => r.profit));
        return { name, sales, profit, margin: sales ? (profit / sales) * 100 : 0 };
      })
      .sort((a, b) => b.profit - a.profit);
  }, [rows]);

  const bySub = useMemo(() => {
    const g = groupBy(rows, (r) => r.sub);
    return [...g.entries()]
      .map(([name, rs]) => {
        const sales = sum(rs.map((r) => r.sales));
        const profit = sum(rs.map((r) => r.profit));
        return {
          name,
          sales,
          profit,
          margin: sales ? (profit / sales) * 100 : 0,
        };
      })
      .sort((a, b) => a.profit - b.profit);
  }, [rows]);

  const byRegion = useMemo(() => {
    const g = groupBy(rows, (r) => r.region);
    return [...g.entries()]
      .map(([name, rs]) => {
        const sales = sum(rs.map((r) => r.sales));
        const profit = sum(rs.map((r) => r.profit));
        return { name, sales, profit, margin: sales ? (profit / sales) * 100 : 0 };
      })
      .sort((a, b) => b.profit - a.profit);
  }, [rows]);

  const monthly = useMemo(() => {
    const g = groupBy(
      rows.filter((r) => r.date),
      (r) => monthKey(r.date),
    );
    return [...g.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([k, rs]) => {
        const sales = sum(rs.map((r) => r.sales));
        const profit = sum(rs.map((r) => r.profit));
        return {
          label: new Date(Number(k.slice(0, 4)), Number(k.slice(5, 7)) - 1, 1)
            .toLocaleDateString("en-US", { month: "short", year: "2-digit" }),
          sales,
          profit,
          margin: sales ? (profit / sales) * 100 : 0,
        };
      });
  }, [rows]);

  const discountEffect = useMemo(() => {
    const buckets = [
      { label: "0%", lo: 0, hi: 0.0001 },
      { label: "1-10%", lo: 0.0001, hi: 0.1 },
      { label: "11-20%", lo: 0.1, hi: 0.2 },
      { label: "21-30%", lo: 0.2, hi: 0.3 },
      { label: "31-40%", lo: 0.3, hi: 0.4 },
      { label: ">40%", lo: 0.4, hi: Infinity },
    ];
    return buckets.map((b) => {
      const rs = rows.filter((r) => r.disc >= b.lo && r.disc < b.hi);
      const sales = sum(rs.map((r) => r.sales));
      const profit = sum(rs.map((r) => r.profit));
      return {
        name: b.label,
        margin: sales ? (profit / sales) * 100 : 0,
        profit,
        n: rs.length,
      };
    });
  }, [rows]);

  if (q.error) return <ErrorBox message={q.error} />;
  if (q.loading) return <Loading label="Loading 9,994 transaction rows…" />;

  const lossMakers = bySub.filter((s) => s.profit < 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Total sales" value={fmtUSDAxis(kpi.sales)} hint="2014-2017" />
        <Kpi
          label="Total profit"
          value={fmtUSDAxis(kpi.profit)}
          hint={`margin ${fmtPct(kpi.margin)}`}
          tone="pos"
        />
        <Kpi
          label="Loss-making rows"
          value={fmtPct(kpi.negPct)}
          hint={`${fmtNum(kpi.negRows)} of ${fmtNum(rows.length)} transactions`}
          tone="neg"
        />
        <Kpi
          label="Loss value"
          value={fmtUSDAxis(Math.abs(kpi.negValue))}
          hint="sum of negative-profit rows"
          tone="neg"
        />
      </div>

      <Card>
        <CardHead
          title="Monthly sales and profit"
          sub="The line shows profit margin (%)"
          right={
            <div className="flex flex-wrap gap-3">
              <Swatch color={SERIES_COLORS[0]} label="Sales" />
              <Swatch color={SERIES_COLORS[1]} label="Profit" />
              <Swatch color={SERIES_COLORS[2]} label="Margin" />
            </div>
          }
        />
        <div className="h-72 px-2 py-3">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={monthly} margin={{ top: 8, right: 16, bottom: 0, left: 4 }}>
              <CartesianGrid stroke="#1A1F45" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: "#858CB5", fontSize: 10 }}
                tickLine={false}
                axisLine={{ stroke: "#1A1F45" }}
                interval="preserveStartEnd"
                minTickGap={18}
              />
              <YAxis
                yAxisId="left"
                tick={{ fill: "#858CB5", fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => fmtUSDAxis(Number(v))}
                width={54}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fill: "#858CB5", fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${Math.round(Number(v))}%`}
                width={38}
              />
              <Tooltip
                formatter={(v: number, n: string) => {
                  if (n === "margin") return [fmtPct(v), "Margin"];
                  return [fmtUSD(Math.round(v)), n === "sales" ? "Sales" : "Profit"];
                }}
                contentStyle={{
                  background: "#0C0F24",
                  border: "1px solid #262C5C",
                  borderRadius: 8,
                  fontSize: 12,
                }}
                labelStyle={{ color: "#EDEFFA" }}
              />
              <Bar
                yAxisId="left"
                dataKey="sales"
                fill={SERIES_COLORS[0]}
                fillOpacity={0.55}
                radius={[2, 2, 0, 0]}
              />
              <Bar
                yAxisId="left"
                dataKey="profit"
                fill={SERIES_COLORS[1]}
                fillOpacity={0.8}
                radius={[2, 2, 0, 0]}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="margin"
                stroke={SERIES_COLORS[2]}
                strokeWidth={1.75}
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHead title="Profit by category" sub="The three main categories" />
          <div className="px-2 py-3">
            <div style={{ height: 190 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byCategory} margin={{ top: 8, right: 16, bottom: 4, left: 4 }}>
                  <CartesianGrid stroke="#1A1F45" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "#858CB5", fontSize: 11 }}
                    tickLine={false}
                    axisLine={{ stroke: "#1A1F45" }}
                  />
                  <YAxis
                    tick={{ fill: "#858CB5", fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => fmtUSDAxis(Number(v))}
                    width={52}
                  />
                  <Tooltip
                    formatter={(v: number, _n, p) => {
                      const d = p?.payload as { margin: number } | undefined;
                      return [
                        `${fmtUSD(Math.round(v))} · margin ${fmtPct(d?.margin ?? 0)}`,
                        "Profit",
                      ];
                    }}
                    contentStyle={{
                      background: "#0C0F24",
                      border: "1px solid #262C5C",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                    labelStyle={{ color: "#EDEFFA" }}
                    cursor={{ fill: "rgba(255,255,255,0.03)" }}
                  />
                  <Bar dataKey="profit" radius={[3, 3, 0, 0]} maxBarSize={64}>
                    {byCategory.map((d, i) => (
                      <Cell
                        key={i}
                        fill={d.profit >= 0 ? SERIES_COLORS[1] : SERIES_COLORS[3]}
                        fillOpacity={0.85}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>

        <Card>
          <CardHead
            title="Effect of discount depth on margin"
            sub="The critical point for pricing policy"
          />
          <div className="px-2 py-3">
            <div style={{ height: 190 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={discountEffect}
                  margin={{ top: 8, right: 16, bottom: 4, left: 4 }}
                >
                  <CartesianGrid stroke="#1A1F45" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "#858CB5", fontSize: 10 }}
                    tickLine={false}
                    axisLine={{ stroke: "#1A1F45" }}
                  />
                  <YAxis
                    tick={{ fill: "#858CB5", fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `${Math.round(Number(v))}%`}
                    width={40}
                  />
                  <Tooltip
                    formatter={(v: number, _n, p) => [
                      `${fmtPct(v)} (n=${fmtNum((p?.payload as { n: number })?.n ?? 0)})`,
                      "Margin",
                    ]}
                    contentStyle={{
                      background: "#0C0F24",
                      border: "1px solid #262C5C",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                    labelStyle={{ color: "#EDEFFA" }}
                    cursor={{ fill: "rgba(255,255,255,0.03)" }}
                  />
                  <Bar dataKey="margin" radius={[3, 3, 0, 0]} maxBarSize={46}>
                    {discountEffect.map((d, i) => (
                      <Cell
                        key={i}
                        fill={d.margin >= 0 ? SERIES_COLORS[0] : SERIES_COLORS[3]}
                        fillOpacity={0.85}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHead
            title="Loss-making sub-categories"
            sub={`${lossMakers.length} sub-categories with cumulative negative profit`}
          />
          <div className="overflow-x-auto">
            {lossMakers.length ? (
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="th">Sub-category</th>
                    <th className="th text-right">Sales</th>
                    <th className="th text-right">Profit</th>
                    <th className="th text-right">Margin</th>
                  </tr>
                </thead>
                <tbody>
                  {lossMakers.map((s) => (
                    <tr key={s.name} className="border-t border-night-800">
                      <td className="td text-mist-100">{s.name}</td>
                      <td className="td-num">{fmtUSD(Math.round(s.sales))}</td>
                      <td className="td-num text-neg">{fmtUSD(Math.round(s.profit))}</td>
                      <td className="td-num text-neg">{fmtPct(s.margin)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <Empty>No sub-category is loss-making.</Empty>
            )}
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <CardHead title="Profit by region" />
          <div className="space-y-2 px-4 py-4">
            {byRegion.map((r) => {
              const max = Math.max(...byRegion.map((x) => Math.abs(x.profit))) || 1;
              return (
                <div key={r.name}>
                  <div className="mb-1 flex items-baseline justify-between text-xs">
                    <span className="text-mist-300">{r.name}</span>
                    <span className="font-mono tabular-nums text-mist-500">
                      {fmtUSD(Math.round(r.profit))} · {fmtPct(r.margin)}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-night-800">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(Math.abs(r.profit) / max) * 100}%`,
                        backgroundColor:
                          r.profit >= 0 ? SERIES_COLORS[1] : SERIES_COLORS[3],
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <div className="space-y-3">
        <Callout kind="insight" title="Key finding">
          Of {fmtNum(rows.length)} transactions, {fmtPct(kpi.negPct)} lose money and erode{" "}
          <strong className="text-white">{fmtUSDAxis(Math.abs(kpi.negValue))}</strong> of
          profit. The cause is not sales volume but <em>discount depth</em>: margin turns
          negative once discount passes a certain threshold. This is a pricing policy problem,
          not a product problem.
        </Callout>

        <Callout kind="warn" title="Why this matters for decision-making">
          Loss-making sub-categories are often kept because their sales volume looks strong.
          The table above separates two things that are frequently confused:{" "}
          <strong>scale</strong> (sales) and <strong>profitability</strong> (margin). The
          right decision depends on which of the two is being optimised.
        </Callout>

        <Callout kind="method" title="Method">
          9,994 rows, 2014-2017, from a cp1252-encoded source file. Profit is aggregated by
          category, sub-category, region, and month. Discount effect is computed by bucketing{" "}
          <code className="font-mono">Discount</code> into six bands and comparing the margin
          of each. Monetary values are in USD as in the source dataset.
        </Callout>
      </div>
    </div>
  );
}

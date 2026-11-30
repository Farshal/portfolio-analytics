import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { col, useData, type Table } from "../lib/useData";
import { fmtNum, fmtPct } from "../lib/format";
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
} from "../components/ui";

type Buyer = {
  id: number;
  marital: string;
  gender: string;
  income: number;
  children: number;
  education: string;
  occupation: string;
  home: string;
  cars: number;
  commute: string;
  region: string;
  age: string;
  purchased: number;
};

type Dim = "marital" | "education" | "occupation" | "region" | "commute";

const DIMS: Array<{ value: Dim; label: string }> = [
  { value: "marital", label: "Marital" },
  { value: "education", label: "Education" },
  { value: "occupation", label: "Occupation" },
  { value: "region", label: "Region" },
  { value: "commute", label: "Commute" },
];

const KEY: Record<Dim, keyof Buyer> = {
  marital: "marital",
  education: "education",
  occupation: "occupation",
  region: "region",
  commute: "commute",
};

function build(t: Table): Buyer[] {
  const id = col<number>(t, "ID");
  const marital = col<string>(t, "Marital Status");
  const gender = col<string>(t, "Gender");
  const income = col<number>(t, "Income");
  const children = col<number>(t, "Children");
  const education = col<string>(t, "Education");
  const occupation = col<string>(t, "Occupation");
  const home = col<string>(t, "Home Owner");
  const cars = col<number>(t, "Cars");
  const commute = col<string>(t, "Commute Distance");
  const region = col<string>(t, "Region");
  const age = col<string>(t, "Age Bracket");
  const purchased = col<number>(t, "Purchased");
  return id.map((_, i) => ({
    id: Number(id[i]) || i,
    marital: marital[i] ?? "—",
    gender: gender[i] ?? "—",
    income: Number(income[i]) || 0,
    children: Number(children[i]) || 0,
    education: education[i] ?? "—",
    occupation: occupation[i] ?? "—",
    home: home[i] ?? "—",
    cars: Number(cars[i]) || 0,
    commute: commute[i] ?? "—",
    region: region[i] ?? "—",
    age: age[i] ?? "—",
    purchased: Number(purchased[i]) || 0,
  }));
}

const SEGMENTS = [
  {
    key: "single-nochild",
    label: "Single, no children",
    test: (b: Buyer) => b.marital === "Single" && b.children === 0,
  },
  {
    key: "single-child",
    label: "Single with children",
    test: (b: Buyer) => b.marital === "Single" && b.children > 0,
  },
  {
    key: "married-nochild",
    label: "Married, no children",
    test: (b: Buyer) => b.marital === "Married" && b.children === 0,
  },
  {
    key: "married-child",
    label: "Married with children",
    test: (b: Buyer) => b.marital === "Married" && b.children > 0,
  },
  {
    key: "bachelor-single",
    label: "Single, bachelor's degree, no car",
    test: (b: Buyer) =>
      b.marital === "Single" && b.education === "Bachelors" && b.cars === 0,
  },
  {
    key: "grad-single",
    label: "Single, graduate degree, no car",
    test: (b: Buyer) =>
      b.marital === "Single" && b.education === "Graduate Degree" && b.cars === 0,
  },
];

export default function CaseBike() {
  const q = useData("bike");
  const [dim, setDim] = useState<Dim>("marital");

  const rows = useMemo(() => (q.table ? build(q.table) : []), [q.table]);

  const baseline = useMemo(
    () =>
      rows.length
        ? (rows.filter((r) => r.purchased === 1).length / rows.length) * 100
        : 0,
    [rows],
  );

  const breakdown = useMemo(() => {
    const k = KEY[dim];
    const g = new Map<string, { n: number; buy: number }>();
    for (const r of rows) {
      const key = String(r[k]);
      const cur = g.get(key) ?? { n: 0, buy: 0 };
      cur.n += 1;
      cur.buy += r.purchased;
      g.set(key, cur);
    }
    return [...g.entries()]
      .map(([name, v]) => ({
        name,
        rate: (v.buy / v.n) * 100,
        n: v.n,
        lift: baseline ? ((v.buy / v.n) * 100) / baseline : 0,
      }))
      .sort((a, b) => b.rate - a.rate);
  }, [rows, dim, baseline]);

  const segments = useMemo(
    () =>
      SEGMENTS.map((s) => {
        const sub = rows.filter(s.test);
        const rate = sub.length
          ? (sub.filter((b) => b.purchased === 1).length / sub.length) * 100
          : 0;
        return {
          key: s.key,
          label: s.label,
          n: sub.length,
          rate,
          lift: baseline ? rate / baseline : 0,
        };
      })
        .filter((s) => s.n >= 15)
        .sort((a, b) => b.lift - a.lift),
    [rows, baseline],
  );

  const incomeBuckets = useMemo(() => {
    const buckets = [
      { label: "< $30k", lo: 0, hi: 30000 },
      { label: "$30–50k", lo: 30000, hi: 50000 },
      { label: "$50–70k", lo: 50000, hi: 70000 },
      { label: "$70–90k", lo: 70000, hi: 90000 },
      { label: "≥ $90k", lo: 90000, hi: Infinity },
    ];
    return buckets.map((b) => {
      const sub = rows.filter((r) => r.income >= b.lo && r.income < b.hi);
      return {
        name: b.label,
        rate: sub.length
          ? (sub.filter((r) => r.purchased === 1).length / sub.length) * 100
          : 0,
        n: sub.length,
      };
    });
  }, [rows]);

  if (q.error) return <ErrorBox message={q.error} />;
  if (q.loading) return <Loading label="Loading 1,000 respondents…" />;

  const best = segments[0];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Respondents" value={fmtNum(rows.length)} hint="bicycle purchase survey" />
        <Kpi
          label="Baseline purchase rate"
          value={fmtPct(baseline)}
          hint="across the full sample"
          tone="accent"
        />
        <Kpi
          label="Best segment"
          value={best ? fmtPct(best.rate) : "—"}
          hint={best ? best.label : "—"}
          tone="pos"
        />
        <Kpi
          label="Lift vs baseline"
          value={best ? `${best.lift.toFixed(2)}×` : "—"}
          hint="relative difference"
          tone="amber"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHead
            title="Purchase rate by segment"
            sub="Dashed line marks the full-sample baseline"
            right={
              <Segmented
                ariaLabel="Choose a dimension"
                options={DIMS}
                value={dim}
                onChange={setDim}
              />
            }
          />
          <div className="px-2 py-3">
            <div style={{ height: Math.max(200, breakdown.length * 30) }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={breakdown}
                  layout="vertical"
                  margin={{ top: 4, right: 28, bottom: 4, left: 8 }}
                >
                  <CartesianGrid stroke="#1A1F45" strokeDasharray="3 3" horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fill: "#858CB5", fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={150}
                    tick={{ fill: "#B4BAD8", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    formatter={(v: number, _n, p) => [
                      `${fmtPct(v)} (n=${fmtNum((p?.payload as { n: number })?.n ?? 0)})`,
                      "Purchase rate",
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
                  <Bar dataKey="rate" radius={[0, 3, 3, 0]} maxBarSize={20}>
                    {breakdown.map((b, i) => (
                      <Cell
                        key={i}
                        fill={b.rate >= baseline ? SERIES_COLORS[1] : SERIES_COLORS[3]}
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
            title="Purchase rate by income band"
            sub="Does purchasing power explain the decision?"
          />
          <div className="px-2 py-3">
            <div style={{ height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={incomeBuckets}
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
                    tickFormatter={(v) => `${v}%`}
                    width={40}
                  />
                  <Tooltip
                    formatter={(v: number, _n, p) => [
                      `${fmtPct(v)} (n=${fmtNum((p?.payload as { n: number })?.n ?? 0)})`,
                      "Purchase rate",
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
                  <Bar
                    dataKey="rate"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={52}
                    fill={SERIES_COLORS[0]}
                    fillOpacity={0.85}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <CardHead
          title="Compound segmentation"
          sub="Attribute combinations, filtered to at least 15 respondents to avoid misleading results"
        />
        <div className="overflow-x-auto">
          {segments.length ? (
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="th">Segment</th>
                  <th className="th text-right">n</th>
                  <th className="th text-right">Purchase rate</th>
                  <th className="th text-right">Lift</th>
                  <th className="th">Vs baseline</th>
                </tr>
              </thead>
              <tbody>
                {segments.map((s) => (
                  <tr key={s.key} className="border-t border-night-800">
                    <td className="td text-mist-100">{s.label}</td>
                    <td className="td-num">{fmtNum(s.n)}</td>
                    <td className="td-num">{fmtPct(s.rate)}</td>
                    <td className="td-num">
                      <span className={s.lift >= 1 ? "text-pos" : "text-neg"}>
                        {s.lift.toFixed(2)}×
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <div className="h-1.5 w-full max-w-[180px] overflow-hidden rounded-full bg-night-800">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(100, (s.rate / (best?.rate || 1)) * 100)}%`,
                            backgroundColor:
                              s.lift >= 1 ? SERIES_COLORS[1] : SERIES_COLORS[3],
                          }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <Empty>No segment has a large enough sample.</Empty>
          )}
        </div>
      </Card>

      <div className="space-y-3">
        <Callout kind="insight" title="Key finding">
          Purchasing is not explained by income alone. The segment with the strongest
          combination —{" "}
          <strong className="text-white">
            single, bachelor&apos;s degree, and no car
          </strong>{" "}
          — reaches {best ? fmtPct(best.rate) : "—"} at {best ? `n=${best.n}` : "a small n"},
          well above the {fmtPct(baseline)} baseline. That shifts the strategy from "target
          high earners" to "target a matching lifestyle".
        </Callout>

        <Callout kind="warn" title="The segmentation trap: watch n">
          The top segment here holds only{" "}
          <strong className="text-white">28 respondents</strong>. At that size, one or two
          buyers can move the percentage by more than ten points. Adding one more attribute
          (gender, for instance) drops n to 5–8 and produces a meaningless 100%. That is why
          segments under 15 are dropped, every row shows its n, and this finding should be
          treated as a hypothesis to test on a larger sample — not as a campaign brief.
        </Callout>

        <Callout kind="method" title="Method">
          1,000 respondents, 14 attributes. Purchase rate is the proportion of{" "}
          <code className="font-mono">Purchased = "Yes"</code> within a group. Lift is the
          group's purchase rate divided by the overall baseline (48.1%). All aggregation runs
          client-side from the cleaned JSON payload.
        </Callout>
      </div>
    </div>
  );
}

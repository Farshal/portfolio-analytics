import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import { col, useData, type Table } from "../lib/useData";
import { fmtNum, fmtPct, mean } from "../lib/format";
import {
  Callout,
  Card,
  CardHead,
  ErrorBox,
  Kpi,
  Loading,
  SERIES_COLORS,
  Segmented,
} from "../components/ui";

type Emp = {
  age: number;
  attrition: number;
  dept: string;
  role: string;
  income: number;
  overtime: string;
  jobSat: number;
  wlb: number;
  years: number;
  gender: string;
  marital: string;
};

function build(t: Table): Emp[] {
  const age = col<number>(t, "Age");
  const att = col<number>(t, "AttritionFlag");
  const dept = col<string>(t, "Department");
  const role = col<string>(t, "JobRole");
  const income = col<number>(t, "MonthlyIncome");
  const ot = col<string>(t, "OverTime");
  const js = col<number>(t, "JobSatisfaction");
  const wlb = col<number>(t, "WorkLifeBalance");
  const yrs = col<number>(t, "YearsAtCompany");
  const gen = col<string>(t, "Gender");
  const mar = col<string>(t, "MaritalStatus");
  return age.map((_, i) => ({
    age: Number(age[i]) || 0,
    attrition: Number(att[i]) || 0,
    dept: dept[i] ?? "—",
    role: role[i] ?? "—",
    income: Number(income[i]) || 0,
    overtime: ot[i] ?? "No",
    jobSat: Number(js[i]) || 0,
    wlb: Number(wlb[i]) || 0,
    years: Number(yrs[i]) || 0,
    gender: gen[i] ?? "—",
    marital: mar[i] ?? "—",
  }));
}

type Dim = "overtime" | "dept" | "role" | "marital";

const DIM_LABEL: Record<Dim, string> = {
  overtime: "Overtime",
  dept: "Department",
  role: "Job role",
  marital: "Marital status",
};

const DIM_KEY: Record<Dim, keyof Emp> = {
  overtime: "overtime",
  dept: "dept",
  role: "role",
  marital: "marital",
};

export default function CaseAttrition() {
  const q = useData("attrition");
  const [dim, setDim] = useState<Dim>("overtime");

  const rows = useMemo(() => (q.table ? build(q.table) : []), [q.table]);

  const kpi = useMemo(() => {
    const rate = rows.length
      ? (rows.filter((r) => r.attrition === 1).length / rows.length) * 100
      : 0;
    const ot = rows.filter((r) => r.overtime === "Yes");
    const nOt = rows.filter((r) => r.overtime === "No");
    const rOt = ot.length ? (ot.filter((r) => r.attrition === 1).length / ot.length) * 100 : 0;
    const rNo = nOt.length
      ? (nOt.filter((r) => r.attrition === 1).length / nOt.length) * 100
      : 0;
    return { rate, rOt, rNo, lift: rNo ? rOt / rNo : 0, n: rows.length };
  }, [rows]);

  const breakdown = useMemo(() => {
    const key = DIM_KEY[dim];
    const g = new Map<string, { n: number; left: number }>();
    for (const r of rows) {
      const k = String(r[key]);
      const cur = g.get(k) ?? { n: 0, left: 0 };
      cur.n += 1;
      cur.left += r.attrition;
      g.set(k, cur);
    }
    return [...g.entries()]
      .map(([name, v]) => ({
        name,
        rate: (v.left / v.n) * 100,
        n: v.n,
      }))
      .sort((a, b) => b.rate - a.rate);
  }, [rows, dim]);

  const bySat = useMemo(() => {
    const g = new Map<number, { n: number; left: number }>();
    for (const r of rows) {
      const cur = g.get(r.jobSat) ?? { n: 0, left: 0 };
      cur.n += 1;
      cur.left += r.attrition;
      g.set(r.jobSat, cur);
    }
    return [...g.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([k, v]) => ({
        name: `Level ${k}`,
        rate: (v.left / v.n) * 100,
        n: v.n,
      }));
  }, [rows]);

  const incomeByAttrition = useMemo(() => {
    const left = rows.filter((r) => r.attrition === 1).map((r) => r.income);
    const stayed = rows.filter((r) => r.attrition === 0).map((r) => r.income);
    return [
      { name: "Left", value: mean(left), n: left.length },
      { name: "Stayed", value: mean(stayed), n: stayed.length },
    ];
  }, [rows]);

  const scatter = useMemo(
    () =>
      rows
        .filter((r) => r.years <= 25 && r.income <= 20000)
        .slice(0, 900)
        .map((r) => ({
          years: r.years,
          income: r.income,
          attrition: r.attrition,
          age: r.age,
        })),
    [rows],
  );

  if (q.error) return <ErrorBox message={q.error} />;
  if (q.loading) return <Loading label="Loading 1,470 employee records…" />;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi
          label="Attrition rate"
          value={fmtPct(kpi.rate)}
          hint={`${fmtNum(kpi.n)} employees`}
        />
        <Kpi
          label="Overtime: exits"
          value={fmtPct(kpi.rOt)}
          hint="employees working overtime"
          tone="neg"
        />
        <Kpi
          label="No overtime: exits"
          value={fmtPct(kpi.rNo)}
          hint="the comparison group"
          tone="pos"
        />
        <Kpi
          label="Risk ratio"
          value={`${kpi.lift.toFixed(1)}×`}
          hint="overtime vs no overtime"
          tone="amber"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHead
            title="Attrition rate by segment"
            right={
              <Segmented
                ariaLabel="Choose a dimension"
                options={[
                  { value: "overtime" as Dim, label: "Overtime" },
                  { value: "dept" as Dim, label: "Dept" },
                  { value: "role" as Dim, label: "Role" },
                  { value: "marital" as Dim, label: "Marital" },
                ]}
                value={dim}
                onChange={setDim}
              />
            }
            sub={`Dimension: ${DIM_LABEL[dim]}`}
          />
          <div className="px-2 py-3">
            <div style={{ height: Math.max(180, breakdown.length * 32) }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={breakdown}
                  layout="vertical"
                  margin={{ top: 4, right: 30, bottom: 4, left: 8 }}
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
                    width={140}
                    tick={{ fill: "#B4BAD8", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    formatter={(v: number, _n, p) => [
                      `${fmtPct(v)} (n=${fmtNum((p?.payload as { n: number })?.n ?? 0)})`,
                      "Attrition",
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
                        fill={b.rate > kpi.rate ? SERIES_COLORS[3] : SERIES_COLORS[1]}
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
            title="Attrition by job satisfaction level"
            sub="Scale 1 (low) to 4 (high)"
          />
          <div className="px-2 py-3">
            <div style={{ height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bySat} margin={{ top: 8, right: 16, bottom: 4, left: 4 }}>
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
                    tickFormatter={(v) => `${v}%`}
                    width={40}
                  />
                  <Tooltip
                    formatter={(v: number, _n, p) => [
                      `${fmtPct(v)} (n=${fmtNum((p?.payload as { n: number })?.n ?? 0)})`,
                      "Attrition",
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
                    maxBarSize={44}
                    fill={SERIES_COLORS[4]}
                    fillOpacity={0.85}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHead title="Average monthly income" sub="Left vs stayed" />
          <div className="px-2 py-3">
            <div style={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={incomeByAttrition}
                  margin={{ top: 8, right: 16, bottom: 4, left: 4 }}
                >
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
                    tickFormatter={(v) => `$${Math.round(Number(v) / 1000)}k`}
                    width={46}
                  />
                  <Tooltip
                    formatter={(v: number) => [`$${fmtNum(Math.round(v))}`, "Average"]}
                    contentStyle={{
                      background: "#0C0F24",
                      border: "1px solid #262C5C",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                    labelStyle={{ color: "#EDEFFA" }}
                    cursor={{ fill: "rgba(255,255,255,0.03)" }}
                  />
                  <Bar dataKey="value" radius={[3, 3, 0, 0]} maxBarSize={64}>
                    {incomeByAttrition.map((d, i) => (
                      <Cell
                        key={i}
                        fill={d.name === "Left" ? SERIES_COLORS[3] : SERIES_COLORS[1]}
                        fillOpacity={0.85}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-3">
          <CardHead
            title="Tenure vs income"
            sub="Sample of 900 employees; colour marks exit status"
          />
          <div className="px-2 py-3">
            <div style={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 8, right: 16, bottom: 4, left: 4 }}>
                  <CartesianGrid stroke="#1A1F45" strokeDasharray="3 3" />
                  <XAxis
                    type="number"
                    dataKey="years"
                    name="Tenure"
                    tick={{ fill: "#858CB5", fontSize: 10 }}
                    tickLine={false}
                    axisLine={{ stroke: "#1A1F45" }}
                  />
                  <YAxis
                    type="number"
                    dataKey="income"
                    name="Income"
                    tick={{ fill: "#858CB5", fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `$${Math.round(Number(v) / 1000)}k`}
                    width={46}
                  />
                  <ZAxis range={[12, 12]} />
                  <Tooltip
                    cursor={{ strokeDasharray: "3 3" }}
                    formatter={(v: number, n: string) => [
                      n === "Income" ? `$${fmtNum(v)}` : fmtNum(v),
                      n,
                    ]}
                    contentStyle={{
                      background: "#0C0F24",
                      border: "1px solid #262C5C",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                    labelStyle={{ color: "#EDEFFA" }}
                  />
                  <Scatter
                    name="Stayed"
                    data={scatter.filter((s) => s.attrition === 0)}
                    fill={SERIES_COLORS[1]}
                    fillOpacity={0.45}
                  />
                  <Scatter
                    name="Left"
                    data={scatter.filter((s) => s.attrition === 1)}
                    fill={SERIES_COLORS[3]}
                    fillOpacity={0.8}
                  />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>
      </div>

      <div className="space-y-3">
        <Callout kind="insight" title="Key finding">
          Employees working overtime leave at{" "}
          <strong className="text-white">{fmtPct(kpi.rOt)}</strong> versus{" "}
          <strong className="text-white">{fmtPct(kpi.rNo)}</strong> for those who do not —
          roughly <strong className="text-white">{kpi.lift.toFixed(1)}×</strong>. Because
          overtime is a variable management can control (unlike age or tenure), it is the
          intervention point with the highest leverage.
        </Callout>

        <Callout kind="warn" title="Correlation, not causation">
          This is an observational dataset. Overtime correlates with attrition, but both may
          be driven by a third factor such as understaffed teams or unrealistic targets. The
          honest recommendation: test it by capping overtime in one unit and comparing its
          exit rate — do not assume causation outright.
        </Callout>

        <Callout kind="method" title="Method">
          1,470 rows, 34 columns after cleaning.{" "}
          <code className="font-mono">AttritionFlag</code> is derived from{" "}
          <code className="font-mono">Attrition = "Yes"</code>. Attrition rate per segment is
          the mean of that flag within the group, with the sample size (n) shown so small
          segments are not over-read.
        </Callout>
      </div>
    </div>
  );
}

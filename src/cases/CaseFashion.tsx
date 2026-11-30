import { useMemo, useState, type ReactNode } from "react";
import {
  Area,
  AreaChart,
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
import {
  fmtCompact,
  fmtIDR,
  fmtIDRCompact,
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
  Swatch,
} from "../components/ui";

const LOSS_STATUS = new Set(["cancelled", "returned"]);

type Order = {
  id: string;
  date: string;
  amt: number;
  prov: string;
  pay: string;
  status: string;
  courier: string;
  disc: number;
  ship: number;
};

function buildOrders(t: Table): Order[] {
  const id = col<string>(t, "id");
  const date = col<string>(t, "date");
  const amt = col<number>(t, "amt");
  const prov = col<string>(t, "prov");
  const pay = col<string>(t, "pay");
  const status = col<string>(t, "status");
  const courier = col<string>(t, "courier");
  const disc = col<number>(t, "disc");
  const ship = col<number>(t, "ship");
  return id.map((_, i) => ({
    id: id[i],
    date: date[i] ?? "",
    amt: Number(amt[i]) || 0,
    prov: prov[i] ?? "—",
    pay: pay[i] ?? "—",
    status: status[i] ?? "—",
    courier: courier[i] ?? "—",
    disc: Number(disc[i]) || 0,
    ship: Number(ship[i]) || 0,
  }));
}

/** order_id -> product category (from order_items joined to products) */
function buildCategoryMap(items: Table, products: Table): Map<string, string> {
  const pid = col<string>(products, "id");
  const cat = col<string>(products, "cat");
  const catOf = new Map<string, string>();
  pid.forEach((p, i) => catOf.set(p, cat[i] ?? "—"));

  const oid = col<string>(items, "oid");
  const ipid = col<string>(items, "pid");
  const m = new Map<string, string>();
  oid.forEach((o, i) => {
    if (!m.has(o)) m.set(o, catOf.get(ipid[i]) ?? "—");
  });
  return m;
}

export default function CaseFashion() {
  const ordersQ = useData("fashion_orders");
  const itemsQ = useData("fashion_items");
  const productsQ = useData("fashion_products");

  const [province, setProvince] = useState<string>("ALL");
  const [payment, setPayment] = useState<string>("ALL");
  const [year, setYear] = useState<string>("ALL");

  const orders = useMemo(
    () => (ordersQ.table ? buildOrders(ordersQ.table) : []),
    [ordersQ.table],
  );

  const catMap = useMemo(() => {
    if (!itemsQ.table || !productsQ.table) return new Map<string, string>();
    return buildCategoryMap(itemsQ.table, productsQ.table);
  }, [itemsQ.table, productsQ.table]);

  const provinces = useMemo(
    () => [...new Set(orders.map((o) => o.prov))].sort(),
    [orders],
  );
  const payments = useMemo(
    () => [...new Set(orders.map((o) => o.pay))].sort(),
    [orders],
  );
  const years = useMemo(
    () => [...new Set(orders.map((o) => o.date.slice(0, 4)))].filter(Boolean).sort(),
    [orders],
  );

  const filtered = useMemo(
    () =>
      orders.filter(
        (o) =>
          (province === "ALL" || o.prov === province) &&
          (payment === "ALL" || o.pay === payment) &&
          (year === "ALL" || o.date.startsWith(year)),
      ),
    [orders, province, payment, year],
  );

  const kpi = useMemo(() => {
    const total = sum(filtered.map((o) => o.amt));
    const lossRows = filtered.filter((o) => LOSS_STATUS.has(o.status));
    const loss = sum(lossRows.map((o) => o.amt));
    return {
      total,
      loss,
      pct: total ? (loss / total) * 100 : 0,
      count: lossRows.length,
      orders: filtered.length,
      aov: filtered.length ? total / filtered.length : 0,
    };
  }, [filtered]);

  const monthly = useMemo(() => {
    const g = groupBy(
      filtered.filter((o) => o.date),
      (o) => monthKey(o.date),
    );
    return [...g.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([k, rows]) => {
        const total = sum(rows.map((r) => r.amt));
        const loss = sum(
          rows.filter((r) => LOSS_STATUS.has(r.status)).map((r) => r.amt),
        );
        return {
          month: k,
          label: new Date(Number(k.slice(0, 4)), Number(k.slice(5, 7)) - 1, 1)
            .toLocaleDateString("en-US", { month: "short", year: "2-digit" }),
          loss,
          pct: total ? (loss / total) * 100 : 0,
        };
      });
  }, [filtered]);

  const byPayment = useMemo(() => {
    const m = new Map<string, number>();
    for (const o of filtered) {
      if (!LOSS_STATUS.has(o.status)) continue;
      m.set(o.pay, (m.get(o.pay) ?? 0) + o.amt);
    }
    return topEntries(m, 8).map(([name, value]) => ({ name, value }));
  }, [filtered]);

  const byCourier = useMemo(() => {
    const m = new Map<string, number>();
    for (const o of filtered) {
      if (!LOSS_STATUS.has(o.status)) continue;
      m.set(o.courier, (m.get(o.courier) ?? 0) + o.amt);
    }
    return topEntries(m, 8).map(([name, value]) => ({ name, value }));
  }, [filtered]);

  const byProvince = useMemo(() => {
    const m = new Map<string, number>();
    for (const o of filtered) {
      if (!LOSS_STATUS.has(o.status)) continue;
      m.set(o.prov, (m.get(o.prov) ?? 0) + o.amt);
    }
    return topEntries(m, 10).map(([name, value]) => ({ name, value }));
  }, [filtered]);

  const byCategory = useMemo(() => {
    const m = new Map<string, number>();
    for (const o of filtered) {
      if (!LOSS_STATUS.has(o.status)) continue;
      const c = catMap.get(o.id) ?? "—";
      m.set(c, (m.get(c) ?? 0) + o.amt);
    }
    return topEntries(m, 10).map(([name, value]) => ({ name, value }));
  }, [filtered, catMap]);

  const statusMix = useMemo(() => {
    const m = new Map<string, number>();
    for (const o of filtered) m.set(o.status, (m.get(o.status) ?? 0) + 1);
    return topEntries(m, 6);
  }, [filtered]);

  if (ordersQ.error) return <ErrorBox message={ordersQ.error} />;
  if (ordersQ.loading) return <Loading label="Loading 3,000 orders…" />;

  const resetFilters = () => {
    setProvince("ALL");
    setPayment("ALL");
    setYear("ALL");
  };
  const isFiltered =
    province !== "ALL" || payment !== "ALL" || year !== "ALL";

  return (
    <div className="space-y-4">
      {/* Filters */}
      <Card className="card-pad">
        <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
          <Field label="Province">
            <Select
              value={province}
              onChange={setProvince}
              options={[{ v: "ALL", l: "All provinces" }].concat(
                provinces.map((p) => ({ v: p, l: p })),
              )}
            />
          </Field>
          <Field label="Payment method">
            <Select
              value={payment}
              onChange={setPayment}
              options={[{ v: "ALL", l: "All methods" }].concat(
                payments.map((p) => ({ v: p, l: p })),
              )}
            />
          </Field>
          <Field label="Year">
            <Select
              value={year}
              onChange={setYear}
              options={[{ v: "ALL", l: "All years" }].concat(
                years.map((y) => ({ v: y, l: y })),
              )}
            />
          </Field>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-mist-500">
              {fmtNum(filtered.length)} of {fmtNum(orders.length)} orders
            </span>
            {isFiltered && (
              <button className="btn" onClick={resetFilters}>
                Reset
              </button>
            )}
          </div>
        </div>
      </Card>

      {/* KPI */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi
          label="Order value"
          value={fmtIDRCompact(kpi.total)}
          hint={`${fmtNum(kpi.orders)} orders`}
        />
        <Kpi
          label="Revenue loss"
          value={fmtIDRCompact(kpi.loss)}
          hint="cancelled + returned"
          tone="neg"
        />
        <Kpi
          label="Loss ratio"
          value={fmtPct(kpi.pct)}
          hint="of total order value"
          tone="neg"
        />
        <Kpi
          label="AOV"
          value={fmtIDRCompact(kpi.aov)}
          hint="average order value"
          tone="accent"
        />
      </div>

      {filtered.length === 0 ? (
        <Card>
          <Empty>No orders match this filter combination.</Empty>
        </Card>
      ) : (
        <>
          {/* Monthly trend */}
          <Card>
            <CardHead
              title="Monthly revenue loss trend"
              sub="Order value with cancelled and returned status"
              right={<Swatch color={SERIES_COLORS[3]} label="Loss" />}
            />
            <div className="h-64 px-2 py-3">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthly} margin={{ top: 8, right: 12, bottom: 0, left: 4 }}>
                  <defs>
                    <linearGradient id="lossFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={SERIES_COLORS[3]} stopOpacity={0.35} />
                      <stop offset="100%" stopColor={SERIES_COLORS[3]} stopOpacity={0} />
                    </linearGradient>
                  </defs>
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
                    width={52}
                  />
                  <Tooltip
                    formatter={(v: number) => [fmtIDR(v), "Loss"]}
                    labelStyle={{ color: "#EDEFFA" }}
                    contentStyle={{
                      background: "#0C0F24",
                      border: "1px solid #262C5C",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="loss"
                    stroke={SERIES_COLORS[3]}
                    strokeWidth={2}
                    fill="url(#lossFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Breakdown grid */}
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHead
                title="Loss by product category"
                sub="Category resolved via order_items → products"
              />
              <div className="px-2 py-3">
                <HBar data={byCategory} color={SERIES_COLORS[0]} />
              </div>
            </Card>

            <Card>
              <CardHead
                title="Loss by payment method"
                sub="An operational audit point"
              />
              <div className="px-2 py-3">
                <HBar data={byPayment} color={SERIES_COLORS[2]} />
              </div>
            </Card>

            <Card>
              <CardHead title="Loss by courier" sub="An operational audit point" />
              <div className="px-2 py-3">
                <HBar data={byCourier} color={SERIES_COLORS[1]} />
              </div>
            </Card>

            <Card>
              <CardHead title="Top 10 provinces by loss" />
              <div className="px-2 py-3">
                <HBar data={byProvince} color={SERIES_COLORS[4]} />
              </div>
            </Card>
          </div>

          {/* Status mix + findings */}
          <div className="grid gap-4 lg:grid-cols-5">
            <Card className="lg:col-span-2">
              <CardHead title="Order status composition" />
              <div className="space-y-2 px-4 py-4">
                {statusMix.map(([s, n]) => {
                  const pct = (n / filtered.length) * 100;
                  const isLoss = LOSS_STATUS.has(s);
                  return (
                    <div key={s}>
                      <div className="mb-1 flex items-baseline justify-between text-xs">
                        <span className="capitalize text-mist-300">{s}</span>
                        <span className="font-mono tabular-nums text-mist-500">
                          {fmtNum(n)} · {fmtPct(pct)}
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-night-800">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: isLoss ? "#FB7185" : "#5BC8FF",
                            opacity: isLoss ? 1 : 0.55,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            <div className="space-y-3 lg:col-span-3">
              <Callout kind="insight" title="Key finding">
                Out of {fmtNum(orders.length)} orders worth{" "}
                {fmtIDR(sum(orders.map((o) => o.amt)))}, a total of{" "}
                <strong className="text-white">{fmtIDRCompact(kpi.loss)}</strong> (
                {fmtPct(kpi.pct)}) is lost to cancellations and returns. The pattern is not
                uniform: losses concentrate in specific payment methods and couriers, which
                makes the right intervention <em>operational and targeted</em> rather than a
                wholesale cut to the catalogue.
              </Callout>

              <Callout kind="warn" title="Why the recommendation is not 'delete the product'">
                Delisting products based on loss would sacrifice healthy revenue. Auditing
                payment channels and shipping partners is cheaper, faster, and its effect can
                be measured within weeks.
              </Callout>

              <Callout kind="method" title="Method">
                Data: 3,000 orders, 4,986 order items, 300 products, 800 customers. Loss is
                defined as the <code className="font-mono">total_amount_idr</code> of orders
                with <code className="font-mono">cancelled</code> or{" "}
                <code className="font-mono">returned</code> status. Product category is mapped
                through the join{" "}
                <code className="font-mono">order_items.order_id → products.category</code>.
                Customer personal data (name, email, phone) is not loaded into the app.
              </Callout>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* ---------------- small local pieces ---------------- */

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: Array<{ v: string; l: string }>;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="min-w-[9.5rem] rounded-lg border border-night-600 bg-night-850 px-2.5 py-1.5 text-sm text-mist-100 transition-colors hover:border-night-500"
    >
      {options.map((o) => (
        <option key={o.v} value={o.v}>
          {o.l}
        </option>
      ))}
    </select>
  );
}

function HBar({
  data,
  color,
}: {
  data: Array<{ name: string; value: number }>;
  color: string;
}) {
  if (!data.length) return <Empty>No data.</Empty>;
  const h = Math.max(160, data.length * 30);
  return (
    <div style={{ height: h }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 16, bottom: 4, left: 8 }}
        >
          <CartesianGrid stroke="#1A1F45" strokeDasharray="3 3" horizontal={false} />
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
            width={116}
            tick={{ fill: "#B4BAD8", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            formatter={(v: number) => [fmtIDR(v), "Loss"]}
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
            {data.map((_, i) => (
              <Cell key={i} fill={color} fillOpacity={0.85} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

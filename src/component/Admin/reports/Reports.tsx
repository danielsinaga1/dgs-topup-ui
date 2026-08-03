import React, { useState, useMemo, useCallback } from "react";
import { Icon } from "@iconify/react";
import { toast } from "react-toastify";
import Card from "../UI/card/Card";
import classes from "./Reports.module.scss";

type Period = "7d" | "30d" | "90d" | "365d" | "custom";

interface DailyRow {
  date: string;
  orders: number;
  revenue: number;
  refunds: number;
  newCustomers: number;
}

interface TopProduct {
  rank: number;
  name: string;
  orders: number;
  revenue: number;
  growth: number;
}

// Generate mock data for past N days
const generateDailyData = (days: number): DailyRow[] => {
  const today = new Date("2026-05-26");
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (days - 1 - i));
    const base = 25 + Math.random() * 30;
    const orders = Math.round(base);
    return {
      date: d.toISOString().slice(0, 10),
      orders,
      revenue: Math.round(orders * (18000 + Math.random() * 22000)),
      refunds: Math.round(Math.random() * 3),
      newCustomers: Math.round(orders * (0.15 + Math.random() * 0.2)),
    };
  });
};

const TOP_PRODUCTS: TopProduct[] = [
  { rank: 1, name: "Mobile Legends", orders: 1243, revenue: 87540000, growth: 18.4 },
  { rank: 2, name: "Free Fire", orders: 987, revenue: 62340000, growth: 12.1 },
  { rank: 3, name: "PUBG Mobile", orders: 756, revenue: 55890000, growth: 9.7 },
  { rank: 4, name: "Genshin Impact", orders: 612, revenue: 78120000, growth: 22.3 },
  { rank: 5, name: "Valorant", orders: 498, revenue: 45670000, growth: 15.6 },
  { rank: 6, name: "Honor of Kings", orders: 312, revenue: 28930000, growth: -3.2 },
  { rank: 7, name: "Clash of Clans", orders: 287, revenue: 21450000, growth: 4.8 },
];

const PERIOD_DAYS: Record<Period, number> = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
  "365d": 365,
  custom: 30,
};

const PERIOD_LABEL: Record<Period, string> = {
  "7d": "Last 7 days",
  "30d": "Last 30 days",
  "90d": "Last 90 days",
  "365d": "Last 12 months",
  custom: "Custom range",
};

const formatCurrency = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);

const formatNumber = (n: number) => n.toLocaleString("id-ID");

function Reports() {
  const [period, setPeriod] = useState<Period>("30d");
  const [customFrom, setCustomFrom] = useState("2026-04-26");
  const [customTo, setCustomTo] = useState("2026-05-26");

  const dailyData = useMemo(() => generateDailyData(PERIOD_DAYS[period]), [period]);

  const summary = useMemo(() => {
    const totalRevenue = dailyData.reduce((a, d) => a + d.revenue, 0);
    const totalOrders = dailyData.reduce((a, d) => a + d.orders, 0);
    const totalRefunds = dailyData.reduce((a, d) => a + d.refunds, 0);
    const totalNewCustomers = dailyData.reduce((a, d) => a + d.newCustomers, 0);
    return {
      revenue: totalRevenue,
      orders: totalOrders,
      avgOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
      refunds: totalRefunds,
      newCustomers: totalNewCustomers,
      conversionRate: totalOrders > 0 ? ((totalOrders - totalRefunds) / totalOrders) * 100 : 0,
    };
  }, [dailyData]);

  // Compute growth vs previous period (mock — uses last half vs first half)
  const growth = useMemo(() => {
    const mid = Math.floor(dailyData.length / 2);
    const first = dailyData.slice(0, mid);
    const last = dailyData.slice(mid);
    const sumFirst = first.reduce((a, d) => a + d.revenue, 0);
    const sumLast = last.reduce((a, d) => a + d.revenue, 0);
    return sumFirst > 0 ? ((sumLast - sumFirst) / sumFirst) * 100 : 0;
  }, [dailyData]);

  const maxRevenue = useMemo(
    () => Math.max(...dailyData.map((d) => d.revenue), 1),
    [dailyData]
  );

  // SVG line chart path
  const chartPath = useMemo(() => {
    if (dailyData.length === 0) return { line: "", area: "" };
    const W = 700;
    const H = 200;
    const step = W / Math.max(1, dailyData.length - 1);
    const points = dailyData.map((d, i) => {
      const x = i * step;
      const y = H - (d.revenue / maxRevenue) * (H - 20) - 10;
      return [x, y];
    });
    const line = points.map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
    const area = `${line} L ${W} ${H} L 0 ${H} Z`;
    return { line, area };
  }, [dailyData, maxRevenue]);

  const exportCSV = useCallback(() => {
    const header = "Date,Orders,Revenue,Refunds,New Customers\n";
    const rows = dailyData
      .map((d) => `${d.date},${d.orders},${d.revenue},${d.refunds},${d.newCustomers}`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `report-${period}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Report exported as CSV");
  }, [dailyData, period]);

  const printReport = useCallback(() => {
    window.print();
  }, []);

  // Pick a sample of dates to show as X-axis labels (max 6)
  const xAxisLabels = useMemo(() => {
    if (dailyData.length === 0) return [];
    const count = Math.min(6, dailyData.length);
    const stepIdx = Math.max(1, Math.floor(dailyData.length / count));
    return Array.from({ length: count }, (_, i) => {
      const idx = Math.min(i * stepIdx, dailyData.length - 1);
      return new Date(dailyData[idx].date).toLocaleDateString("id-ID", { day: "2-digit", month: "short" });
    });
  }, [dailyData]);

  return (
    <section className={classes.container}>
      <div className={classes.header}>
        <div>
          <h2 className={classes.title}>Reports</h2>
          <p className={classes.subtitle}>Sales performance, customer growth, and downloadable reports</p>
        </div>
        <div className={classes.header_actions}>
          <button className={classes.btn_secondary} onClick={printReport}>
            <Icon icon="solar:printer-bold" width="16" /> Print
          </button>
          <button className={classes.btn_primary} onClick={exportCSV}>
            <Icon icon="solar:download-bold" width="16" /> Export CSV
          </button>
        </div>
      </div>

      {/* Period selector */}
      <div className={classes.period_panel}>
        <div className={classes.period_tabs}>
          {(["7d", "30d", "90d", "365d", "custom"] as const).map((p) => (
            <button
              key={p}
              className={`${classes.period_btn} ${period === p ? classes.active : ""}`}
              onClick={() => setPeriod(p)}
            >
              {PERIOD_LABEL[p]}
            </button>
          ))}
        </div>
        {period === "custom" && (
          <div className={classes.custom_range}>
            <input type="date" value={customFrom} onChange={(e) => setCustomFrom(e.target.value)} />
            <span>to</span>
            <input type="date" value={customTo} onChange={(e) => setCustomTo(e.target.value)} />
          </div>
        )}
      </div>

      {/* Summary cards */}
      <div className={classes.summary_grid}>
        <div className={`${classes.summary_card} ${classes.summary_primary}`}>
          <div className={classes.summary_top}>
            <Icon icon="solar:wallet-money-bold" width="22" />
            <span className={`${classes.growth_badge} ${growth >= 0 ? classes.up : classes.down}`}>
              <Icon icon={growth >= 0 ? "solar:arrow-up-bold" : "solar:arrow-down-bold"} width="12" />
              {Math.abs(growth).toFixed(1)}%
            </span>
          </div>
          <div className={classes.summary_value}>{formatCurrency(summary.revenue)}</div>
          <div className={classes.summary_label}>Total Revenue</div>
        </div>

        <div className={classes.summary_card}>
          <div className={classes.summary_icon} style={{ background: "rgba(14, 165, 233, 0.12)", color: "#0ea5e9" }}>
            <Icon icon="solar:cart-large-bold" width="22" />
          </div>
          <div className={classes.summary_value}>{formatNumber(summary.orders)}</div>
          <div className={classes.summary_label}>Total Orders</div>
        </div>

        <div className={classes.summary_card}>
          <div className={classes.summary_icon} style={{ background: "rgba(245, 158, 11, 0.12)", color: "#f59e0b" }}>
            <Icon icon="solar:tag-price-bold" width="22" />
          </div>
          <div className={classes.summary_value}>{formatCurrency(summary.avgOrderValue)}</div>
          <div className={classes.summary_label}>Avg. Order Value</div>
        </div>

        <div className={classes.summary_card}>
          <div className={classes.summary_icon} style={{ background: "rgba(16, 185, 129, 0.12)", color: "#10b981" }}>
            <Icon icon="solar:users-group-rounded-bold" width="22" />
          </div>
          <div className={classes.summary_value}>{formatNumber(summary.newCustomers)}</div>
          <div className={classes.summary_label}>New Customers</div>
        </div>

        <div className={classes.summary_card}>
          <div className={classes.summary_icon} style={{ background: "rgba(239, 68, 68, 0.12)", color: "#ef4444" }}>
            <Icon icon="solar:undo-left-bold" width="22" />
          </div>
          <div className={classes.summary_value}>{formatNumber(summary.refunds)}</div>
          <div className={classes.summary_label}>Refunds</div>
        </div>

        <div className={classes.summary_card}>
          <div className={classes.summary_icon} style={{ background: "rgba(139, 92, 246, 0.12)", color: "#8b5cf6" }}>
            <Icon icon="solar:check-circle-bold" width="22" />
          </div>
          <div className={classes.summary_value}>{summary.conversionRate.toFixed(1)}%</div>
          <div className={classes.summary_label}>Success Rate</div>
        </div>
      </div>

      {/* Revenue chart */}
      <Card>
        <div className={classes.chart_header}>
          <div>
            <h3 className={classes.chart_title}>Revenue Trend</h3>
            <p className={classes.chart_sub}>Daily revenue for {PERIOD_LABEL[period].toLowerCase()}</p>
          </div>
          <div className={classes.chart_legend}>
            <span className={classes.legend_dot} />
            Revenue
          </div>
        </div>

        <div className={classes.chart_box}>
          <svg viewBox="0 0 700 220" className={classes.chart_svg} preserveAspectRatio="none">
            <defs>
              <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[0, 1, 2, 3].map((i) => (
              <line
                key={i}
                x1="0"
                x2="700"
                y1={(220 / 4) * i + 10}
                y2={(220 / 4) * i + 10}
                stroke="#e2e8f0"
                strokeDasharray="4 4"
              />
            ))}
            <path d={chartPath.area} fill="url(#revenueGrad)" />
            <path d={chartPath.line} fill="none" stroke="#6366f1" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
          </svg>
          <div className={classes.x_axis}>
            {xAxisLabels.map((label, i) => (
              <span key={i}>{label}</span>
            ))}
          </div>
        </div>
      </Card>

      {/* Top products table */}
      <Card>
        <div className={classes.chart_header}>
          <div>
            <h3 className={classes.chart_title}>Top Performing Games</h3>
            <p className={classes.chart_sub}>Sorted by revenue contribution</p>
          </div>
        </div>

        <div className={classes.table_wrapper}>
          <table className={classes.table}>
            <thead>
              <tr>
                <th>#</th>
                <th>Game</th>
                <th>Orders</th>
                <th>Revenue</th>
                <th>Growth</th>
                <th>Performance</th>
              </tr>
            </thead>
            <tbody>
              {TOP_PRODUCTS.map((p) => {
                const maxRev = Math.max(...TOP_PRODUCTS.map((x) => x.revenue));
                return (
                  <tr key={p.rank}>
                    <td className={classes.rank_cell}>
                      <span className={`${classes.rank_badge} ${p.rank <= 3 ? classes[`rank_${p.rank}`] : ""}`}>
                        {p.rank}
                      </span>
                    </td>
                    <td className={classes.game_cell}>
                      <div className={classes.game_icon}>
                        <Icon icon="solar:gamepad-bold" width="16" />
                      </div>
                      <span>{p.name}</span>
                    </td>
                    <td>{formatNumber(p.orders)}</td>
                    <td className={classes.revenue_cell}>{formatCurrency(p.revenue)}</td>
                    <td>
                      <span className={`${classes.growth_pill} ${p.growth >= 0 ? classes.up : classes.down}`}>
                        <Icon icon={p.growth >= 0 ? "solar:arrow-up-bold" : "solar:arrow-down-bold"} width="11" />
                        {Math.abs(p.growth).toFixed(1)}%
                      </span>
                    </td>
                    <td className={classes.perf_cell}>
                      <div className={classes.perf_bar}>
                        <div
                          className={classes.perf_fill}
                          style={{ width: `${(p.revenue / maxRev) * 100}%` }}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Daily breakdown table */}
      <Card>
        <div className={classes.chart_header}>
          <div>
            <h3 className={classes.chart_title}>Daily Breakdown</h3>
            <p className={classes.chart_sub}>Detailed day-by-day data — exportable to CSV</p>
          </div>
        </div>

        <div className={classes.table_wrapper}>
          <table className={classes.table}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Orders</th>
                <th>Revenue</th>
                <th>Refunds</th>
                <th>New Customers</th>
                <th>Avg Order</th>
              </tr>
            </thead>
            <tbody>
              {dailyData.slice().reverse().slice(0, 15).map((d) => (
                <tr key={d.date}>
                  <td className={classes.date_cell}>
                    {new Date(d.date).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })}
                  </td>
                  <td>{formatNumber(d.orders)}</td>
                  <td className={classes.revenue_cell}>{formatCurrency(d.revenue)}</td>
                  <td>{d.refunds > 0 ? <span className={classes.refund_badge}>{d.refunds}</span> : "—"}</td>
                  <td>{formatNumber(d.newCustomers)}</td>
                  <td>{formatCurrency(d.orders > 0 ? d.revenue / d.orders : 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {dailyData.length > 15 && (
          <div className={classes.table_footer}>
            <span>Showing 15 of {dailyData.length} days · Export CSV for full data</span>
          </div>
        )}
      </Card>
    </section>
  );
}

export default React.memo(Reports);

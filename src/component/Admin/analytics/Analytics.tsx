import React, { useState, useMemo } from "react";
import { Icon } from "@iconify/react";
import { useTranslation } from "react-i18next";
import Card from "../UI/card/Card";
import LineChart from "../chart/LineChart";
import BarChart from "../chart/BarChart";
import classes from "./Analytics.module.scss";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKS = ["Week 1", "Week 2", "Week 3", "Week 4"];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const REVENUE_DATA: Record<string, number[]> = {
  monthly: [8500000, 12300000, 9800000, 14200000, 11600000, 16800000, 13400000, 18200000, 15600000, 20100000, 17800000, 24500000],
  weekly: [5200000, 7800000, 6400000, 9100000],
  daily: [1200000, 980000, 1450000, 1680000, 1340000, 2100000, 1870000],
};

const ORDERS_DATA: Record<string, number[]> = {
  monthly: [142, 198, 167, 234, 189, 276, 221, 305, 258, 341, 297, 412],
  weekly: [87, 124, 103, 156],
  daily: [18, 14, 23, 27, 21, 35, 31],
};

const TOP_GAMES = [
  { rank: 1, game: "Mobile Legends", orders: 1243, revenue: 87540000, growth: "+18.4%" },
  { rank: 2, game: "Free Fire", orders: 987, revenue: 62340000, growth: "+12.1%" },
  { rank: 3, game: "PUBG Mobile", orders: 756, revenue: 55890000, growth: "+9.7%" },
  { rank: 4, game: "Genshin Impact", orders: 612, revenue: 78120000, growth: "+22.3%" },
  { rank: 5, game: "Valorant", orders: 498, revenue: 45670000, growth: "+15.6%" },
];

type Period = "monthly" | "weekly" | "daily";

interface StatCardProps {
  icon: string;
  label: string;
  value: string;
  trend: string;
  trendUp: boolean;
  accent: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon, label, value, trend, trendUp, accent }) => (
  <div className={classes.stat_card} style={{ "--accent": accent } as React.CSSProperties}>
    <div className={classes.stat_accent} />
    <div className={classes.stat_content}>
      <div className={classes.stat_top}>
        <div className={classes.stat_icon} style={{ color: accent, background: `color-mix(in srgb, ${accent} 12%, transparent)` }}>
          <Icon icon={icon} width="24" />
        </div>
        <span className={`${classes.trend} ${trendUp ? classes.trend_up : classes.trend_down}`}>
          <Icon icon={trendUp ? "solar:arrow-up-bold" : "solar:arrow-down-bold"} width="12" />
          {trend}
        </span>
      </div>
      <p className={classes.stat_label}>{label}</p>
      <p className={classes.stat_value}>{value}</p>
    </div>
  </div>
);

const formatCurrency = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0, notation: "compact" }).format(n);

function Analytics() {
  const { t } = useTranslation();
  const [period, setPeriod] = useState<Period>("monthly");

  const labels = period === "monthly" ? MONTHS : period === "weekly" ? WEEKS : DAYS;

  const revenueChartData = useMemo(() => ({
    labels,
    datasets: [
      {
        label: "Revenue (IDR)",
        data: REVENUE_DATA[period],
        borderColor: "#6366f1",
        backgroundColor: "rgba(99, 102, 241, 0.08)",
        borderWidth: 2.5,
        pointBackgroundColor: "#6366f1",
        pointRadius: 4,
        tension: 0.4,
        fill: true,
      },
    ],
  }), [period, labels]);

  const ordersChartData = useMemo(() => ({
    labels,
    datasets: [
      {
        label: "Orders",
        data: ORDERS_DATA[period],
        backgroundColor: "rgba(14, 165, 233, 0.75)",
        borderRadius: 6,
        borderSkipped: false,
      },
    ],
  }), [period, labels]);

  const totalRevenue = REVENUE_DATA.monthly.reduce((a, b) => a + b, 0);
  const totalOrders = ORDERS_DATA.monthly.reduce((a, b) => a + b, 0);

  return (
    <section className={classes.container}>
      <div className={classes.header}>
        <div>
          <h2 className={classes.title}>Analytics</h2>
          <p className={classes.subtitle}>Performance overview and business insights</p>
        </div>
        <div className={classes.period_tabs}>
          {(["daily", "weekly", "monthly"] as Period[]).map((p) => (
            <button
              key={p}
              className={`${classes.period_btn} ${period === p ? classes.active : ""}`}
              onClick={() => setPeriod(p)}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className={classes.stats_grid}>
        <StatCard
          icon="solar:wallet-money-bold"
          label="Total Revenue (YTD)"
          value={formatCurrency(totalRevenue)}
          trend="+23.4%"
          trendUp
          accent="#6366f1"
        />
        <StatCard
          icon="solar:clipboard-list-bold"
          label="Total Orders (YTD)"
          value={totalOrders.toLocaleString("id-ID")}
          trend="+18.7%"
          trendUp
          accent="#0ea5e9"
        />
        <StatCard
          icon="solar:users-group-rounded-bold"
          label="New Customers"
          value="2,847"
          trend="+11.2%"
          trendUp
          accent="#10b981"
        />
        <StatCard
          icon="solar:bag-bold"
          label="Avg. Order Value"
          value={formatCurrency(totalRevenue / totalOrders)}
          trend="-2.1%"
          trendUp={false}
          accent="#f59e0b"
        />
      </div>

      <div className={classes.charts_row}>
        <Card>
          <div className={classes.chart_header}>
            <div className={classes.chart_dot} style={{ background: "#6366f1" }} />
            <span className={classes.chart_label}>Revenue Trend</span>
          </div>
          <div className={classes.chart_wrap}>
            <LineChart chartData={revenueChartData} />
          </div>
        </Card>
        <Card>
          <div className={classes.chart_header}>
            <div className={classes.chart_dot} style={{ background: "#0ea5e9" }} />
            <span className={classes.chart_label}>Orders Volume</span>
          </div>
          <div className={classes.chart_wrap}>
            <BarChart chartData={ordersChartData} chartTitle="Orders Volume" />
          </div>
        </Card>
      </div>

      <Card>
        <div className={classes.table_header}>
          <p className={classes.table_title}>Top Games by Revenue</p>
          <span className={classes.table_subtitle}>Best performing game top-up categories</span>
        </div>
        <div className={classes.table_wrapper}>
          <table className={classes.table}>
            <thead>
              <tr>
                <th>#</th>
                <th>Game</th>
                <th>Total Orders</th>
                <th>Revenue</th>
                <th>Growth</th>
              </tr>
            </thead>
            <tbody>
              {TOP_GAMES.map((row) => (
                <tr key={row.rank}>
                  <td>
                    <span className={`${classes.rank} ${row.rank <= 3 ? classes[`rank_${row.rank}`] : ""}`}>
                      {row.rank <= 3 ? <Icon icon="solar:medal-ribbons-star-bold" width="16" /> : row.rank}
                    </span>
                  </td>
                  <td className={classes.game_name}>{row.game}</td>
                  <td>{row.orders.toLocaleString("id-ID")}</td>
                  <td className={classes.revenue}>
                    {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(row.revenue)}
                  </td>
                  <td>
                    <span className={classes.growth_badge}>
                      <Icon icon="solar:arrow-up-bold" width="11" />
                      {row.growth}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </section>
  );
}

export default React.memo(Analytics);

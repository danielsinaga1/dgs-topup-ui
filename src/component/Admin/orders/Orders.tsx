import React, { useState, useMemo, useCallback } from "react";
import { Icon } from "@iconify/react";
import { useTranslation } from "react-i18next";
import Card from "../UI/card/Card";
import Badge from "../UI/badge/Badge";
import classes from "./Orders.module.scss";

interface Order {
  id: string;
  customer: string;
  email: string;
  game: string;
  package: string;
  amount: number;
  date: string;
  status: "completed" | "pending" | "processing" | "cancelled";
}

const MOCK_ORDERS: Order[] = [
  { id: "ORD-001", customer: "Ahmad Rizki", email: "ahmad@gmail.com", game: "Mobile Legends", package: "86 Diamonds", amount: 15000, date: "2026-05-25", status: "completed" },
  { id: "ORD-002", customer: "Siti Rahayu", email: "siti@gmail.com", game: "Free Fire", package: "100 Diamonds", amount: 12000, date: "2026-05-25", status: "pending" },
  { id: "ORD-003", customer: "Budi Santoso", email: "budi@gmail.com", game: "PUBG Mobile", package: "60 UC", amount: 10000, date: "2026-05-24", status: "processing" },
  { id: "ORD-004", customer: "Dewi Kusuma", email: "dewi@gmail.com", game: "Genshin Impact", package: "60 Genesis Crystals", amount: 18000, date: "2026-05-24", status: "completed" },
  { id: "ORD-005", customer: "Rudi Hermawan", email: "rudi@gmail.com", game: "Mobile Legends", package: "172 Diamonds", amount: 29000, date: "2026-05-23", status: "cancelled" },
  { id: "ORD-006", customer: "Ani Wijaya", email: "ani@gmail.com", game: "Clash of Clans", package: "80 Gems", amount: 9000, date: "2026-05-23", status: "completed" },
  { id: "ORD-007", customer: "Hendra Gunawan", email: "hendra@gmail.com", game: "Free Fire", package: "310 Diamonds", amount: 35000, date: "2026-05-22", status: "completed" },
  { id: "ORD-008", customer: "Maya Sari", email: "maya@gmail.com", game: "Valorant", package: "475 VP", amount: 50000, date: "2026-05-22", status: "processing" },
  { id: "ORD-009", customer: "Dani Prasetyo", email: "dani@gmail.com", game: "Mobile Legends", package: "570 Diamonds", amount: 89000, date: "2026-05-21", status: "completed" },
  { id: "ORD-010", customer: "Rina Amelia", email: "rina@gmail.com", game: "Genshin Impact", package: "330 Genesis Crystals", amount: 98000, date: "2026-05-21", status: "pending" },
  { id: "ORD-011", customer: "Fajar Nugraha", email: "fajar@gmail.com", game: "PUBG Mobile", package: "325 UC", amount: 55000, date: "2026-05-20", status: "completed" },
  { id: "ORD-012", customer: "Laras Putri", email: "laras@gmail.com", game: "Free Fire", package: "520 Diamonds", amount: 60000, date: "2026-05-20", status: "cancelled" },
];

const STATUS_FILTERS = ["all", "completed", "pending", "processing", "cancelled"] as const;
type FilterStatus = typeof STATUS_FILTERS[number];

const STATUS_ICON: Record<string, string> = {
  completed: "solar:check-circle-bold",
  pending: "solar:clock-circle-bold",
  processing: "solar:refresh-bold",
  cancelled: "solar:close-circle-bold",
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(amount);

const SummaryCard: React.FC<{ icon: string; label: string; value: string | number; accent: string }> = ({
  icon, label, value, accent,
}) => (
  <div className={classes.stat_card} style={{ "--accent": accent } as React.CSSProperties}>
    <div className={classes.stat_accent} />
    <div className={classes.stat_icon} style={{ color: accent, background: `color-mix(in srgb, ${accent} 12%, transparent)` }}>
      <Icon icon={icon} width="24" />
    </div>
    <div className={classes.stat_info}>
      <span className={classes.stat_value}>{value}</span>
      <span className={classes.stat_label}>{label}</span>
    </div>
  </div>
);

const ITEMS_PER_PAGE = 8;

function Orders() {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    return MOCK_ORDERS.filter((o) => {
      const matchStatus = filter === "all" || o.status === filter;
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customer.toLowerCase().includes(q) ||
        o.game.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [filter, search]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = useMemo(
    () => filtered.slice(page * ITEMS_PER_PAGE, (page + 1) * ITEMS_PER_PAGE),
    [filtered, page]
  );

  const handleFilterChange = useCallback((f: FilterStatus) => {
    setFilter(f);
    setPage(0);
  }, []);

  const handleSearch = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(0);
  }, []);

  const stats = useMemo(() => ({
    total: MOCK_ORDERS.length,
    completed: MOCK_ORDERS.filter((o) => o.status === "completed").length,
    pending: MOCK_ORDERS.filter((o) => o.status === "pending").length,
    processing: MOCK_ORDERS.filter((o) => o.status === "processing").length,
    cancelled: MOCK_ORDERS.filter((o) => o.status === "cancelled").length,
  }), []);

  return (
    <section className={classes.container}>
      <div className={classes.header}>
        <div>
          <h2 className={classes.title}>Orders</h2>
          <p className={classes.subtitle}>Manage and track all customer transactions</p>
        </div>
        <button className={classes.export_btn}>
          <Icon icon="solar:export-bold" width="18" />
          Export
        </button>
      </div>

      <div className={classes.stats_grid}>
        <SummaryCard icon="solar:clipboard-list-bold" label="Total Orders" value={stats.total} accent="#6366f1" />
        <SummaryCard icon="solar:check-circle-bold" label="Completed" value={stats.completed} accent="#10b981" />
        <SummaryCard icon="solar:clock-circle-bold" label="Pending" value={stats.pending} accent="#f59e0b" />
        <SummaryCard icon="solar:close-circle-bold" label="Cancelled" value={stats.cancelled} accent="#ef4444" />
      </div>

      <div className={classes.toolbar}>
        <div className={classes.filters}>
          {STATUS_FILTERS.map((f) => (
            <button
              key={f}
              className={`${classes.filter_btn} ${filter === f ? classes.active : ""}`}
              onClick={() => handleFilterChange(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <div className={classes.search_box}>
          <Icon icon="solar:magnifer-linear" width="18" className={classes.search_icon} />
          <input
            type="text"
            placeholder="Search orders..."
            value={search}
            onChange={handleSearch}
            className={classes.search_input}
          />
        </div>
      </div>

      <Card>
        <div className={classes.table_wrapper}>
          <table className={classes.table}>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Game</th>
                <th>Package</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length > 0 ? (
                paginated.map((order) => (
                  <tr key={order.id}>
                    <td className={classes.order_id}>{order.id}</td>
                    <td>
                      <div className={classes.customer_cell}>
                        <div className={classes.avatar}>
                          {order.customer.charAt(0)}
                        </div>
                        <div>
                          <div className={classes.customer_name}>{order.customer}</div>
                          <div className={classes.customer_email}>{order.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>{order.game}</td>
                    <td>{order.package}</td>
                    <td className={classes.amount}>{formatCurrency(order.amount)}</td>
                    <td className={classes.date}>
                      {new Date(order.date).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })}
                    </td>
                    <td>
                      <span className={`${classes.status_badge} ${classes[`status_${order.status}`]}`}>
                        <Icon icon={STATUS_ICON[order.status]} width="14" />
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className={classes.empty}>
                    <Icon icon="ph:database" width="48" />
                    <span>No orders found</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className={classes.pagination}>
            <button
              className={classes.page_btn}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
            >
              <Icon icon="ph:caret-left" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                className={`${classes.page_btn} ${page === i ? classes.page_active : ""}`}
                onClick={() => setPage(i)}
              >
                {i + 1}
              </button>
            ))}
            <button
              className={classes.page_btn}
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page === totalPages - 1}
            >
              <Icon icon="ph:caret-right" />
            </button>
          </div>
        )}
      </Card>
    </section>
  );
}

export default React.memo(Orders);

import React, { useContext, useState, useMemo, useCallback } from "react";
import { Icon } from "@iconify/react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Card from "../UI/card/Card";
import NotificationsContext, { NotifType } from "../../../store/notificationsContext";
import classes from "./Notifications.module.scss";

const TYPE_ICON: Record<NotifType, string> = {
  order: "solar:cart-large-bold",
  payment: "solar:wallet-money-bold",
  stock: "solar:box-bold",
  user: "solar:user-plus-bold",
  system: "solar:settings-bold",
};

const TYPE_COLOR: Record<NotifType, string> = {
  order: "#6366f1",
  payment: "#10b981",
  stock: "#f59e0b",
  user: "#0ea5e9",
  system: "#94a3b8",
};

const TYPE_LABEL: Record<NotifType, string> = {
  order: "Order",
  payment: "Payment",
  stock: "Stock",
  user: "User",
  system: "System",
};

const formatDateTime = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) +
    " · " + d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
};

function Notifications() {
  const { notifications, unreadCount, markAsRead, markAllAsRead, removeNotification, clearAll } =
    useContext(NotificationsContext);
  const [filter, setFilter] = useState<"all" | "unread" | NotifType>("all");
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const stats = useMemo(() => ({
    total: notifications.length,
    unread: unreadCount,
    today: notifications.filter((n) => {
      const d = new Date(n.createdAt);
      const today = new Date("2026-05-26");
      return d.toDateString() === today.toDateString();
    }).length,
    critical: notifications.filter((n) => n.type === "stock" || (n.type === "order" && !n.isRead)).length,
  }), [notifications, unreadCount]);

  const filtered = useMemo(() => {
    return notifications
      .filter((n) => {
        if (filter === "unread") return !n.isRead;
        if (filter !== "all") return n.type === filter;
        return true;
      })
      .filter((n) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return n.title.toLowerCase().includes(q) || n.message.toLowerCase().includes(q);
      });
  }, [notifications, filter, search]);

  const handleClick = useCallback(
    (id: number, link?: string) => {
      markAsRead(id);
      if (link) navigate(link);
    },
    [markAsRead, navigate]
  );

  const handleClearAll = useCallback(() => {
    if (window.confirm("Clear all notifications? This cannot be undone.")) {
      clearAll();
      toast.success("All notifications cleared");
    }
  }, [clearAll]);

  return (
    <section className={classes.container}>
      <div className={classes.header}>
        <div>
          <h2 className={classes.title}>Notifications</h2>
          <p className={classes.subtitle}>All system alerts, order events, and updates in one place</p>
        </div>
        <div className={classes.header_actions}>
          {unreadCount > 0 && (
            <button className={classes.btn_secondary} onClick={markAllAsRead}>
              <Icon icon="solar:check-read-bold" width="16" /> Mark all read
            </button>
          )}
          {notifications.length > 0 && (
            <button className={classes.btn_danger} onClick={handleClearAll}>
              <Icon icon="solar:trash-bin-trash-bold" width="16" /> Clear all
            </button>
          )}
        </div>
      </div>

      <div className={classes.stats_grid}>
        {[
          { icon: "solar:bell-bold", label: "Total", value: stats.total, accent: "#6366f1" },
          { icon: "solar:bell-bing-bold", label: "Unread", value: stats.unread, accent: "#ef4444" },
          { icon: "solar:calendar-bold", label: "Today", value: stats.today, accent: "#10b981" },
          { icon: "solar:danger-triangle-bold", label: "Needs Action", value: stats.critical, accent: "#f59e0b" },
        ].map((s) => (
          <div key={s.label} className={classes.stat_card} style={{ "--accent": s.accent } as React.CSSProperties}>
            <div className={classes.stat_accent} />
            <div className={classes.stat_icon} style={{ color: s.accent, background: `color-mix(in srgb, ${s.accent} 12%, transparent)` }}>
              <Icon icon={s.icon} width="22" />
            </div>
            <div>
              <div className={classes.stat_value}>{s.value}</div>
              <div className={classes.stat_label}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className={classes.toolbar}>
        <div className={classes.filter_tabs}>
          {(["all", "unread", "order", "payment", "stock", "user", "system"] as const).map((f) => (
            <button
              key={f}
              className={`${classes.filter_btn} ${filter === f ? classes.active : ""}`}
              onClick={() => setFilter(f)}
            >
              {f === "all" ? "All" : f === "unread" ? "Unread" : TYPE_LABEL[f as NotifType]}
              {f === "unread" && unreadCount > 0 && (
                <span className={classes.unread_pill}>{unreadCount}</span>
              )}
            </button>
          ))}
        </div>
        <div className={classes.search_box}>
          <Icon icon="solar:magnifer-linear" width="16" className={classes.search_icon} />
          <input
            type="text"
            placeholder="Search notifications..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={classes.search_input}
          />
        </div>
      </div>

      <Card>
        <div className={classes.list}>
          {filtered.length === 0 ? (
            <div className={classes.empty}>
              <Icon icon="solar:bell-off-bold" width="48" />
              <h3>No notifications</h3>
              <p>
                {filter === "all"
                  ? "You're all caught up!"
                  : "No notifications match this filter"}
              </p>
            </div>
          ) : (
            filtered.map((n) => (
              <div key={n.id} className={`${classes.item} ${!n.isRead ? classes.unread : ""}`}>
                <div
                  className={classes.icon}
                  style={{ color: TYPE_COLOR[n.type], background: `color-mix(in srgb, ${TYPE_COLOR[n.type]} 12%, transparent)` }}
                >
                  <Icon icon={TYPE_ICON[n.type]} width="20" />
                </div>

                <div className={classes.body} onClick={() => handleClick(n.id, n.link)}>
                  <div className={classes.row1}>
                    <h4>
                      {n.title}
                      {!n.isRead && <span className={classes.unread_dot} />}
                    </h4>
                    <span
                      className={classes.type_tag}
                      style={{ color: TYPE_COLOR[n.type], background: `color-mix(in srgb, ${TYPE_COLOR[n.type]} 12%, transparent)` }}
                    >
                      {TYPE_LABEL[n.type]}
                    </span>
                  </div>
                  <p>{n.message}</p>
                  <div className={classes.time}>
                    <Icon icon="solar:clock-circle-bold" width="13" />
                    {formatDateTime(n.createdAt)}
                  </div>
                </div>

                <div className={classes.item_actions}>
                  {!n.isRead && (
                    <button
                      className={classes.act_btn}
                      onClick={() => markAsRead(n.id)}
                      title="Mark as read"
                    >
                      <Icon icon="solar:check-circle-bold" width="16" />
                    </button>
                  )}
                  <button
                    className={`${classes.act_btn} ${classes.act_delete}`}
                    onClick={() => removeNotification(n.id)}
                    title="Delete"
                  >
                    <Icon icon="solar:trash-bin-trash-bold" width="16" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </section>
  );
}

export default React.memo(Notifications);

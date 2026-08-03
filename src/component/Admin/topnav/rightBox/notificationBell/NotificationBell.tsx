import React, { useContext, useState, useRef, useEffect, useCallback } from "react";
import { Icon } from "@iconify/react";
import { Link, useNavigate } from "react-router-dom";
import NotificationsContext, { NotifType } from "../../../../../store/notificationsContext";
import classes from "./NotificationBell.module.scss";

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

const timeAgo = (iso: string) => {
  const now = new Date("2026-05-26T09:00:00").getTime();
  const t = new Date(iso).getTime();
  const diff = Math.max(0, now - t);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
};

const NotificationBell: React.FC = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useContext(NotificationsContext);
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const handleItemClick = useCallback(
    (id: number, link?: string) => {
      markAsRead(id);
      setOpen(false);
      if (link) navigate(link);
    },
    [markAsRead, navigate]
  );

  const recent = notifications.slice(0, 6);

  return (
    <div className={classes.wrapper} ref={wrapperRef}>
      <button
        type="button"
        className={`${classes.bell_btn} ${open ? classes.open : ""}`}
        onClick={() => setOpen((p) => !p)}
        aria-label="Notifications"
      >
        <Icon icon="solar:bell-bold" width="20" />
        {unreadCount > 0 && (
          <span className={classes.badge}>{unreadCount > 9 ? "9+" : unreadCount}</span>
        )}
      </button>

      {open && (
        <div className={classes.dropdown} role="menu">
          <div className={classes.dd_header}>
            <div>
              <h4>Notifications</h4>
              <span className={classes.dd_meta}>
                {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
              </span>
            </div>
            {unreadCount > 0 && (
              <button className={classes.mark_all} onClick={markAllAsRead}>
                Mark all read
              </button>
            )}
          </div>

          <div className={classes.dd_list}>
            {recent.length === 0 ? (
              <div className={classes.empty}>
                <Icon icon="solar:bell-off-bold" width="32" />
                <span>No notifications</span>
              </div>
            ) : (
              recent.map((n) => (
                <button
                  key={n.id}
                  className={`${classes.dd_item} ${!n.isRead ? classes.unread : ""}`}
                  onClick={() => handleItemClick(n.id, n.link)}
                >
                  <div
                    className={classes.item_icon}
                    style={{ color: TYPE_COLOR[n.type], background: `color-mix(in srgb, ${TYPE_COLOR[n.type]} 14%, transparent)` }}
                  >
                    <Icon icon={TYPE_ICON[n.type]} width="16" />
                  </div>
                  <div className={classes.item_body}>
                    <div className={classes.item_title}>
                      {n.title}
                      {!n.isRead && <span className={classes.dot} />}
                    </div>
                    <div className={classes.item_msg}>{n.message}</div>
                    <div className={classes.item_time}>{timeAgo(n.createdAt)}</div>
                  </div>
                </button>
              ))
            )}
          </div>

          <Link to="/admin/notifications" className={classes.dd_footer} onClick={() => setOpen(false)}>
            View all notifications
            <Icon icon="solar:arrow-right-bold" width="14" />
          </Link>
        </div>
      )}
    </div>
  );
};

export default React.memo(NotificationBell);

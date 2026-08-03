import React, { createContext, useState, useCallback, useMemo, ReactNode } from "react";

export type NotifType = "order" | "payment" | "stock" | "user" | "system";

export interface AppNotification {
  id: number;
  type: NotifType;
  title: string;
  message: string;
  link?: string;
  createdAt: string;
  isRead: boolean;
}

interface NotificationsContextValue {
  notifications: AppNotification[];
  unreadCount: number;
  markAsRead: (id: number) => void;
  markAllAsRead: () => void;
  removeNotification: (id: number) => void;
  clearAll: () => void;
}

const SEED: AppNotification[] = [
  { id: 1, type: "order", title: "New order received", message: "ORD-1042 from Ahmad Rizki — 86 Diamonds Mobile Legends (Rp 15.000)", link: "/admin/orders", createdAt: "2026-05-26T08:35:00", isRead: false },
  { id: 2, type: "payment", title: "Payment confirmed", message: "QRIS payment for ORD-1041 has been settled", link: "/admin/orders", createdAt: "2026-05-26T08:12:00", isRead: false },
  { id: 3, type: "stock", title: "Low stock alert", message: "Free Fire 100 Diamonds package below threshold (3 left)", link: "/admin/inventory", createdAt: "2026-05-26T07:45:00", isRead: false },
  { id: 4, type: "user", title: "New customer registered", message: "rina@gmail.com just joined", link: "/admin/customers", createdAt: "2026-05-26T07:20:00", isRead: true },
  { id: 5, type: "order", title: "Order cancelled", message: "ORD-1039 was cancelled by customer", link: "/admin/orders", createdAt: "2026-05-25T22:10:00", isRead: true },
  { id: 6, type: "system", title: "Daily backup completed", message: "Database backup finished at 03:00 — 1.2 GB", createdAt: "2026-05-26T03:00:00", isRead: true },
  { id: 7, type: "payment", title: "Refund processed", message: "Refund of Rp 29.000 issued for ORD-1035", link: "/admin/orders", createdAt: "2026-05-25T16:42:00", isRead: true },
  { id: 8, type: "stock", title: "Out of stock", message: "PUBG Mobile 60 UC has no available packages", link: "/admin/inventory", createdAt: "2026-05-25T14:08:00", isRead: false },
];

const NotificationsContext = createContext<NotificationsContextValue>({
  notifications: [],
  unreadCount: 0,
  markAsRead: () => {},
  markAllAsRead: () => {},
  removeNotification: () => {},
  clearAll: () => {},
});

export const NotificationsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<AppNotification[]>(SEED);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const markAsRead = useCallback((id: number) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }, []);

  const removeNotification = useCallback((id: number) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const value = useMemo(
    () => ({ notifications, unreadCount, markAsRead, markAllAsRead, removeNotification, clearAll }),
    [notifications, unreadCount, markAsRead, markAllAsRead, removeNotification, clearAll]
  );

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  );
};

export default NotificationsContext;

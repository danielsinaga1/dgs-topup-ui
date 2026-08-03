import React, { useState, useMemo, useCallback } from "react";
import { Icon } from "@iconify/react";
import { toast } from "react-toastify";
import Card from "../UI/card/Card";
import classes from "./PaymentMethods.module.scss";

type MethodType = "ewallet" | "va" | "qris" | "card" | "bank";

interface PaymentMethod {
  id: number;
  name: string;
  code: string;
  type: MethodType;
  icon: string;
  iconColor: string;
  feeFlat: number;
  feePercent: number;
  minAmount: number;
  maxAmount: number;
  sortOrder: number;
  isActive: boolean;
}

const TYPE_LABEL: Record<MethodType, string> = {
  ewallet: "E-Wallet",
  va: "Virtual Account",
  qris: "QRIS",
  card: "Credit Card",
  bank: "Bank Transfer",
};

const TYPE_COLOR: Record<MethodType, string> = {
  ewallet: "#8b5cf6",
  va: "#0ea5e9",
  qris: "#10b981",
  card: "#f59e0b",
  bank: "#6366f1",
};

const INITIAL_METHODS: PaymentMethod[] = [
  { id: 1, name: "QRIS", code: "QRIS", type: "qris", icon: "simple-icons:qris", iconColor: "#10b981", feeFlat: 0, feePercent: 0.7, minAmount: 1000, maxAmount: 10000000, sortOrder: 1, isActive: true },
  { id: 2, name: "OVO", code: "OVO", type: "ewallet", icon: "arcticons:ovo", iconColor: "#4c3494", feeFlat: 0, feePercent: 1.5, minAmount: 10000, maxAmount: 10000000, sortOrder: 2, isActive: true },
  { id: 3, name: "DANA", code: "DANA", type: "ewallet", icon: "simple-icons:dana", iconColor: "#118eea", feeFlat: 0, feePercent: 1.5, minAmount: 10000, maxAmount: 10000000, sortOrder: 3, isActive: true },
  { id: 4, name: "GoPay", code: "GOPAY", type: "ewallet", icon: "arcticons:gojek", iconColor: "#00aa13", feeFlat: 0, feePercent: 1.5, minAmount: 10000, maxAmount: 10000000, sortOrder: 4, isActive: true },
  { id: 5, name: "ShopeePay", code: "SHOPEEPAY", type: "ewallet", icon: "simple-icons:shopee", iconColor: "#ee4d2d", feeFlat: 0, feePercent: 1.5, minAmount: 10000, maxAmount: 10000000, sortOrder: 5, isActive: true },
  { id: 6, name: "BCA Virtual Account", code: "BCA_VA", type: "va", icon: "simple-icons:bcachain", iconColor: "#0060af", feeFlat: 4000, feePercent: 0, minAmount: 10000, maxAmount: 50000000, sortOrder: 6, isActive: true },
  { id: 7, name: "Mandiri Virtual Account", code: "MANDIRI_VA", type: "va", icon: "arcticons:mandiri-online", iconColor: "#003d79", feeFlat: 4000, feePercent: 0, minAmount: 10000, maxAmount: 50000000, sortOrder: 7, isActive: true },
  { id: 8, name: "BNI Virtual Account", code: "BNI_VA", type: "va", icon: "arcticons:bni-mobile", iconColor: "#f57c00", feeFlat: 4000, feePercent: 0, minAmount: 10000, maxAmount: 50000000, sortOrder: 8, isActive: false },
  { id: 9, name: "BRI Virtual Account", code: "BRI_VA", type: "va", icon: "arcticons:bri-mobile", iconColor: "#003d79", feeFlat: 4000, feePercent: 0, minAmount: 10000, maxAmount: 50000000, sortOrder: 9, isActive: true },
  { id: 10, name: "Visa / Mastercard", code: "CARD", type: "card", icon: "logos:visa", iconColor: "#1a1f71", feeFlat: 0, feePercent: 2.9, minAmount: 10000, maxAmount: 50000000, sortOrder: 10, isActive: false },
];

const formatCurrency = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);

function PaymentMethods() {
  const [methods, setMethods] = useState<PaymentMethod[]>(INITIAL_METHODS);
  const [filterType, setFilterType] = useState<"all" | MethodType>("all");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<PaymentMethod | null>(null);
  const [form, setForm] = useState({ feePercent: "", feeFlat: "", minAmount: "", maxAmount: "", sortOrder: "" });

  const stats = useMemo(() => ({
    total: methods.length,
    active: methods.filter((m) => m.isActive).length,
    inactive: methods.filter((m) => !m.isActive).length,
    avgFee: methods.length
      ? (methods.reduce((a, m) => a + m.feePercent, 0) / methods.length).toFixed(2)
      : "0",
  }), [methods]);

  const filtered = useMemo(() => {
    return methods
      .filter((m) => {
        const matchType = filterType === "all" || m.type === filterType;
        const q = search.toLowerCase();
        const matchSearch = !q || m.name.toLowerCase().includes(q) || m.code.toLowerCase().includes(q);
        return matchType && matchSearch;
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [methods, filterType, search]);

  const toggleActive = useCallback((id: number) => {
    setMethods((prev) =>
      prev.map((m) => (m.id === id ? { ...m, isActive: !m.isActive } : m))
    );
    const m = methods.find((x) => x.id === id);
    if (m) toast.success(`${m.name} ${m.isActive ? "disabled" : "enabled"}`);
  }, [methods]);

  const openEdit = useCallback((m: PaymentMethod) => {
    setEditing(m);
    setForm({
      feePercent: String(m.feePercent),
      feeFlat: String(m.feeFlat),
      minAmount: String(m.minAmount),
      maxAmount: String(m.maxAmount),
      sortOrder: String(m.sortOrder),
    });
    setShowModal(true);
  }, []);

  const closeModal = useCallback(() => {
    setShowModal(false);
    setEditing(null);
  }, []);

  const handleSave = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setMethods((prev) =>
      prev.map((m) =>
        m.id === editing.id
          ? {
              ...m,
              feePercent: Number(form.feePercent) || 0,
              feeFlat: Number(form.feeFlat) || 0,
              minAmount: Number(form.minAmount) || 0,
              maxAmount: Number(form.maxAmount) || 0,
              sortOrder: Number(form.sortOrder) || m.sortOrder,
            }
          : m
      )
    );
    toast.success(`${editing.name} updated`);
    closeModal();
  }, [editing, form, closeModal]);

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  return (
    <section className={classes.container}>
      <div className={classes.header}>
        <div>
          <h2 className={classes.title}>Payment Methods</h2>
          <p className={classes.subtitle}>Manage available payment gateways, fees, and limits</p>
        </div>
        <button className={classes.add_btn}>
          <Icon icon="solar:add-circle-bold" width="18" />
          Add Method
        </button>
      </div>

      <div className={classes.stats_grid}>
        {[
          { icon: "solar:card-bold", label: "Total Methods", value: stats.total, accent: "#6366f1" },
          { icon: "solar:check-circle-bold", label: "Active", value: stats.active, accent: "#10b981" },
          { icon: "solar:pause-circle-bold", label: "Inactive", value: stats.inactive, accent: "#94a3b8" },
          { icon: "solar:tag-price-bold", label: "Avg. Fee %", value: `${stats.avgFee}%`, accent: "#f59e0b" },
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
          {(["all", "ewallet", "va", "qris", "card", "bank"] as const).map((f) => (
            <button
              key={f}
              className={`${classes.filter_btn} ${filterType === f ? classes.active : ""}`}
              onClick={() => setFilterType(f)}
            >
              {f === "all" ? "All" : TYPE_LABEL[f]}
            </button>
          ))}
        </div>
        <div className={classes.search_box}>
          <Icon icon="solar:magnifer-linear" width="16" className={classes.search_icon} />
          <input
            type="text"
            placeholder="Search method..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={classes.search_input}
          />
        </div>
      </div>

      <Card>
        <div className={classes.grid}>
          {filtered.length > 0 ? (
            filtered.map((m) => (
              <div key={m.id} className={`${classes.method_card} ${!m.isActive ? classes.inactive : ""}`}>
                <div className={classes.method_top}>
                  <div className={classes.method_logo} style={{ background: `color-mix(in srgb, ${m.iconColor} 15%, transparent)`, color: m.iconColor }}>
                    <Icon icon={m.icon} width="28" />
                  </div>
                  <span
                    className={classes.type_tag}
                    style={{ color: TYPE_COLOR[m.type], background: `color-mix(in srgb, ${TYPE_COLOR[m.type]} 12%, transparent)` }}
                  >
                    {TYPE_LABEL[m.type]}
                  </span>
                </div>

                <div className={classes.method_name}>{m.name}</div>
                <div className={classes.method_code}>{m.code}</div>

                <div className={classes.divider} />

                <div className={classes.info_row}>
                  <span className={classes.info_label}>Fee</span>
                  <span className={classes.info_value}>
                    {m.feePercent > 0 && `${m.feePercent}%`}
                    {m.feePercent > 0 && m.feeFlat > 0 && " + "}
                    {m.feeFlat > 0 && formatCurrency(m.feeFlat)}
                    {m.feePercent === 0 && m.feeFlat === 0 && "Free"}
                  </span>
                </div>
                <div className={classes.info_row}>
                  <span className={classes.info_label}>Limit</span>
                  <span className={classes.info_value}>
                    {formatCurrency(m.minAmount)} – {formatCurrency(m.maxAmount)}
                  </span>
                </div>
                <div className={classes.info_row}>
                  <span className={classes.info_label}>Order</span>
                  <span className={classes.info_value}>#{m.sortOrder}</span>
                </div>

                <div className={classes.actions}>
                  <button
                    className={`${classes.toggle} ${m.isActive ? classes.toggle_on : ""}`}
                    onClick={() => toggleActive(m.id)}
                    title={m.isActive ? "Disable" : "Enable"}
                  >
                    <span className={classes.toggle_thumb} />
                  </button>
                  <button className={classes.edit_btn} onClick={() => openEdit(m)}>
                    <Icon icon="solar:pen-bold" width="14" />
                    Edit
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className={classes.empty}>
              <Icon icon="solar:card-bold" width="48" />
              <span>No payment methods found</span>
            </div>
          )}
        </div>
      </Card>

      {showModal && editing && (
        <div className={classes.modal_overlay} onClick={closeModal}>
          <div className={classes.modal} onClick={(e) => e.stopPropagation()}>
            <div className={classes.modal_header}>
              <div className={classes.modal_title_wrap}>
                <div className={classes.modal_logo} style={{ background: `color-mix(in srgb, ${editing.iconColor} 15%, transparent)`, color: editing.iconColor }}>
                  <Icon icon={editing.icon} width="22" />
                </div>
                <div>
                  <h3>Edit {editing.name}</h3>
                  <p className={classes.modal_sub}>{editing.code}</p>
                </div>
              </div>
              <button className={classes.modal_close} onClick={closeModal}>
                <Icon icon="solar:close-square-bold" width="22" />
              </button>
            </div>

            <form onSubmit={handleSave} className={classes.form}>
              <div className={classes.form_row}>
                <div className={classes.form_group}>
                  <label>Fee Percent (%)</label>
                  <input name="feePercent" type="number" step="0.01" min="0" value={form.feePercent} onChange={handleFormChange} />
                </div>
                <div className={classes.form_group}>
                  <label>Fee Flat (IDR)</label>
                  <input name="feeFlat" type="number" min="0" value={form.feeFlat} onChange={handleFormChange} />
                </div>
              </div>
              <div className={classes.form_row}>
                <div className={classes.form_group}>
                  <label>Min. Amount (IDR)</label>
                  <input name="minAmount" type="number" min="0" value={form.minAmount} onChange={handleFormChange} />
                </div>
                <div className={classes.form_group}>
                  <label>Max. Amount (IDR)</label>
                  <input name="maxAmount" type="number" min="0" value={form.maxAmount} onChange={handleFormChange} />
                </div>
              </div>
              <div className={classes.form_group}>
                <label>Sort Order</label>
                <input name="sortOrder" type="number" min="1" value={form.sortOrder} onChange={handleFormChange} />
              </div>

              <div className={classes.modal_footer}>
                <button type="button" className={classes.btn_cancel} onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className={classes.btn_save}>
                  <Icon icon="solar:check-circle-bold" width="16" />
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default React.memo(PaymentMethods);

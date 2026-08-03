import React, { useState, useMemo, useCallback } from "react";
import { Icon } from "@iconify/react";
import { toast } from "react-toastify";
import Card from "../UI/card/Card";
import classes from "./Discount.module.scss";

interface Discount {
  id: number;
  code: string;
  type: "percentage" | "fixed";
  value: number;
  minPurchase: number;
  maxUses: number;
  used: number;
  validUntil: string;
  status: "active" | "expired" | "disabled";
}

const MOCK_DISCOUNTS: Discount[] = [
  { id: 1, code: "MLBB10", type: "percentage", value: 10, minPurchase: 20000, maxUses: 500, used: 342, validUntil: "2026-06-30", status: "active" },
  { id: 2, code: "NEWUSER15", type: "percentage", value: 15, minPurchase: 15000, maxUses: 1000, used: 876, validUntil: "2026-07-15", status: "active" },
  { id: 3, code: "RAMADAN5K", type: "fixed", value: 5000, minPurchase: 50000, maxUses: 200, used: 200, validUntil: "2026-04-30", status: "expired" },
  { id: 4, code: "GENSHIN20", type: "percentage", value: 20, minPurchase: 100000, maxUses: 100, used: 47, validUntil: "2026-08-01", status: "active" },
  { id: 5, code: "TOPUPHEMAT", type: "fixed", value: 10000, minPurchase: 75000, maxUses: 300, used: 0, validUntil: "2026-05-01", status: "disabled" },
  { id: 6, code: "WEEKEND25", type: "percentage", value: 25, minPurchase: 50000, maxUses: 150, used: 89, validUntil: "2026-06-28", status: "active" },
];

const formatCurrency = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);

interface FormState {
  code: string;
  type: "percentage" | "fixed";
  value: string;
  minPurchase: string;
  maxUses: string;
  validUntil: string;
}

const EMPTY_FORM: FormState = {
  code: "",
  type: "percentage",
  value: "",
  minPurchase: "",
  maxUses: "",
  validUntil: "",
};

function Discount() {
  const [discounts, setDiscounts] = useState<Discount[]>(MOCK_DISCOUNTS);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | Discount["status"]>("all");

  const stats = useMemo(() => ({
    total: discounts.length,
    active: discounts.filter((d) => d.status === "active").length,
    expired: discounts.filter((d) => d.status === "expired").length,
    totalUsed: discounts.reduce((a, d) => a + d.used, 0),
  }), [discounts]);

  const filtered = useMemo(() => {
    return discounts.filter((d) => {
      const matchStatus = filterStatus === "all" || d.status === filterStatus;
      const q = search.toLowerCase();
      const matchSearch = !q || d.code.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [discounts, filterStatus, search]);

  const handleFormChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleAdd = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code.trim() || !form.value || !form.minPurchase || !form.validUntil) {
      toast.warning("Please fill all required fields.");
      return;
    }
    const newDiscount: Discount = {
      id: Date.now(),
      code: form.code.trim().toUpperCase(),
      type: form.type,
      value: Number(form.value),
      minPurchase: Number(form.minPurchase),
      maxUses: Number(form.maxUses) || 100,
      used: 0,
      validUntil: form.validUntil,
      status: new Date(form.validUntil) > new Date() ? "active" : "expired",
    };
    setDiscounts((prev) => [newDiscount, ...prev]);
    setForm(EMPTY_FORM);
    setShowModal(false);
    toast.success(`Discount code "${newDiscount.code}" created successfully.`);
  }, [form]);

  const handleToggleStatus = useCallback((id: number) => {
    setDiscounts((prev) =>
      prev.map((d) =>
        d.id === id
          ? { ...d, status: d.status === "active" ? "disabled" : d.status === "disabled" ? "active" : d.status }
          : d
      )
    );
  }, []);

  const handleDelete = useCallback((id: number) => {
    setDiscounts((prev) => prev.filter((d) => d.id !== id));
    toast.success("Discount removed.");
  }, []);

  return (
    <section className={classes.container}>
      <div className={classes.header}>
        <div>
          <h2 className={classes.title}>Discounts</h2>
          <p className={classes.subtitle}>Manage promo codes and discount campaigns</p>
        </div>
        <button className={classes.add_btn} onClick={() => setShowModal(true)}>
          <Icon icon="solar:add-circle-bold" width="18" />
          Add Discount
        </button>
      </div>

      <div className={classes.stats_grid}>
        {[
          { icon: "solar:tag-bold", label: "Total Codes", value: stats.total, accent: "#6366f1" },
          { icon: "solar:check-circle-bold", label: "Active", value: stats.active, accent: "#10b981" },
          { icon: "solar:clock-circle-bold", label: "Expired", value: stats.expired, accent: "#ef4444" },
          { icon: "solar:users-group-rounded-bold", label: "Total Used", value: stats.totalUsed, accent: "#f59e0b" },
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
          {(["all", "active", "expired", "disabled"] as const).map((f) => (
            <button
              key={f}
              className={`${classes.filter_btn} ${filterStatus === f ? classes.active : ""}`}
              onClick={() => setFilterStatus(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <div className={classes.search_box}>
          <Icon icon="solar:magnifer-linear" width="16" className={classes.search_icon} />
          <input
            type="text"
            placeholder="Search code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={classes.search_input}
          />
        </div>
      </div>

      <Card>
        <div className={classes.table_wrapper}>
          <table className={classes.table}>
            <thead>
              <tr>
                <th>Code</th>
                <th>Type</th>
                <th>Value</th>
                <th>Min. Purchase</th>
                <th>Usage</th>
                <th>Valid Until</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? (
                filtered.map((d) => (
                  <tr key={d.id}>
                    <td className={classes.code}>{d.code}</td>
                    <td>
                      <span className={`${classes.type_badge} ${d.type === "percentage" ? classes.type_pct : classes.type_fixed}`}>
                        {d.type === "percentage" ? "%" : "Fixed"}
                      </span>
                    </td>
                    <td className={classes.value_cell}>
                      {d.type === "percentage" ? `${d.value}%` : formatCurrency(d.value)}
                    </td>
                    <td>{formatCurrency(d.minPurchase)}</td>
                    <td>
                      <div className={classes.usage_bar_wrap}>
                        <div className={classes.usage_text}>{d.used} / {d.maxUses}</div>
                        <div className={classes.usage_bar}>
                          <div
                            className={classes.usage_fill}
                            style={{ width: `${Math.min(100, (d.used / d.maxUses) * 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className={classes.date}>
                      {new Date(d.validUntil).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })}
                    </td>
                    <td>
                      <span className={`${classes.status_badge} ${classes[`status_${d.status}`]}`}>
                        {d.status.charAt(0).toUpperCase() + d.status.slice(1)}
                      </span>
                    </td>
                    <td>
                      <div className={classes.actions}>
                        {d.status !== "expired" && (
                          <button
                            className={classes.action_btn}
                            onClick={() => handleToggleStatus(d.id)}
                            title={d.status === "active" ? "Disable" : "Enable"}
                          >
                            <Icon icon={d.status === "active" ? "solar:pause-bold" : "solar:play-bold"} width="16" />
                          </button>
                        )}
                        <button
                          className={`${classes.action_btn} ${classes.action_delete}`}
                          onClick={() => handleDelete(d.id)}
                          title="Delete"
                        >
                          <Icon icon="solar:trash-bin-trash-bold" width="16" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className={classes.empty}>
                    <Icon icon="solar:tag-bold" width="48" />
                    <span>No discount codes found</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {showModal && (
        <div className={classes.modal_overlay} onClick={() => setShowModal(false)}>
          <div className={classes.modal} onClick={(e) => e.stopPropagation()}>
            <div className={classes.modal_header}>
              <h3>Add Discount Code</h3>
              <button className={classes.modal_close} onClick={() => setShowModal(false)}>
                <Icon icon="solar:close-square-bold" width="22" />
              </button>
            </div>
            <form onSubmit={handleAdd} className={classes.form}>
              <div className={classes.form_row}>
                <div className={classes.form_group}>
                  <label>Discount Code *</label>
                  <input name="code" value={form.code} onChange={handleFormChange} placeholder="e.g. SAVE20" required />
                </div>
                <div className={classes.form_group}>
                  <label>Type</label>
                  <select name="type" value={form.type} onChange={handleFormChange}>
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed (IDR)</option>
                  </select>
                </div>
              </div>
              <div className={classes.form_row}>
                <div className={classes.form_group}>
                  <label>Value *</label>
                  <input name="value" type="number" value={form.value} onChange={handleFormChange} placeholder={form.type === "percentage" ? "e.g. 15" : "e.g. 5000"} required min={1} />
                </div>
                <div className={classes.form_group}>
                  <label>Min. Purchase (IDR) *</label>
                  <input name="minPurchase" type="number" value={form.minPurchase} onChange={handleFormChange} placeholder="e.g. 20000" required min={0} />
                </div>
              </div>
              <div className={classes.form_row}>
                <div className={classes.form_group}>
                  <label>Max Uses</label>
                  <input name="maxUses" type="number" value={form.maxUses} onChange={handleFormChange} placeholder="e.g. 100" min={1} />
                </div>
                <div className={classes.form_group}>
                  <label>Valid Until *</label>
                  <input name="validUntil" type="date" value={form.validUntil} onChange={handleFormChange} required />
                </div>
              </div>
              <div className={classes.modal_footer}>
                <button type="button" className={classes.btn_cancel} onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className={classes.btn_save}>
                  <Icon icon="solar:add-circle-bold" width="16" />
                  Create Code
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default React.memo(Discount);

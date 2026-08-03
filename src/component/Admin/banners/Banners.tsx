import React, { useState, useMemo, useCallback } from "react";
import { Icon } from "@iconify/react";
import { toast } from "react-toastify";
import classes from "./Banners.module.scss";

interface Banner {
  id: number;
  title: string;
  subtitle: string;
  imageUrl: string;
  linkUrl: string;
  ctaText: string;
  position: "hero" | "side" | "footer";
  startDate: string;
  endDate: string;
  sortOrder: number;
  isActive: boolean;
  views: number;
  clicks: number;
}

const POSITION_LABEL: Record<Banner["position"], string> = {
  hero: "Hero Slider",
  side: "Side Banner",
  footer: "Footer Banner",
};

const POSITION_COLOR: Record<Banner["position"], string> = {
  hero: "#6366f1",
  side: "#0ea5e9",
  footer: "#f59e0b",
};

const PLACEHOLDER = "https://placehold.co/800x400/6366f1/ffffff/png";

const INITIAL_BANNERS: Banner[] = [
  {
    id: 1,
    title: "Mobile Legends Mega Discount",
    subtitle: "Get 25% off on all MLBB diamond top-ups this weekend",
    imageUrl: `${PLACEHOLDER}?text=MLBB+25%25+OFF`,
    linkUrl: "/games/mobile-legends",
    ctaText: "Shop Now",
    position: "hero",
    startDate: "2026-05-01",
    endDate: "2026-06-30",
    sortOrder: 1,
    isActive: true,
    views: 12450,
    clicks: 894,
  },
  {
    id: 2,
    title: "Free Fire Special Event",
    subtitle: "Exclusive diamond bundles only for this week",
    imageUrl: `${PLACEHOLDER.replace("6366f1", "ef4444")}?text=Free+Fire+Event`,
    linkUrl: "/games/free-fire",
    ctaText: "Get Bundle",
    position: "hero",
    startDate: "2026-05-15",
    endDate: "2026-05-30",
    sortOrder: 2,
    isActive: true,
    views: 8932,
    clicks: 612,
  },
  {
    id: 3,
    title: "Genshin Impact New Update",
    subtitle: "Top up Genesis Crystals with bonus rewards",
    imageUrl: `${PLACEHOLDER.replace("6366f1", "10b981")}?text=Genshin+Update`,
    linkUrl: "/games/genshin-impact",
    ctaText: "Learn More",
    position: "side",
    startDate: "2026-05-10",
    endDate: "2026-07-10",
    sortOrder: 3,
    isActive: true,
    views: 5421,
    clicks: 287,
  },
  {
    id: 4,
    title: "Ramadan Special — Ended",
    subtitle: "Limited-time fixed discounts on selected items",
    imageUrl: `${PLACEHOLDER.replace("6366f1", "8b5cf6")}?text=Ramadan+Special`,
    linkUrl: "/promo/ramadan",
    ctaText: "View Promo",
    position: "footer",
    startDate: "2026-03-01",
    endDate: "2026-04-30",
    sortOrder: 4,
    isActive: false,
    views: 22310,
    clicks: 1523,
  },
];

const EMPTY_FORM: Omit<Banner, "id" | "views" | "clicks"> = {
  title: "",
  subtitle: "",
  imageUrl: "",
  linkUrl: "",
  ctaText: "",
  position: "hero",
  startDate: "",
  endDate: "",
  sortOrder: 1,
  isActive: true,
};

function Banners() {
  const [banners, setBanners] = useState<Banner[]>(INITIAL_BANNERS);
  const [filter, setFilter] = useState<"all" | Banner["position"] | "active" | "inactive">("all");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Omit<Banner, "id" | "views" | "clicks">>(EMPTY_FORM);
  const [imagePreview, setImagePreview] = useState<string>("");

  const stats = useMemo(() => ({
    total: banners.length,
    active: banners.filter((b) => b.isActive).length,
    totalViews: banners.reduce((a, b) => a + b.views, 0),
    totalClicks: banners.reduce((a, b) => a + b.clicks, 0),
  }), [banners]);

  const filtered = useMemo(() => {
    return banners
      .filter((b) => {
        if (filter === "all") return true;
        if (filter === "active") return b.isActive;
        if (filter === "inactive") return !b.isActive;
        return b.position === filter;
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [banners, filter]);

  const ctr = (b: Banner) => (b.views > 0 ? ((b.clicks / b.views) * 100).toFixed(1) : "0.0");

  const openCreate = useCallback(() => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setImagePreview("");
    setShowModal(true);
  }, []);

  const openEdit = useCallback((b: Banner) => {
    setEditingId(b.id);
    setForm({ ...b });
    setImagePreview(b.imageUrl);
    setShowModal(true);
  }, []);

  const closeModal = useCallback(() => {
    setShowModal(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setImagePreview("");
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      setForm((p) => ({ ...p, [name]: (e.target as HTMLInputElement).checked }));
    } else {
      setForm((p) => ({ ...p, [name]: type === "number" ? Number(value) : value }));
    }
    if (name === "imageUrl") setImagePreview(value);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Only image files are allowed");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setImagePreview(result);
      setForm((p) => ({ ...p, imageUrl: result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.imageUrl || !form.startDate || !form.endDate) {
      toast.warning("Please fill required fields (title, image, dates)");
      return;
    }
    if (editingId) {
      setBanners((prev) =>
        prev.map((b) => (b.id === editingId ? { ...b, ...form } : b))
      );
      toast.success(`"${form.title}" updated`);
    } else {
      setBanners((prev) => [
        ...prev,
        { ...form, id: Date.now(), views: 0, clicks: 0 },
      ]);
      toast.success(`Banner "${form.title}" created`);
    }
    closeModal();
  };

  const handleDelete = (id: number) => {
    setBanners((prev) => prev.filter((b) => b.id !== id));
    toast.success("Banner removed");
  };

  const toggleActive = (id: number) => {
    setBanners((prev) =>
      prev.map((b) => (b.id === id ? { ...b, isActive: !b.isActive } : b))
    );
  };

  const isExpired = (b: Banner) => new Date(b.endDate) < new Date();

  return (
    <section className={classes.container}>
      <div className={classes.header}>
        <div>
          <h2 className={classes.title}>Banners & Promo</h2>
          <p className={classes.subtitle}>Manage homepage banners, promotional slides, and CTA links</p>
        </div>
        <button className={classes.add_btn} onClick={openCreate}>
          <Icon icon="solar:add-circle-bold" width="18" />
          Add Banner
        </button>
      </div>

      <div className={classes.stats_grid}>
        {[
          { icon: "solar:gallery-wide-bold", label: "Total Banners", value: stats.total, accent: "#6366f1" },
          { icon: "solar:check-circle-bold", label: "Active", value: stats.active, accent: "#10b981" },
          { icon: "solar:eye-bold", label: "Total Views", value: stats.totalViews.toLocaleString("id-ID"), accent: "#0ea5e9" },
          { icon: "solar:cursor-bold", label: "Total Clicks", value: stats.totalClicks.toLocaleString("id-ID"), accent: "#f59e0b" },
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
          {(["all", "hero", "side", "footer", "active", "inactive"] as const).map((f) => (
            <button
              key={f}
              className={`${classes.filter_btn} ${filter === f ? classes.active : ""}`}
              onClick={() => setFilter(f)}
            >
              {f === "all" ? "All" : f === "active" ? "Active" : f === "inactive" ? "Inactive" : POSITION_LABEL[f as Banner["position"]]}
            </button>
          ))}
        </div>
      </div>

      <div className={classes.grid}>
        {filtered.length > 0 ? (
          filtered.map((b) => (
            <div key={b.id} className={`${classes.banner_card} ${!b.isActive ? classes.inactive : ""}`}>
              <div className={classes.banner_image_wrap}>
                <img
                  src={b.imageUrl}
                  alt={b.title}
                  className={classes.banner_image}
                  loading="lazy"
                  crossOrigin="anonymous"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = PLACEHOLDER;
                  }}
                />
                <div className={classes.banner_overlay}>
                  <span
                    className={classes.position_tag}
                    style={{ color: POSITION_COLOR[b.position], background: `color-mix(in srgb, ${POSITION_COLOR[b.position]} 18%, white 75%)` }}
                  >
                    {POSITION_LABEL[b.position]}
                  </span>
                  <span className={`${classes.status_tag} ${b.isActive ? classes.status_active : classes.status_inactive}`}>
                    <Icon icon={b.isActive ? "solar:check-circle-bold" : "solar:pause-circle-bold"} width="13" />
                    {b.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
                {isExpired(b) && (
                  <div className={classes.expired_badge}>
                    <Icon icon="solar:clock-circle-bold" width="14" />
                    Expired
                  </div>
                )}
              </div>

              <div className={classes.banner_body}>
                <h3 className={classes.banner_title}>{b.title}</h3>
                <p className={classes.banner_subtitle}>{b.subtitle}</p>

                <div className={classes.banner_meta}>
                  <div className={classes.meta_item}>
                    <Icon icon="solar:calendar-bold" width="14" />
                    {new Date(b.startDate).toLocaleDateString("id-ID", { day: "2-digit", month: "short" })} —{" "}
                    {new Date(b.endDate).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })}
                  </div>
                  <div className={classes.meta_item}>
                    <Icon icon="solar:link-bold" width="14" />
                    <code>{b.linkUrl}</code>
                  </div>
                </div>

                <div className={classes.banner_stats}>
                  <div className={classes.stat_item}>
                    <Icon icon="solar:eye-bold" width="14" />
                    <span>{b.views.toLocaleString("id-ID")} views</span>
                  </div>
                  <div className={classes.stat_item}>
                    <Icon icon="solar:cursor-bold" width="14" />
                    <span>{b.clicks.toLocaleString("id-ID")} clicks</span>
                  </div>
                  <div className={classes.stat_item}>
                    <span className={classes.ctr_badge}>CTR {ctr(b)}%</span>
                  </div>
                </div>

                <div className={classes.banner_actions}>
                  <button
                    className={`${classes.toggle} ${b.isActive ? classes.toggle_on : ""}`}
                    onClick={() => toggleActive(b.id)}
                    title={b.isActive ? "Disable" : "Enable"}
                  >
                    <span className={classes.toggle_thumb} />
                  </button>
                  <button className={classes.action_edit} onClick={() => openEdit(b)}>
                    <Icon icon="solar:pen-bold" width="14" /> Edit
                  </button>
                  <button className={classes.action_delete} onClick={() => handleDelete(b.id)}>
                    <Icon icon="solar:trash-bin-trash-bold" width="14" />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className={classes.empty}>
            <Icon icon="solar:gallery-wide-bold" width="48" />
            <span>No banners found</span>
            <button className={classes.add_btn_small} onClick={openCreate}>
              <Icon icon="solar:add-circle-bold" width="16" />
              Create Banner
            </button>
          </div>
        )}
      </div>

      {showModal && (
        <div className={classes.modal_overlay} onClick={closeModal}>
          <div className={classes.modal} onClick={(e) => e.stopPropagation()}>
            <div className={classes.modal_header}>
              <h3>{editingId ? "Edit Banner" : "Create New Banner"}</h3>
              <button className={classes.modal_close} onClick={closeModal}>
                <Icon icon="solar:close-square-bold" width="22" />
              </button>
            </div>

            <form onSubmit={handleSave} className={classes.form}>
              <div className={classes.upload_section}>
                <label className={classes.upload_label}>Banner Image *</label>
                {imagePreview ? (
                  <div className={classes.preview_wrap}>
                    <img src={imagePreview} alt="preview" />
                    <button
                      type="button"
                      className={classes.preview_remove}
                      onClick={() => {
                        setImagePreview("");
                        setForm((p) => ({ ...p, imageUrl: "" }));
                      }}
                    >
                      <Icon icon="solar:trash-bin-trash-bold" width="14" /> Remove
                    </button>
                  </div>
                ) : (
                  <label className={classes.upload_zone}>
                    <Icon icon="solar:cloud-upload-bold" width="32" />
                    <span>Click to upload banner image</span>
                    <small>Recommended: 1200×400 px, max 5MB</small>
                    <input type="file" accept="image/*" onChange={handleImageUpload} hidden />
                  </label>
                )}
                <input
                  type="url"
                  name="imageUrl"
                  value={form.imageUrl}
                  onChange={handleChange}
                  placeholder="Or paste image URL..."
                  className={classes.url_input}
                />
              </div>

              <div className={classes.form_group}>
                <label>Title *</label>
                <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. Mobile Legends Mega Discount" required />
              </div>

              <div className={classes.form_group}>
                <label>Subtitle</label>
                <textarea name="subtitle" value={form.subtitle} onChange={handleChange} placeholder="Short description shown under the title" rows={2} />
              </div>

              <div className={classes.form_row}>
                <div className={classes.form_group}>
                  <label>CTA Text</label>
                  <input name="ctaText" value={form.ctaText} onChange={handleChange} placeholder="e.g. Shop Now" />
                </div>
                <div className={classes.form_group}>
                  <label>Link URL</label>
                  <input name="linkUrl" value={form.linkUrl} onChange={handleChange} placeholder="/games/mobile-legends" />
                </div>
              </div>

              <div className={classes.form_row}>
                <div className={classes.form_group}>
                  <label>Position</label>
                  <select name="position" value={form.position} onChange={handleChange}>
                    <option value="hero">Hero Slider</option>
                    <option value="side">Side Banner</option>
                    <option value="footer">Footer Banner</option>
                  </select>
                </div>
                <div className={classes.form_group}>
                  <label>Sort Order</label>
                  <input name="sortOrder" type="number" min={1} value={form.sortOrder} onChange={handleChange} />
                </div>
              </div>

              <div className={classes.form_row}>
                <div className={classes.form_group}>
                  <label>Start Date *</label>
                  <input name="startDate" type="date" value={form.startDate} onChange={handleChange} required />
                </div>
                <div className={classes.form_group}>
                  <label>End Date *</label>
                  <input name="endDate" type="date" value={form.endDate} onChange={handleChange} required />
                </div>
              </div>

              <label className={classes.switch_label}>
                <input type="checkbox" name="isActive" checked={form.isActive} onChange={handleChange} />
                <span>Activate this banner immediately</span>
              </label>

              <div className={classes.modal_footer}>
                <button type="button" className={classes.btn_cancel} onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className={classes.btn_save}>
                  <Icon icon={editingId ? "solar:check-circle-bold" : "solar:add-circle-bold"} width="16" />
                  {editingId ? "Save Changes" : "Create Banner"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default React.memo(Banners);

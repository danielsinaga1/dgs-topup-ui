import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Icon } from "@iconify/react";
import { toast } from "react-toastify";
import Card from "../UI/card/Card";
import LoadingSpinner from "../UI/loadingSpinner/LoadingSpinner";
import { api } from "../../../api/apiClient";
import classes from "./Inventory.module.scss";

interface NominalOption {
  id: number;
  denom: number;
  price: number;
  isPopular?: boolean;
}

interface Product {
  id: number;
  name: string;
  slug: string;
  category: string;
  publisher?: string;
  nominalOptions?: NominalOption[];
  createdAt?: string;
}

type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

interface InventoryItem extends Product {
  optionCount: number;
  minPrice: number;
  maxPrice: number;
  stockStatus: StockStatus;
}

const getStockStatus = (optionCount: number): StockStatus => {
  if (optionCount === 0) return "out_of_stock";
  if (optionCount < 3) return "low_stock";
  return "in_stock";
};

const formatCurrency = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);

const STATUS_CONFIG: Record<StockStatus, { label: string; icon: string; color: string; bg: string }> = {
  in_stock: { label: "In Stock", icon: "solar:check-circle-bold", color: "#059669", bg: "rgba(16,185,129,0.1)" },
  low_stock: { label: "Low Stock", icon: "solar:danger-triangle-bold", color: "#d97706", bg: "rgba(245,158,11,0.1)" },
  out_of_stock: { label: "Out of Stock", icon: "solar:close-circle-bold", color: "#dc2626", bg: "rgba(239,68,68,0.1)" },
};

function Inventory() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | StockStatus>("all");
  const [filterCategory, setFilterCategory] = useState("all");

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.get<Product[]>("/api/products");
      setProducts(data ?? []);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load products";
      setError(msg);
      toast.error("Error loading inventory: " + msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const inventory: InventoryItem[] = useMemo(() => {
    return products.map((p) => {
      const options = p.nominalOptions ?? [];
      const prices = options.map((o) => o.price);
      return {
        ...p,
        optionCount: options.length,
        minPrice: prices.length ? Math.min(...prices) : 0,
        maxPrice: prices.length ? Math.max(...prices) : 0,
        stockStatus: getStockStatus(options.length),
      };
    });
  }, [products]);

  const categories = useMemo(() => {
    const cats = [...new Set(products.map((p) => p.category).filter(Boolean))];
    return cats;
  }, [products]);

  const filtered = useMemo(() => {
    return inventory.filter((item) => {
      const matchStatus = filterStatus === "all" || item.stockStatus === filterStatus;
      const matchCategory = filterCategory === "all" || item.category === filterCategory;
      const q = search.toLowerCase();
      const matchSearch = !q || item.name.toLowerCase().includes(q) || item.slug.toLowerCase().includes(q);
      return matchStatus && matchCategory && matchSearch;
    });
  }, [inventory, filterStatus, filterCategory, search]);

  const stats = useMemo(() => ({
    total: inventory.length,
    inStock: inventory.filter((i) => i.stockStatus === "in_stock").length,
    lowStock: inventory.filter((i) => i.stockStatus === "low_stock").length,
    outOfStock: inventory.filter((i) => i.stockStatus === "out_of_stock").length,
    totalOptions: inventory.reduce((a, i) => a + i.optionCount, 0),
  }), [inventory]);

  return (
    <section className={classes.container}>
      <div className={classes.header}>
        <div>
          <h2 className={classes.title}>Inventory</h2>
          <p className={classes.subtitle}>Monitor game product availability and nominal options</p>
        </div>
        <button className={classes.refresh_btn} onClick={fetchProducts} disabled={isLoading}>
          <Icon icon="solar:refresh-bold" width="18" className={isLoading ? classes.spin : ""} />
          {isLoading ? "Syncing..." : "Refresh"}
        </button>
      </div>

      <div className={classes.stats_grid}>
        {[
          { icon: "solar:box-bold", label: "Total Products", value: stats.total, accent: "#6366f1" },
          { icon: "solar:check-circle-bold", label: "In Stock", value: stats.inStock, accent: "#10b981" },
          { icon: "solar:danger-triangle-bold", label: "Low Stock", value: stats.lowStock, accent: "#f59e0b" },
          { icon: "solar:close-circle-bold", label: "Out of Stock", value: stats.outOfStock, accent: "#ef4444" },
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

      <Card>
        <div className={classes.toolbar}>
          <div className={classes.filters_group}>
            <div className={classes.filter_tabs}>
              {(["all", "in_stock", "low_stock", "out_of_stock"] as const).map((f) => (
                <button
                  key={f}
                  className={`${classes.filter_btn} ${filterStatus === f ? classes.active : ""}`}
                  onClick={() => setFilterStatus(f)}
                >
                  {f === "all" ? "All" : STATUS_CONFIG[f].label}
                </button>
              ))}
            </div>

            {categories.length > 0 && (
              <select
                className={classes.category_select}
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            )}
          </div>

          <div className={classes.search_box}>
            <Icon icon="solar:magnifer-linear" width="16" className={classes.search_icon} />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={classes.search_input}
            />
          </div>
        </div>

        {isLoading ? (
          <LoadingSpinner />
        ) : error ? (
          <div className={classes.error_state}>
            <Icon icon="solar:danger-triangle-bold" width="40" />
            <p>{error}</p>
            <button onClick={fetchProducts} className={classes.retry_btn}>
              <Icon icon="solar:refresh-bold" width="16" /> Try Again
            </button>
          </div>
        ) : (
          <div className={classes.table_wrapper}>
            <table className={classes.table}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Publisher</th>
                  <th>Packages</th>
                  <th>Price Range</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length > 0 ? (
                  filtered.map((item) => {
                    const sc = STATUS_CONFIG[item.stockStatus];
                    return (
                      <tr key={item.id}>
                        <td className={classes.id_cell}>{item.id}</td>
                        <td>
                          <div className={classes.product_cell}>
                            <div className={classes.product_icon}>
                              <Icon icon="solar:gamepad-bold" width="18" />
                            </div>
                            <div>
                              <div className={classes.product_name}>{item.name}</div>
                              <div className={classes.product_slug}>{item.slug}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={classes.category_tag}>{item.category || "—"}</span>
                        </td>
                        <td className={classes.publisher}>{item.publisher || "—"}</td>
                        <td>
                          <div className={classes.packages_cell}>
                            <span className={classes.pkg_count}>{item.optionCount}</span>
                            <span className={classes.pkg_label}>packages</span>
                          </div>
                        </td>
                        <td>
                          {item.optionCount > 0 ? (
                            <div className={classes.price_range}>
                              <span>{formatCurrency(item.minPrice)}</span>
                              {item.minPrice !== item.maxPrice && (
                                <>
                                  <Icon icon="ph:arrows-left-right" width="12" className={classes.range_sep} />
                                  <span>{formatCurrency(item.maxPrice)}</span>
                                </>
                              )}
                            </div>
                          ) : (
                            <span className={classes.no_price}>No packages</span>
                          )}
                        </td>
                        <td>
                          <span
                            className={classes.status_badge}
                            style={{ color: sc.color, background: sc.bg }}
                          >
                            <Icon icon={sc.icon} width="13" />
                            {sc.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className={classes.empty}>
                      <Icon icon="solar:box-bold" width="48" />
                      <span>No products found</span>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {!isLoading && !error && (
          <div className={classes.table_footer}>
            <span className={classes.footer_text}>
              Showing {filtered.length} of {inventory.length} products · {stats.totalOptions} total packages
            </span>
          </div>
        )}
      </Card>
    </section>
  );
}

export default React.memo(Inventory);

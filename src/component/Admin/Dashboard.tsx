
import { useTranslation } from "react-i18next";
import { Icon } from "@iconify/react";
import Summary from "./summary/Summary";
import SaleChart from "./chart/Chart";
import classes from "./Dashboard.module.scss";

function Dashboard() {
  const { t } = useTranslation();

  const now = new Date();
  const dateStr = now.toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const hour = now.getHours();
  const greeting =
    hour < 12 ? "Selamat Pagi" : hour < 17 ? "Selamat Siang" : "Selamat Malam";

  return (
    <section className={classes.dashboard}>
      {/* Page header */}
      <div className={classes.header}>
        <div className={classes.header__left}>
          <h2 className={classes.header__title}>{t("dashboard")}</h2>
          <p className={classes.header__sub}>{greeting} 👋 — {dateStr}</p>
        </div>
        <div className={classes.header__right}>
          <button className={classes.btn_refresh}>
            <Icon icon="solar:refresh-bold" width="18" />
            {t("refresh") || "Refresh"}
          </button>
        </div>
      </div>

      <Summary />
      <SaleChart />
    </section>
  );
}

export default Dashboard;

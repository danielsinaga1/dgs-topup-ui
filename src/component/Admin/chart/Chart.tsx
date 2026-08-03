import { faker } from "@faker-js/faker";
import { useTranslation } from "react-i18next";
import LineChart from "./LineChart";
import BarChart from "./BarChart";
import classes from "./Chart.module.scss";
import data from "../../../constants/data";
import {  useState } from 'react';
import Card from "../UI/card/Card";
const SaleChart = () => {
  const { t } = useTranslation();
  const labels = data.revenueByMonths.labels.map((month) => t(month));
  const [userData] = useState({
    labels,
    datasets: [
      {
        label: t("summaryOfSale"),
        data: data.revenueByMonths.data,
        borderColor: "#6366f1",
        backgroundColor: "rgba(99, 102, 241, 0.08)",
        borderWidth: 2.5,
        pointBackgroundColor: "#6366f1",
        pointRadius: 4,
        tension: 0.4,
        fill: true,
      },
    ],
  });

  const [orderData] = useState({
    labels,
    datasets: [
      {
        label: t("summaryOfOrders"),
        data: labels.map(() => faker.number.int({ min: 0, max: 1000 })),
        backgroundColor: "rgba(14, 165, 233, 0.75)",
        borderRadius: 6,
        borderSkipped: false,
      },
    ],
  });

  const [revenueData] = useState({
    labels,
    datasets: [
      {
        label: t("summaryOfRevenue"),
        data: labels.map(() => faker.number.int({ min: 0, max: 1000 })),
        backgroundColor: "rgba(16, 185, 129, 0.75)",
        borderRadius: 6,
        borderSkipped: false,
      },
    ],
  });

  return (
    <section className={classes.chart}>
      <p className="subTitle">{t("quickAnalysis")}</p>
      <div className={classes.charts__container}>
        <div className={classes.charts__wrapper}>
          <Card>
            <div className={classes.chart__header}>
              <span className={classes.chart__dot} style={{ background: "#0ea5e9" }} />
              <span className={classes.chart__label}>{t("summaryOfOrders")}</span>
            </div>
            <div className={classes.chart__wrapper}>
              <BarChart
                chartData={orderData}
                chartTitle={`${t("summaryOfOrders")}`}
              />
            </div>
          </Card>
          <Card>
            <div className={classes.chart__header}>
              <span className={classes.chart__dot} style={{ background: "#10b981" }} />
              <span className={classes.chart__label}>{t("summaryOfRevenue")}</span>
            </div>
            <div className={classes.chart__wrapper}>
              <BarChart
                chartData={revenueData}
                chartTitle={`${t("summaryOfRevenue")}`}
              />
            </div>
          </Card>
        </div>
        <Card>
          <div className={classes.chart__header}>
            <span className={classes.chart__dot} style={{ background: "#6366f1" }} />
            <span className={classes.chart__label}>{t("summaryOfSale")}</span>
          </div>
          <div className={classes.chart__wrapper}>
            <LineChart chartData={userData} />
          </div>
        </Card>
      </div>
    </section>
  );
};

export default SaleChart;

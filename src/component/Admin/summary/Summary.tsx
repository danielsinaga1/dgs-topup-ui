
import SummaryBox from "./SummaryBox";
import { useTranslation } from "react-i18next";
import classes from "./Summary.module.scss";
import { IsummData } from "../../../interfaces/IsummData";

const summaryData: IsummData[] = [
  {
    icon: "solar:bag-bold",
    text: "thisMonthSales",
    amount: "salesAmount",
    currency: "currency",
    accent: "#6366f1",
    trend: "+12.5%",
  },
  {
    icon: "solar:clipboard-list-bold",
    text: "thisMonthOrders",
    amount: "orderAmount",
    currency: "",
    accent: "#0ea5e9",
    trend: "+8.2%",
  },
  {
    icon: "solar:wallet-money-bold",
    text: "thisMonthRevenue",
    amount: "revenueAmount",
    currency: "currency",
    accent: "#10b981",
    trend: "+23.1%",
  },
];

function Summary() {
  const { t } = useTranslation();
  return (
    <section className={classes.summary}>
      <p className="subTitle">{t("summary")}</p>
      <div className={classes.summary__box}>
        {summaryData.map((item) => (
          <SummaryBox key={item.text} item={item} />
        ))}
      </div>
    </section>
  );
}

export default Summary;

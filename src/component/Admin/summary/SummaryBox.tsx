import React, { CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { IsummData as Props } from "../../../interfaces/IsummData";
import { Icon } from "@iconify/react";
import classes from "./SummaryBox.module.scss";

const SummaryBox: React.FC<{ item: Props }> = ({ item }) => {
  const { t } = useTranslation();

  return (
    <div
      className={classes.card}
      style={{ "--accent": item.accent } as CSSProperties}
    >
      <div className={classes.accent_bar} />

      <div className={classes.content}>
        <div className={classes.top}>
          <div className={classes.icon_wrap}>
            <Icon icon={item.icon} width="26" />
          </div>
          {item.trend && (
            <span className={classes.trend}>
              <Icon icon="solar:arrow-up-bold" width="12" />
              {item.trend}
            </span>
          )}
        </div>

        <div className={classes.info}>
          <p className={classes.label}>{t(item.text)}</p>
          <div className={classes.amount_row}>
            {item.currency && (
              <span className={classes.currency}>{t(item.currency)}</span>
            )}
            <span className={classes.amount}>{t(item.amount)}</span>
          </div>
        </div>
      </div>

      <div className={classes.bg_icon}>
        <Icon icon={item.icon} width="90" />
      </div>
    </div>
  );
};

export default SummaryBox;

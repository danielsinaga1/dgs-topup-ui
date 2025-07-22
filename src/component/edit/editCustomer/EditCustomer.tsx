import React from "react";

import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import classes from "./EditCustomer.module.scss";

import { Icon } from "@iconify/react";
import Card from "../../Admin/UI/card/Card";
import Input from "../../Admin/UI/input/Input";
import Button from "../../Admin/UI/button/Button";
import { ICustomersTable } from "../../../interfaces/Itable";

const EditCustomer: React.FC<{ customer?: ICustomersTable }> = (props) => {
  const { t } = useTranslation();
  return (
    <div className={classes.edit__container}>
      <div className={classes.edit__left}>
        <Card>
          <div className={classes.account}>
            <div className={classes.account__info}>
              <p>{t("AccountDetails")}</p>
              <div className={classes.account__info__userName}>
                <Icon icon="majesticons:user-line" width="24" />
                <div>{props.customer?.username}</div>
              </div>
            </div>
            <div className={classes.account__info}>
              <div className={classes.account__contact__email}>
                <Icon icon="fontisto:email" width="24" />
                <div>{props.customer?.email}</div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className={classes.edit__right}>
        <Card>
          <div className={classes.account}>
            <h3 className={classes.subTitle}>
              <Icon icon="fluent:edit-16-regular" width="24" />
              {t("edit")}
            </h3>
            <div className={classes.img_wrapper}>
              <div className={classes.upload_icon}>
                <Icon icon="akar-icons:cloud-upload" />
              </div>
              <div className={classes.file_input_control}>
                <input
                  className={classes.file_input}
                  type="file"
                  id="avatar"
                  name="avatar"
                  accept="image/png, image/jpeg"
                />
              </div>
          
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
              }}
            >
              <Input
                id="userName"
                type="text"
                placeholder={props.customer?.username}
              />
             
              <Input
                id="email"
                type="email"
                placeholder={props.customer?.email}
              />
             
              <div className={classes.btn__wrapper}>
                <Link to="/customers">
                  <Button type="submit">{t("upload")}</Button>
                </Link>
                <Link to="/customers">
                  <Button outline={true}>{t("cancel")}</Button>
                </Link>
              </div>
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default EditCustomer;

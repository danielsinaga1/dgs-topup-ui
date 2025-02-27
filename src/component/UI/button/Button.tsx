import React, { FC, MouseEvent } from "react";
import classes from "./Button.module.scss";

interface Props {
  type?: "button" | "submit";
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  outline?: boolean;
  children: React.ReactNode;
}

const Button: FC<Props> = ({ type = "button", onClick, outline, children }) => (
  <button
    className={`${classes.btn} ${outline ? classes.outline : classes.button}`}
    type={type}
    onClick={onClick}
  >
    {children}
  </button>
);

export default Button;
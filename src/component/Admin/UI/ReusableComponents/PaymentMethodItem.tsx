import React, { useImperativeHandle, useRef } from "react";
import { useTranslation } from "react-i18next";
import classes from "./PaymentMethodItem.module.scss";

interface PaymentOption {
  id: string | number;
  name: string;
  icon: string;
  description?: string;
  additionalInfo?: string;
  disabled?: boolean;
}

interface Props {
  option: PaymentOption;
  onSelect?: (id: string | number) => void;
  isSelected?: string | number | null;
  classes?: string;
  showDescription?: boolean;
}

interface IImperativeHandler {
  focus: () => void;
  select: () => void;
  optionId: string | number;
}

const PaymentMethodItem = React.forwardRef<IImperativeHandler, Props>((props, ref) => {
  const {
    option,
    onSelect,
    isSelected = null,
    classes: additionalClasses = "",
    showDescription = false
  } = props;

  const inputRef = useRef<HTMLInputElement | null>(null);
  const labelRef = useRef<HTMLLabelElement | null>(null);
  const { t } = useTranslation();
  
  const isChecked = isSelected === option.id;
  const isDisabled = option.disabled || false;

  function handleSelect() {
    if (onSelect && !isDisabled) {
      onSelect(option.id);
    }
  }

  function inputFocused() {
    inputRef.current?.focus();
  }

  function selectOption() {
    if (!isDisabled) {
      inputRef.current?.click();
    }
  }

  useImperativeHandle(ref, () => {
    return {
      focus: inputFocused,
      select: selectOption,
      optionId: option.id
    };
  });

  return (
    <div className={`${classes.payment_container} ${additionalClasses} ${isDisabled ? classes.disabled : ""}`}>
      <div className={classes.list_group}>
        <input
          ref={inputRef}
          type="radio"
          name="payment"
          id={option.id.toString()}
          value={option.id.toString()}
          onChange={handleSelect}
          checked={isChecked}
          disabled={isDisabled}
          aria-label={t(`Select ${option.name}`)}
        />
        <label 
          ref={labelRef}
          htmlFor={option.id.toString()} 
          className={`${classes.list_group_item} ${isChecked ? classes.selected : ""}`}
        >
          <div className={classes.payment_text}>
            <div className={classes.name_wallet}>
              <i className={option.icon}></i> {t(option.name)}
            </div>
            {showDescription && option.description && (
              <div className={classes.description}>
                {t(option.description)}
              </div>
            )}
          </div>
          {option.additionalInfo && (
            <div className={classes.additional_info}>
              {t(option.additionalInfo)}
            </div>
          )}
        </label>
      </div>
    </div>
  );
});

PaymentMethodItem.displayName = "PaymentMethodItem";

export default PaymentMethodItem;
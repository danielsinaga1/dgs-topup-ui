import React, { useImperativeHandle, useRef } from "react";
import { useTranslation } from "react-i18next";
import classes from "./NominalOption.module.scss";

interface OptionType {
  id: string | number;
  diamonds: number | string;
  price: number | string;
}

interface Props {
  option: OptionType;
  name?: string;
  isSelected?: string | number | null;
  onSelect?: (id: string | number) => void;
  valueLabel?: string;
  pricePrefix?: string;
  classes?: string;
  disabled?: boolean;
}

interface IImperativeHandler {
  focus: () => void;
  select: () => void;
  optionId: string | number;
}

const NominalOption = React.forwardRef<IImperativeHandler, Props>((props, ref) => {
  const {
    option,
    name = "diamond",
    isSelected = null,
    onSelect,
    valueLabel = "Diamonds",
    pricePrefix = "Rp.",
    classes: additionalClasses = "",
    disabled = false
  } = props;

  const inputRef = useRef<HTMLInputElement | null>(null);
  const labelRef = useRef<HTMLLabelElement | null>(null);
  
  const isChecked = isSelected === option.id;

  function handleSelect() {
    if (onSelect && !disabled) {
      onSelect(option.id);
    }
  }

  function inputFocused() {
    inputRef.current?.focus();
  }

  function selectOption() {
    if (!disabled) {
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

  const { t } = useTranslation();
  
  return (
    <div className={`${classes.nominal_option} ${additionalClasses} ${disabled ? classes.disabled : ""}`}>
      <div className={classes.list_group}>
        <input
          ref={inputRef}
          type="radio"
          name={name}
          id={`nominal-${option.id}`}
          value={option.id.toString()}
          onChange={handleSelect}
          checked={isChecked}
          disabled={disabled}
        />
        <label 
          ref={labelRef}
          htmlFor={`nominal-${option.id}`} 
          className={`${classes.list_group_item} ${isChecked ? classes.selected : ""}`}
        >
          <div className={classes.nominal_row}>
            <div className={classes.name_prod}>
              {option.diamonds} {t(valueLabel)}
            </div>
            <div className={classes.nominal_price}>
              {pricePrefix} {option.price}
            </div>
          </div>
        </label>
      </div>
    </div>
  );
});

export default NominalOption;
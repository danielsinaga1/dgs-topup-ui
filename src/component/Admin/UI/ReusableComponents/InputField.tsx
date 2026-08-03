import React, { useImperativeHandle, useRef, useState, ChangeEvent } from "react";
import { useTranslation } from "react-i18next";
import FormSection from "./FormSection";
import classes from "./InputField.module.scss";

interface Props {
  label: string;
  type: string;
  name: string;
  value?: string;
  placeholder?: string;
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
  disabled?: boolean;
  minLength?: number;
  maxLength?: number;
  autoComplete?: string;
  classes?: string;
  errorMessage?: string;
  showError?: boolean;
  id?: string;
}

interface IImperativeHandler {
  focus: () => void;
  setValue: (value: string) => void;
  clear: () => void;
  value: string;
  isValid: () => boolean;
}

const InputField = React.forwardRef<IImperativeHandler, Props>((props, ref) => {
  const {
    label,
    type,
    name,
    value: initialValue = "",
    placeholder,
    onChange,
    required = true,
    disabled = false,
    minLength,
    maxLength,
    autoComplete = "off",
    classes: additionalClasses = "",
    errorMessage,
    showError = false,
    id = name,
  } = props;

  const [value, setValue] = useState(initialValue);
  const [touched, setTouched] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { t } = useTranslation();

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    if (onChange) {
      onChange(e);
    }
  };

  const handleBlur = () => {
    setTouched(true);
  };

  const clearInput = () => {
    setValue("");
    if (inputRef.current) {
      const event = new Event("change", { bubbles: true });
      Object.defineProperty(event, "target", {
        writable: false,
        value: { name, value: "" }
      });
      inputRef.current.dispatchEvent(event);
    }
  };

  const updateValue = (newValue: string) => {
    setValue(newValue);
  };

  const focusInput = () => {
    inputRef.current?.focus();
  };

  const validateInput = (): boolean => {
    if (required && !value) return false;
    if (minLength && value.length < minLength) return false;
    if (maxLength && value.length > maxLength) return false;
    if (type === "email" && !/\S+@\S+\.\S+/.test(value)) return false;
    return true;
  };

  useImperativeHandle(ref, () => {
    return {
      focus: focusInput,
      setValue: updateValue,
      clear: clearInput,
      value,
      isValid: validateInput
    };
  });

  const showErrorMessage = showError || (touched && !validateInput());
  const translatedLabel = t(label);
  const translatedPlaceholder = placeholder ? t(placeholder) : "";
  const translatedError = errorMessage ? t(errorMessage) : "";

  const fieldMarkup = (
    <div className={`${classes.input_container} ${additionalClasses} ${showErrorMessage ? classes.error : ""}`}>
      <input
        ref={inputRef}
        type={type}
        name={name}
        id={id}
        className={classes.form}
        value={value}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder={translatedPlaceholder}
        required={required}
        disabled={disabled}
        minLength={minLength}
        maxLength={maxLength}
        autoComplete={autoComplete}
        aria-invalid={showErrorMessage}
      />
      {showErrorMessage && (
        <div className={classes.error_message}>
          {translatedError || t("Please enter a valid value")}
        </div>
      )}
    </div>
  );

  // Skip the FormSection wrap when no label is provided — the caller is
  // already inside a parent FormSection (avoids double-nested numbered cards).
  if (!label) {
    return fieldMarkup;
  }

  return (
    <FormSection title={translatedLabel}>
      {fieldMarkup}
    </FormSection>
  );
});

export default InputField;
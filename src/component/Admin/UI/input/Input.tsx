import React, { useImperativeHandle, useRef, useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import classes from "./Input.module.scss";

interface Props {
  id: string;
  type: string;
  minLength?: number;
  maxLength?: number;
  placeholder?: string;
  classes?: string;
  className?: string;
  value?: string;
  ref?: HTMLInputElement;
  readonly?: boolean;
  autocomplete?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  label?: string;
  required?: boolean;
  defaultValue?: string;
  accept?: string;
  step?: string | null;
  min?: string | number | null;
  max?: string | number | null;
  disabled?: boolean;
}

interface IImperativeHandler {
  focus: () => void;
  value?: string;
}

const Input = React.forwardRef<IImperativeHandler, Props>((props, ref) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [value, setValue] = useState(props.value || "");
  const [touched, setTouched] = useState(false);
  
  // Update internal state when props.value changes
  useEffect(() => {
    if (props.value !== undefined) {
      setValue(props.value);
    }
  }, [props.value]);

  function inputChangeHandler(e: React.ChangeEvent<HTMLInputElement>) {
    setValue(e.currentTarget.value);
    setTouched(true);
    
    // Call the parent's onChange handler if provided
    if (props.onChange) {
      props.onChange(e);
    }
  }

  function inputFocused() {
    inputRef.current?.focus();
  }

  function inputBlurHandler() {
    setTouched(true);
  }

  useImperativeHandle(ref, () => {
    return {
      focus: inputFocused,
      value: value,
    };
  });
  
  const { t } = useTranslation();
  
  // Determine if we should show the error
  const showError = props.error && (touched || props.value !== "");
  
  // Determine input CSS classes
  const inputClasses = `${classes.input} ${showError ? classes.input_error : ''} ${props.readonly ? classes.readonly : ''} ${props.className || ''}`;
  
  // Set default accept attribute for image inputs
  const acceptAttribute = props.type === 'file' && !props.accept 
    ? 'image/png, image/jpeg, image/gif, image/webp'
    : props.accept;
  
  return (
    <div className={`${classes.form__control} ${props.classes || ''} ${showError ? classes.error : ''}`}>
      {(props.label || props.id) && (
        <label htmlFor={props.id}>
          {props.label || t(`${props.id}`)}
          {props.required && <span className={classes.required}>*</span>}
        </label>
      )}
      
      <div className={classes.input_container}>
        <input
          ref={inputRef}
          id={props.id}
          minLength={props.minLength}
          maxLength={props.maxLength}
          type={props.type}
          placeholder={props.placeholder}
          value={value}
          readOnly={props.readonly || false}
          onChange={inputChangeHandler}
          defaultValue={props.defaultValue}
          onBlur={inputBlurHandler}
          autoComplete={props.autocomplete || "off"}
          className={inputClasses}
          aria-invalid={showError ? "true" : "false"}
          required={props.required}
          accept={acceptAttribute}
          disabled={props.disabled}
        />
      </div>
      
      {showError && (
        <div className={classes.error_message} aria-live="polite">
          {props.error}
        </div>
      )}
    </div>
  );
});

export default Input;
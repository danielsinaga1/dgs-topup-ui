import React, { useImperativeHandle, useRef, useMemo, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@iconify/react";
import classes from "./NominalOption.module.scss";
import { INominalOptionTable } from "../../../../interfaces/Itable";

interface Props {
  option: INominalOptionTable;
  name?: string;
  isSelected?: string | number | null;
  onSelect?: (id: string | number, price: number) => void;
  valueLabel?: string;
  pricePrefix?: string;
  className?: string;
  disabled?: boolean;
  showDiscount?: boolean;
  currency?: string;
  animationDelay?: number;
  showPopularBadge?: boolean;
}

interface IImperativeHandler {
  focus: () => void;
  select: () => void;
  optionId: string | number;
}

// Constants for better performance
const DEFAULT_CURRENCY = 'IDR';
const DEFAULT_LOCALE = 'id-ID';

// Memoized currency formatter factory
const createCurrencyFormatter = (currency: string = DEFAULT_CURRENCY, locale: string = DEFAULT_LOCALE) => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });
};

// Price formatting helper
const formatPrice = (price: number, currency?: string): string => {
  const formatter = createCurrencyFormatter(currency);
  return formatter.format(price);
};

const NominalOption = React.forwardRef<IImperativeHandler, Props>((props, ref) => {
  const {
    option,
    isSelected = null,
    onSelect,
    valueLabel = "Denom",
    pricePrefix,
    className = "",
    disabled = false,
    showDiscount = true,
    currency,
    animationDelay = 0,
    showPopularBadge = true
  } = props;

  const { t } = useTranslation();
  
  const inputRef = useRef<HTMLInputElement | null>(null);
  const labelRef = useRef<HTMLLabelElement | null>(null);
  
  // Memoized computed values
  const computedValues = useMemo(() => {
    const isChecked = isSelected === option.id;
    
    // Calculate discounted price
    const originalPrice = Number(option.price);
    const discountPercentage = Number(option.discount) || 0;
    const hasDiscount = showDiscount && discountPercentage > 0;
    const discountedPrice = hasDiscount 
      ? originalPrice * (1 - discountPercentage / 100)
      : originalPrice;
    
    // Format prices
    const formattedOriginalPrice = pricePrefix 
      ? `${pricePrefix} ${originalPrice.toLocaleString(DEFAULT_LOCALE)}`
      : formatPrice(originalPrice, currency);
      
    const formattedDiscountedPrice = pricePrefix
      ? `${pricePrefix} ${discountedPrice.toLocaleString(DEFAULT_LOCALE)}`
      : formatPrice(discountedPrice, currency);
    
    return {
      isChecked,
      hasDiscount,
      originalPrice,
      discountedPrice,
      formattedOriginalPrice,
      formattedDiscountedPrice,
      discountPercentage
    };
  }, [isSelected, option.id, option.price, option.discount, showDiscount, pricePrefix, currency]);

  // Enhanced event handler with price passing
  const handleSelect = useCallback(() => {
    if (onSelect && !disabled) {
      onSelect(option.id, computedValues.discountedPrice);
    }
  }, [onSelect, disabled, option.id, computedValues.discountedPrice]);

  const inputFocused = useCallback(() => {
    inputRef.current?.focus();
  }, []);

  const selectOption = useCallback(() => {
    if (!disabled) {
      inputRef.current?.click();
    }
  }, [disabled]);

  // Memoized keyboard handler
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      selectOption();
    }
  }, [selectOption]);

  // Imperative handle
  useImperativeHandle(ref, () => ({
    focus: inputFocused,
    select: selectOption,
    optionId: option.id
  }), [inputFocused, selectOption, option.id]);

  // Memoized CSS classes
  const containerClasses = useMemo(() => {
    const baseClasses = [classes.nominal_option];
    
    if (className) baseClasses.push(className);
    if (disabled) baseClasses.push(classes.disabled);
    if (option.isPopular) baseClasses.push(classes.popular);
    if (computedValues.isChecked) baseClasses.push(classes.selected);
    if (computedValues.hasDiscount) baseClasses.push(classes.has_discount);
    
    return baseClasses.join(' ');
  }, [className, disabled, option.isPopular, computedValues.isChecked, computedValues.hasDiscount]);

  const labelClasses = useMemo(() => {
    const baseClasses = [classes.list_group_item];
    if (computedValues.isChecked) baseClasses.push(classes.selected);
    return baseClasses.join(' ');
  }, [computedValues.isChecked]);

  // Memoized badges and tags
  const badges = useMemo(() => {
    const badgeElements = [];
    
    // Popular badge
    if (showPopularBadge && option.isPopular) {
      badgeElements.push(
        <span key="popular" className={classes.popular_badge}>
          <Icon icon="ph:fire" width="14" height="14" />
          {t("Popular")}
        </span>
      );
    }
    
    // Discount badge
    if (computedValues.hasDiscount) {
      badgeElements.push(
        <span key="discount" className={classes.discount_badge}>
          <Icon icon="ph:percent" width="12" height="12" />
          -{computedValues.discountPercentage}%
        </span>
      );
    }
    
    return badgeElements;
  }, [showPopularBadge, option.isPopular, computedValues.hasDiscount, computedValues.discountPercentage, t]);

  // Memoized price display
  const priceDisplay = useMemo(() => {
    if (computedValues.hasDiscount) {
      return (
        <div className={classes.price_container}>
          <span className={classes.original_price} aria-label={t("Original price")}>
            {computedValues.formattedOriginalPrice}
          </span>
          <span className={classes.discounted_price} aria-label={t("Discounted price")}>
            {computedValues.formattedDiscountedPrice}
          </span>
        </div>
      );
    }
    
    return (
      <span className={classes.current_price} aria-label={t("Price")}>
        {computedValues.formattedDiscountedPrice}
      </span>
    );
  }, [computedValues, t]);

  // Generate unique ID for better accessibility
  const optionId = useMemo(() => `nominal-option-${option.id}`, [option.id]);

  return (
    <div 
      className={containerClasses}
      role="radio"
      aria-checked={computedValues.isChecked}
      aria-disabled={disabled}
      aria-labelledby={`${optionId}-label`}
      tabIndex={disabled ? -1 : 0}
      onKeyDown={handleKeyDown}
      style={{ animationDelay: `${animationDelay}ms` }}
    >
      {/* Badges container */}
      {badges.length > 0 && (
        <div className={classes.badges_container}>
          {badges}
        </div>
      )}
      
      <div className={classes.list_group}>
        <input
          ref={inputRef}
          type="radio"
          id={optionId}
          name="nominal-option"
          value={option.id.toString()}
          onChange={handleSelect}
          checked={computedValues.isChecked}
          disabled={disabled}
          aria-describedby={`${optionId}-description`}
          className={classes.radio_input}
        />
        
        <label 
          ref={labelRef}
          htmlFor={optionId}
          id={`${optionId}-label`}
          className={labelClasses}
          aria-label={`${option.denom} ${t(valueLabel)} - ${computedValues.formattedDiscountedPrice}`}
        >
          <div className={classes.nominal_content}>
            {/* Left side - Denom info */}
            <div className={classes.denom_section}>
              <div className={classes.denom_value}>
                {option.denom}
              </div>
              <div className={classes.value_label}>
                {t(valueLabel)}
              </div>
              {option.name && (
                <div className={classes.option_name}>
                  {option.name}
                </div>
              )}
            </div>
            
            {/* Right side - Price info */}
            <div className={classes.price_section}>
              {priceDisplay}
            </div>
          </div>
          
          {/* Selection indicator */}
          {computedValues.isChecked && (
            <div className={classes.selection_indicator}>
              <Icon icon="ph:check-circle-fill" width="24" height="24" />
            </div>
          )}
          
          {/* Additional info for screen readers */}
          <div 
            id={`${optionId}-description`}
            className={classes.sr_only}
            aria-hidden="true"
          >
            {computedValues.hasDiscount && 
              `${t("Discount")}: ${computedValues.discountPercentage}%`
            }
            {option.isPopular && `, ${t("Popular option")}`}
          </div>
        </label>
      </div>
    </div>
  );
});

NominalOption.displayName = 'NominalOption';

export default React.memo(NominalOption);